import React from "react";
import { Cairo, Plus_Jakarta_Sans } from "next/font/google";
import "@/app/globals.css";
import NotFoundView from "@/components/ui/NotFoundView";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export default function RootNotFound() {
  return (
    <html lang="en" className={`${cairo.variable} ${plusJakartaSans.variable}`}>
      <body className="min-h-screen bg-white text-slate-800 font-jakarta antialiased">
        <NotFoundView />
      </body>
    </html>
  );
}
