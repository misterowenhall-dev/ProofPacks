import type { Metadata } from "next";
import { Cormorant_Garamond, Crimson_Text } from "next/font/google";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";
import { AppStateProvider } from "@/state/AppStateProvider";

export const metadata: Metadata = {
  title: "Fantasy Kingdom Creator",
  description: "Foundation for building custom fantasy worlds and kingdoms.",
};

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
});

const bodyFont = Crimson_Text({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-body",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${displayFont.variable} ${bodyFont.variable}`}>
        <AppStateProvider>
          <div className="min-h-screen px-3 py-4 sm:px-5 sm:py-6 lg:px-10">
            <header className="panel panel-strong mx-auto mb-4 w-full max-w-6xl space-y-3 sm:mb-6 sm:space-y-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
                <div className="space-y-1">
                  <h1 className="text-2xl font-semibold sm:text-3xl">Fantasy Kingdom Creator</h1>
                  <p className="muted text-sm sm:text-base">Build worlds, kingdoms, and timelines in one place.</p>
                </div>
                <p className="muted text-xs sm:text-sm">Worldbuilding Workspace</p>
              </div>
              <SiteNav />
            </header>
            <main className="mx-auto w-full max-w-6xl pb-8 sm:pb-10">{children}</main>
          </div>
        </AppStateProvider>
      </body>
    </html>
  );
}
