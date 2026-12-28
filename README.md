# 🏷️ Visits Counter Badge Generator

A modern, customizable visits counter with clean SVG badges for your READMEs and websites. Track total, unique, daily, and recent live counts with real-time preview and built-in themes.

![Visits Counter Example](https://cdn.chhatreshkhatri.com/icons/visits-counter.png)

## ✨ Features

- 📊 **Multiple Metrics**: Track `total`, `unique`, `today`, and `live` (active in last 5 min) counts in one badge or separately
- 🧩 **Two Layouts**: Mini **Stats Card** (`card`) or classic horizontal **Segments** (`segments`)
- 📐 **Compact Padding**: Toggle tighter padding/gaps across cards and pills
- 🌈 **Built-in Themes**: Dark (default), Midnight, Ocean, Rose, Forest, Teal, Grape, Classic, Emerald, Sunset, and Minimal
- 🎨 **Native Color Pickers**: Customize background, text, and shadow colors with live preview
- 🔐 **Pass Key Protection**: Optional pass key required to set initial or custom counts
- 📋 **One-Click Embed**: Copy ready-to-use **Markdown**, **HTML**, or **URL** snippets

## 🚀 Usage

### 1. Badge Endpoint

```text
https://visits.chhatreshkhatri.com/[your-id]?[parameters]
```

#### 📋 Query Parameters

| Parameter | Legacy Alias | Description | Default | Example |
|-----------|--------------|-------------|---------|---------|
| `metric` | `metrics`, `type` | Comma-separated metrics in display order: `total`, `unique`, `today`, `live` | `total` | `metric=total,unique,live` |
| `layout` | — | Badge layout: `card` or `segments` | `card` | `layout=segments` |
| `label` | — | Custom label for single-metric badges | Metric name | `label=Views` |
| `label_<metric>` | — | Custom label for a specific metric (`total`, `unique`, `today`, `live`) | Metric name | `label_unique=People` |
| `format` | — | Number format: `raw`, `comma`, or `compact` | `raw` | `format=compact` |
| `style` | — | Corner style: `rounded`, `flat`, or `pill` | `rounded` | `style=pill` |
| `dense` | `compact` | Tighten padding and gaps (`1` or `true`) | `0` | `dense=1` |
| `swap` | — | Swap label and value positions (`1`, `true`, or odd number) | `0` | `swap=1` |
| `swapColors` | — | Swap label and count background colors (`1` or `true`) | `0` | `swapColors=1` |
| `labelBg` | `LBGC` | Label / card background hex color | `18181B` | `labelBg=0F172A` |
| `countBg` | `CBGC` | Count / card border hex color | `27272A` | `countBg=38BDF8` |
| `labelColor` | `LTC` | Label text hex color | `E4E4E7` | `labelColor=FFFFFF` |
| `countColor` | `CTC` | Count text hex color | `38BDF8` | `countColor=FFFFFF` |
| `labelShadow` | `LSHW` | Label shadow hex color | `000000` | `labelShadow=000000` |
| `countShadow` | `CSHW` | Count shadow hex color | `000000` | `countShadow=000000` |
| `shadowOpacity` | `SHWO` | Text shadow opacity (`0`–`100`) | `30` | `shadowOpacity=50` |
| `vid` | — | Optional stable client visitor ID (8–128 chars) for cross-IP unique deduplication | — | `vid=abc12345` |
| `bots` | — | Allow known crawler user agents to increment counts (`1` or `true`) | `0` | `bots=1` |
| `passKey` | `PK` | Pass key for setting a custom count | `uniqueID` | `passKey=your-secret` |
| `setCount` | `SETC` | Set count value (requires matching `passKey`) | `0` | `setCount=1000` |

> Each non-bot badge request increments **Total** and **Today**, increments **Unique** once per unique visitor all-time (anonymous IP+UA hash, or stable `?vid=<id>` if provided), and refreshes **Live** (unique requests in the last 5 minutes).

### 2. Embedding in Markdown

```markdown
![Visits](https://visits.chhatreshkhatri.com/my-project?format=compact)

<!-- Multi-metric Stats Card -->
![Stats](https://visits.chhatreshkhatri.com/my-project?metric=total,unique,live&format=compact)

<!-- Compact horizontal segments -->
![Stats](https://visits.chhatreshkhatri.com/my-project?metric=total,unique&layout=segments&dense=1&format=compact)
```

### 3. Embedding in HTML

```html
<img src="https://visits.chhatreshkhatri.com/my-project?format=compact" alt="Visits" />
```

### 4. Setting a Custom Count

```text
https://visits.chhatreshkhatri.com/my-project?passKey=your-secret&setCount=5000
```

Never put `passKey` or `setCount` into a public README embed URL.

## 🛠️ Development

Built with **Next.js 16 (Turbopack)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **MongoDB (Mongoose)**.

```bash
npm install
cp .env.example .env
npm run dev
```

### Environment Variables

- `MONGODB_URI` — MongoDB connection string (required)
- `VISITOR_HASH_SECRET` — Optional secret salt for daily anonymous visitor hashing (falls back to `MONGODB_URI` if unset)

### Scripts

```bash
npm run dev        # Start local dev server
npm run typecheck  # Run TypeScript checks
npm run lint       # Run ESLint
npm run build      # Build for production
```

## 📄 License

Open source under the [MIT License](LICENSE).

---

Made with ❤️ by [Chhatresh Khatri](https://chhatreshkhatri.com)
