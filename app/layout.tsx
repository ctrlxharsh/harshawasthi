import type { Metadata } from "next";
import { Google_Sans_Flex, Roboto } from "next/font/google";
import { DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/site";
import "./globals.css";

const display = Google_Sans_Flex({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const body = Roboto({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Harsh Awasthi | Research & Engineering",
  description:
    "Research, projects and experience by Harsh Awasthi in machine learning, computer vision and autonomous robotics.",
  openGraph: {
    siteName: "Harsh Awasthi",
    title: "Harsh Awasthi | Research & Engineering",
    description:
      "Exploring machine learning, computer vision and autonomous systems.",
    type: "website",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        alt: "Illustrated underwater research vehicle above mapped seabed contours",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Harsh Awasthi | Research & Engineering",
    description:
      "Research, projects and experience by Harsh Awasthi in machine learning, computer vision and autonomous robotics.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
