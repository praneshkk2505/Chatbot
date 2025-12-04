import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Campus Chatbot",
  description: "Multilingual Campus Assistant",
};

import { LanguageProvider } from "@/components/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <LanguageProvider>
          <Providers>
            <div className="fixed bottom-4 left-4 z-50">
              <LanguageSwitcher />
            </div>
            {children}
          </Providers>
        </LanguageProvider>
      </body>
    </html>
  );
}
