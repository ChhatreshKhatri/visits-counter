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
  uniqueID: { type: String, required: true },
  date: { type: String, required: true },
  visitorHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 },
});
visitVisitorSchema.index({ uniqueID: 1, date: 1, visitorHash: 1 }, { unique: true });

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

export function createVisitorHash(
  ip: string,
  userAgent: string,
  uniqueID: string,
  dateKey: string = getUtcDateKey()
): string {
  const secret = process.env.VISITOR_HASH_SECRET || process.env.MONGODB_URI || "visits-counter";
  return hashValue(`${ip}|${userAgent}|${uniqueID}|${dateKey}|${secret}`);
}

const isPassKeyMatch = (stored: string | undefined, provided: string): boolean => {
  if (!stored || !provided) return false;
  const hashedProvided = hashValue(provided);
  // Support both hashed keys and legacy plaintext keys
  return stored === hashedProvided || stored === provided;
};

export async function getBadgeMetric(params: {
  uniqueID: string;
  passKey: string;
  setIDCount?: string;
  metric?: BadgeMetric;
  visitorHash?: string;
  isBot?: boolean;
}): Promise<BadgeMetricsResult> {
  await connectDB();

  const {
    uniqueID,
    passKey,
    setIDCount = "0",
    metric = "total",
    visitorHash,
    isBot = false,
  } = params;

  const dateKey = getUtcDateKey();
  const parsedSetCount = parseInt(setIDCount, 10);
  const hasExplicitSetCount = Number.isFinite(parsedSetCount) && parsedSetCount > 0;
  const liveCutoff = new Date(Date.now() - LIVE_WINDOW_MS);

  // Filtered bots never alter visit totals or live presence.
  if (isBot) {
    const [existing, daily, liveCount] = await Promise.all([
      VisitsBadge.findOne({ uniqueID }).select({ visitsCount: 1, uniqueCount: 1 }).lean(),
      VisitDaily.findOne({ uniqueID, date: dateKey }).select({ total: 1 }).lean(),
      VisitLive.countDocuments({ uniqueID, lastSeen: { $gte: liveCutoff } }),
    ]);

    const total = (existing as { visitsCount?: number } | null)?.visitsCount ?? 0;
    const unique = (existing as { uniqueCount?: number } | null)?.uniqueCount ?? 0;
    const today = (daily as { total?: number } | null)?.total ?? 0;

    const metrics = { total, unique, today, live: liveCount };
    return {
      value: metrics[metric] ?? total,
      metrics,
      isNew: !existing,
      updatedCount: false,
    };
  }

  const hashedPassKey = hashValue(passKey);
  let existing = await VisitsBadge.findOne({ uniqueID });
  let isNew = false;
  let updatedCount = false;

  if (!existing) {
    isNew = true;
    const initialCount = hasExplicitSetCount ? parsedSetCount : 1;
    try {
      existing = await VisitsBadge.create({
        uniqueID,
        passKey: hashedPassKey,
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
      { $set: { visitsCount: parsedSetCount, passKey: hashedPassKey } },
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

  // Track unique visitor & live heartbeat
  let isUniqueToday = false;
  if (visitorHash) {
    if (isNew) {
      isUniqueToday = true;
      await VisitVisitor.updateOne(
        { uniqueID, date: dateKey, visitorHash },
        { $setOnInsert: { uniqueID, date: dateKey, visitorHash, createdAt: new Date() } },
        { upsert: true }
      ).catch(() => {});
    } else {
      try {
        await VisitVisitor.create({
          uniqueID,
          date: dateKey,
          visitorHash,
          createdAt: new Date(),
        });
        isUniqueToday = true;
      } catch (err: unknown) {
        if (!(typeof err === "object" && err !== null && "code" in err && (err as { code?: number }).code === 11000)) {
          throw err;
        }
      }
    }

    if (isUniqueToday && !isNew) {
      existing = await VisitsBadge.findOneAndUpdate(
        { uniqueID },
        { $inc: { uniqueCount: 1 } },
        { new: true }
      );
    }

    await VisitLive.updateOne(
      { uniqueID, visitorHash },
      { $set: { lastSeen: new Date() } },
      { upsert: true }
    );
  }

  const dailyDoc = await VisitDaily.findOneAndUpdate(
    { uniqueID, date: dateKey },
    {
      $inc: {
        total: updatedCount ? 0 : 1,
        unique: isUniqueToday ? 1 : 0,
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
