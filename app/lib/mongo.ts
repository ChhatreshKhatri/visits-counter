import crypto from "crypto";
import mongoose, { Schema } from "mongoose";

export type BadgeMetric = "total" | "unique" | "today" | "live";

export interface BadgeMetricsResult {
  value: number;
  metrics: {
    total: number;
    unique: number;
    today: number;
    live: number;
  };
  isNew: boolean;
  updatedCount: boolean;
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalWithMongoose = globalThis as typeof globalThis & {
  _mongooseCache?: MongooseCache;
};

const cached: MongooseCache = globalWithMongoose._mongooseCache || {
  conn: null,
  promise: null,
};
globalWithMongoose._mongooseCache = cached;

async function connectDB(): Promise<typeof mongoose> {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set in the environment variables.");
  }
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }
  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGODB_URI).then((m) => m);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

const visitsBadgeSchema = new Schema(
  {
    uniqueID: { type: String, required: true, unique: true, index: true },
    passKey: { type: String, required: true },
    visitsCount: { type: Number, default: 0 },
    uniqueCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const visitDailySchema = new Schema({
  uniqueID: { type: String, required: true, index: true },
  date: { type: String, required: true },
  total: { type: Number, default: 0 },
  unique: { type: Number, default: 0 },
});
visitDailySchema.index({ uniqueID: 1, date: 1 }, { unique: true });

const visitVisitorSchema = new Schema({
  uniqueID: { type: String, required: true, index: true },
  visitorHash: { type: String, required: true },
  firstSeen: { type: Date, default: Date.now },
  lastSeen: { type: Date, default: Date.now },
});
visitVisitorSchema.index({ uniqueID: 1, visitorHash: 1 }, { unique: true });

const visitLiveSchema = new Schema({
  uniqueID: { type: String, required: true, index: true },
  visitorHash: { type: String, required: true },
  lastSeen: { type: Date, default: Date.now, expires: 60 * 15 },
});
visitLiveSchema.index({ uniqueID: 1, visitorHash: 1 }, { unique: true });

const VisitsBadge =
  mongoose.models.visitsBadge || mongoose.model("visitsBadge", visitsBadgeSchema);
const VisitDaily =
  mongoose.models.visitDaily || mongoose.model("visitDaily", visitDailySchema);
const VisitVisitor =
  mongoose.models.visitVisitor || mongoose.model("visitVisitor", visitVisitorSchema);
const VisitLive =
  mongoose.models.visitLive || mongoose.model("visitLive", visitLiveSchema);

const hashValue = (value: string): string =>
  crypto.createHash("sha256").update(value).digest("hex");

const getUtcDateKey = (): string => new Date().toISOString().slice(0, 10);

const LIVE_WINDOW_MS = 5 * 60 * 1000;

function normalizeVisitorId(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim();
  return /^[a-zA-Z0-9_-]{8,128}$/.test(cleaned) ? cleaned : null;
}

export function createVisitorHash(
  ip: string,
  userAgent: string,
  uniqueID: string,
  visitorId?: string | null
): string {
  const secret = process.env.VISITOR_HASH_SECRET || process.env.MONGODB_URI || "visits-counter";
  const normalizedVid = normalizeVisitorId(visitorId);
  const identity = normalizedVid ? `vid:${normalizedVid}` : `${ip}|${userAgent}`;
  return hashValue(`${identity}|${uniqueID}|${secret}`);
}

const isPassKeyMatch = (stored: string | undefined, provided: string): boolean => {
  if (!stored || !provided) return false;
  // Compare plaintext keys directly, while keeping support for any previously hashed keys
  return stored === provided || stored === hashValue(provided);
};

export async function getBadgeMetric(params: {
  uniqueID: string;
  passKey: string;
  setIDCount?: string;
  metric?: BadgeMetric;
  visitorHash?: string;
  isBot?: boolean;
  heartbeat?: boolean;
}): Promise<BadgeMetricsResult> {
  await connectDB();

  const {
    uniqueID,
    passKey,
    setIDCount = "0",
    metric = "total",
    visitorHash,
    isBot = false,
    heartbeat = false,
  } = params;

  const dateKey = getUtcDateKey();
  const parsedSetCount = parseInt(setIDCount, 10);
  const hasExplicitSetCount = Number.isFinite(parsedSetCount) && parsedSetCount > 0;
  const liveCutoff = new Date(Date.now() - LIVE_WINDOW_MS);

  // Filtered bots never alter visit totals or live presence.
  if (isBot || heartbeat) {
    const existing = (await VisitsBadge.findOne({ uniqueID })
      .select({ visitsCount: 1, uniqueCount: 1 })
      .lean()) as { visitsCount?: number; uniqueCount?: number } | null;

    if (!isBot && heartbeat && existing && visitorHash) {
      await VisitLive.updateOne(
        { uniqueID, visitorHash },
        { $set: { lastSeen: new Date() } },
        { upsert: true }
      ).catch(() => {});
    }

    const [daily, liveCount] = await Promise.all([
      VisitDaily.findOne({ uniqueID, date: dateKey }).select({ total: 1 }).lean(),
      VisitLive.countDocuments({ uniqueID, lastSeen: { $gte: liveCutoff } }),
    ]);

    const total = existing?.visitsCount ?? 0;
    const unique = existing?.uniqueCount ?? 0;
    const today = (daily as { total?: number } | null)?.total ?? 0;

    const metrics = { total, unique, today, live: liveCount };
    return {
      value: metrics[metric] ?? total,
      metrics,
      isNew: !existing,
      updatedCount: false,
    };
  }

  let existing = await VisitsBadge.findOne({ uniqueID });
  let isNew = false;
  let updatedCount = false;

  if (!existing) {
    isNew = true;
    const initialCount = hasExplicitSetCount ? parsedSetCount : 1;
    try {
      existing = await VisitsBadge.create({
        uniqueID,
        passKey,
        visitsCount: initialCount,
        uniqueCount: visitorHash ? 1 : 0,
      });
      updatedCount = hasExplicitSetCount;
    } catch (err: unknown) {
      // Handle concurrent first-request race condition gracefully
      if (typeof err === "object" && err !== null && "code" in err && (err as { code?: number }).code === 11000) {
        existing = await VisitsBadge.findOne({ uniqueID });
        isNew = false;
      } else {
        throw err;
      }
    }
  } else if (hasExplicitSetCount && isPassKeyMatch(existing.passKey, passKey)) {
    existing = await VisitsBadge.findOneAndUpdate(
      { uniqueID },
      { $set: { visitsCount: parsedSetCount, passKey } },
      { new: true }
    );
    updatedCount = true;
  } else {
    existing = await VisitsBadge.findOneAndUpdate(
      { uniqueID },
      { $inc: { visitsCount: 1 } },
      { new: true }
    );
  }

  // Track all-time unique visitor & live heartbeat
  let isNewUnique = false;
  if (visitorHash) {
    const now = new Date();
    if (isNew) {
      isNewUnique = true;
      await VisitVisitor.updateOne(
        { uniqueID, visitorHash },
        {
          $setOnInsert: { uniqueID, visitorHash, firstSeen: now },
          $set: { lastSeen: now },
        },
        { upsert: true }
      ).catch(() => {});
    } else {
      try {
        await VisitVisitor.create({
          uniqueID,
          visitorHash,
          firstSeen: now,
          lastSeen: now,
        });
        isNewUnique = true;
      } catch (err: unknown) {
        if (typeof err === "object" && err !== null && "code" in err && (err as { code?: number }).code === 11000) {
          // Returning visitor: update lastSeen without incrementing uniqueCount
          await VisitVisitor.updateOne(
            { uniqueID, visitorHash },
            { $set: { lastSeen: now } }
          ).catch(() => {});
        } else {
          throw err;
        }
      }
    }

    if (isNewUnique && !isNew) {
      existing = await VisitsBadge.findOneAndUpdate(
        { uniqueID },
        { $inc: { uniqueCount: 1 } },
        { new: true }
      );
    }

    await VisitLive.updateOne(
      { uniqueID, visitorHash },
      { $set: { lastSeen: now } },
      { upsert: true }
    );
  }

  const dailyDoc = await VisitDaily.findOneAndUpdate(
    { uniqueID, date: dateKey },
    {
      $inc: {
        total: updatedCount ? 0 : 1,
        unique: isNewUnique ? 1 : 0,
      },
    },
    { new: true, upsert: true }
  );

  const liveCount = await VisitLive.countDocuments({
    uniqueID,
    lastSeen: { $gte: liveCutoff },
  });

  const metrics = {
    total: existing?.visitsCount ?? 0,
    unique: existing?.uniqueCount ?? 0,
    today: dailyDoc?.total ?? 0,
    live: liveCount,
  };

  return {
    value: metrics[metric] ?? metrics.total,
    metrics,
    isNew,
    updatedCount,
  };
}
