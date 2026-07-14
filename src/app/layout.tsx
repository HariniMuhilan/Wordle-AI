import type { Metadata } from "next";
import { Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sansFont = Outfit({
  variable: "--font-sans",
  subsets: ["latin"],
});

const monoFont = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Wordle AI Coach - Learn, Predict & Solve",
  description: "An interactive client-side Wordle clone with a built-in AI predictive engine, positional letter probability matrices, and instant vocabulary popups.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sansFont.variable} ${monoFont.variable} h-full antialiased dark`}
      style={{ colorScheme: 'dark' }}
    >
      <body className="min-h-full flex items-center justify-center bg-bg-main text-text-primary p-0 sm:p-4 overflow-hidden select-none">
        {children}
      </body>
    </html>
  );
}
