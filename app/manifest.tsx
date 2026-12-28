import { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Visits Counter",
    short_name: "Visits",
    start_url: ".",
    display: "standalone",
    background_color: "#18181B",
    description:
      "Create customizable SVG badges for total, unique, daily, and live visits, then embed them in your README or website.",
    theme_color: "#18181B",
    lang: "en-IN",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
