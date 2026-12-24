import type { MetadataRoute } from "next";

/** Lets a student add EduEase to a phone's home screen and open it without the browser bar. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EduEase",
    short_name: "EduEase",
    description: "One verified profile for every student in Punjab. HackX 2026 prototype with invented data.",
    start_url: "/student",
    display: "standalone",
    background_color: "#F6F8FC",
    theme_color: "#F6F8FC",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
