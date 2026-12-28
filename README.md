# 🏷️ Visits Counter Badge Generator

A modern, customizable visits counter with beautiful SVG badges for your projects. Track visits with style using native HTML5 color pickers and real-time preview.

![Visits Counter Example](https://cdn.chhatreshkhatri.com/icons/visits-counter.png)

## ✨ Features

- 🎨 **Native Color Picker**: Uses HTML5 native color inputs for maximum compatibility and simplicity
- 🌈 **Built-in Themes**: Dark (default), Midnight, Ocean, Rose, Forest, Teal, Grape, Classic, Emerald, Sunset, and Minimal palettes
- 🎯 **Real-time Preview**: See your badge changes instantly as you customize
- 🔧 **Highly Customizable**: Control colors, labels, shadows, gradients, and more
- 📊 **Visit Tracking**: Automatic visit counting with secure storage
- 🔐 **Pass Key Protection**: Secure badge count modification with authentication
- 📋 **Easy Integration**: Copy-paste ready URLs for embedding anywhere
- 🚀 **Fast & Lightweight**: Optimized SVG generation with minimal overhead
- 📱 **Responsive Design**: Works perfectly on all devices and screen sizes

## 🚀 Usage

### 1. Badge Generator Interface

Visit the main page to use the interactive badge generator:

- Set your unique ID and pass key for security
- Customize colors using native HTML5 color inputs
- Preview your badge in real-time as you make changes
- Copy the generated URL for immediate use
- Export badges in multiple formats

### 2. Badge URL Parameters

Generate badges programmatically using URL parameters:

```
https://visits.chhatreshkhatri.com/api/badge/[your-id]?[parameters]
```

#### 📋 Available Parameters:

| Parameter | Description | Default | Example |
|-----------|-------------|---------|---------|
| `label` | Badge label text | "Total" | `label=Views` |
| `label_<metric>` | Label for a selected metric (`total`, `unique`, `today`, or `live`) | Metric name | `label_unique=People` |
| `PK` | Pass key for secure operations | - | `PK=your-secret-key` |
| `SETC` | Set specific count (requires PK) | - | `SETC=1000` |
| `LBGC` | Label background color (hex) | "18181B" | `LBGC=ff6b6b` |
| `CBGC` | Count background color (hex) | "27272A" | `CBGC=4ecdc4` |
| `LTC` | Label text color (hex) | "E4E4E7" | `LTC=000000` |
| `CTC` | Count text color (hex) | "38BDF8" | `CTC=ffffff` |
| `LSHW` | Label shadow color (hex) | "1" | `LSHW=000000` |
| `CSHW` | Count shadow color (hex) | "1" | `CSHW=333333` |
| `SHWO` | Shadow opacity (0-100) | "30" | `SHWO=50` |
| `swap` | Swap label and count positions | "0" | `swap=1` |
| `swapColors` | Swap label/count background colors independently of `swap` | "0" | `swapColors=1` |

Each non-bot badge request increments Total and Today, increments Unique once per visitor per UTC day, and refreshes Live. Live counts unique badge requests from the last five minutes; a static SVG cannot detect whether its page stays open.

For multi-metric badges, customize each selected segment with its own label, for example:
`?metric=total,unique&label_total=Page%20Views&label_unique=People`.

### 3. Embedding in README

Add to your project's README.md:

```markdown
![Visits](https://visits.chhatreshkhatri.com/api/badge/your-unique-id)

<!-- With custom styling -->
![Custom Badge](https://visits.chhatreshkhatri.com/api/badge/your-id?label=Views&LBGC=ff6b6b&CBGC=4ecdc4)
```

### 4. HTML Embedding

Use in HTML documents:

```html
<img src="https://visits.chhatreshkhatri.com/api/badge/your-unique-id" alt="Visits">

<!-- With custom parameters -->
<img src="https://visits.chhatreshkhatri.com/api/badge/your-id?label=Downloads&LBGC=2ecc71&CBGC=e74c3c" alt="Downloads">
```

### 5. Advanced Usage

```javascript
// Dynamic badge generation
const badgeUrl = `https://visits.chhatreshkhatri.com/api/badge/${userId}?label=Profile Views&LBGC=6c5ce7&CBGC=a55eea`;

// Set custom count with authentication
const updateUrl = `https://visits.chhatreshkhatri.com/api/badge/${userId}?PK=${passKey}&SETC=5000`;
```

## 🔒 Security

- **Pass Key Protection**: Secure your badges with custom pass keys
- **Rate Limiting**: Built-in protection against abuse
- **Data Validation**: All inputs are sanitized and validated
- **Secure Storage**: Visit counts are stored securely

## 🛠️ Development

Built with modern web technologies:

- **Next.js 14+** - React framework with App Router
- **TypeScript** - Type-safe development
- **SVG Generation** - Lightweight, scalable badges
- **Responsive Design** - Mobile-first approach

### Local Development

```bash
# Clone the repository
git clone https://github.com/your-username/visits-counter.git
cd visits-counter

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## 🎨 Customization Examples

### Basic Counter
```
https://visits.chhatreshkhatri.com/api/badge/my-project
```

### Custom Colors
```
https://visits.chhatreshkhatri.com/api/badge/my-project?LBGC=ff6b6b&CBGC=4ecdc4
```

### Swapped Position (using modulo 2)
```
https://visits.chhatreshkhatri.com/api/badge/my-project?swap=1
https://visits.chhatreshkhatri.com/api/badge/my-project?swap=3
https://visits.chhatreshkhatri.com/api/badge/my-project?swap=5
```

### With Shadow Effects
```
https://visits.chhatreshkhatri.com/api/badge/my-project?SHWO=50&LSHW=000000&CSHW=333333
```

## 📱 Browser Support

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+
- ✅ Mobile browsers

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🔗 Links

- [Live Demo](https://visits.chhatreshkhatri.com/)
- [API Documentation](https://visits.chhatreshkhatri.com/docs)
- [GitHub Repository](https://github.com/your-username/visits-counter)

---

Made with ❤️ by [Chhatresh Khatri](https://chhatreshkhatri.com)