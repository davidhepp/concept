import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: {
    default: "Tierlistmaker",
    template: "%s | Tierlistmaker",
  },
  description: "Create image-based tierlists and share your rankings.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("dark h-full overscroll-x-none font-sans antialiased", inter.variable)}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
