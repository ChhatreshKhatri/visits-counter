import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://visits.chhatreshkhatri.com"),
  title: "Visits Counter Badge Generator",
  description:
    "Create customizable SVG badges for total, unique, daily, and live visits, then embed them in your README or website.",
  keywords: ["visits counter", "customizable", "SVG", "badge", "Next.js", "MongoDB", "Chhatresh Khatri"],
  authors: [
    {
      name: "Chhatresh Khatri",
      url: "https://chhatreshkhatri.com/",
    },
  ],
  creator: "Chhatresh Khatri",
  openGraph: {
    title: "Visits Counter Badge Generator",
    description:
      "Create customizable SVG badges for total, unique, daily, and live visits, then embed them in your README or website.",
    url: "https://visits.chhatreshkhatri.com/",
    siteName: "Visits Counter",
    images: [
      {
        url: "https://cdn.chhatreshkhatri.com/icons/visits-counter.png",
        width: 1200,
        height: 630,
        alt: "Visits Counter Badge Example",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Visits Counter Badge Generator",
    description:
      "Create customizable SVG badges for total, unique, daily, and live visits, then embed them in your README or website.",
    images: ["https://cdn.chhatreshkhatri.com/icons/visits-counter.png"],
  },
  appleWebApp: {
    capable: true,
    title: "Visits Counter",
    statusBarStyle: "black-translucent",
  },
  alternates: {
    canonical: "https://visits.chhatreshkhatri.com/",
    types: {
      "application/rss+xml": "https://visits.chhatreshkhatri.com/feed.xml",
    },
  },
  icons: {
    icon: "/icon.svg",
    apple: "https://cdn.chhatreshkhatri.com/icons/apple-icon.png",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("visits-counter-theme");document.documentElement.classList.toggle("dark",t!=="light");}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className={`${poppins.variable} antialiased`}>{children}</body>
    </html>
  );
}
