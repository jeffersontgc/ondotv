import type { Metadata, Viewport } from "next";
import { Jost, Overpass_Mono } from "next/font/google";
import { APP_NAME, APP_TAGLINE } from "@/app/utils/constants";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
});

const overpassMono = Overpass_Mono({
  variable: "--font-overpass-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${APP_NAME} · ${APP_TAGLINE}`,
  description: `${APP_NAME}: canales de televisión en vivo de Latinoamérica, España y EE. UU.`,
  applicationName: APP_NAME,
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
};

const RootLayout = ({ children }: LayoutProps<"/">) => (
  <html lang="es" className={`${jost.variable} ${overpassMono.variable} h-full antialiased`}>
    <body className="flex h-full flex-col font-sans">{children}</body>
  </html>
);

export default RootLayout;
