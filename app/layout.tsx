import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { site } from "../config/site.config";
import { palette } from "../config/theme.config";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import "../components/home/motion.css";
import "./portal.css";
import "../components/application/application.css";

export const metadata: Metadata = {
  title: site.name,
  description: "Explore five remote internship domains at CodeXa Agency.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" style={palette as CSSProperties}>
      <body>{children}</body>
    </html>
  );
}
