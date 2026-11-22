import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { AppProvider } from "@/lib/store";
import { APP } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(APP.url),
  title: { default: `${APP.name}: know before you go`, template: `%s · ${APP.name}` },
  description:
    "Find places that match your vibe, see if they're worth it, get every visa detail for your passport, and track the trips you've been on and want to take.",
  applicationName: APP.name,
  appleWebApp: { capable: true, title: APP.name, statusBarStyle: "black-translucent" },
  openGraph: { siteName: APP.name, type: "website" },
};

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#0d0d0f" }, { media: "(prefers-color-scheme: light)", color: "#f6f3ec" }],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
      </head>
      <body>
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
