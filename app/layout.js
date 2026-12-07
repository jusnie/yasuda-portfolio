import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { profile } from "./data";

export const metadata = {
  title: `${profile.name} · ${profile.role}`,
  description: `Portfolio of ${profile.name}, ${profile.role.toLowerCase()}.`,
};

export const viewport = { themeColor: "#121317" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
