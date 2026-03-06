import type { Metadata } from "next";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";
import { AppStateProvider } from "@/state/AppStateProvider";

export const metadata: Metadata = {
  title: "Fantasy Kingdom Creator",
  description: "Foundation for building custom fantasy worlds and kingdoms.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppStateProvider>
          <div className="min-h-screen">
            <header className="border-b px-6 py-4">
              <h1 className="text-xl font-semibold">Fantasy Kingdom Creator</h1>
              <SiteNav />
            </header>
            <main className="px-6 py-8">{children}</main>
          </div>
        </AppStateProvider>
      </body>
    </html>
  );
}
