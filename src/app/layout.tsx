import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/hooks/use-app";
import { I18nProvider } from "@/hooks/use-i18n";
import { ThemeProvider } from "@/components/theme-provider";
import { NotificationScheduler } from "@/components/notification-scheduler";
import { PwaRegister } from "@/components/pwa-register";
import { BottomNav } from "@/components/layout/bottom-nav";
import { OfflineBanner } from "@/components/offline-banner";
import { AppSettingsSync } from "@/components/app-settings-sync";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "MüllPlan",
  description: "Dein Abfallkalender. Einfach organisiert.",
  applicationName: "MüllPlan",
  other: { google: "notranslate" },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MüllPlan",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#084826",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      translate="no"
      className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} notranslate h-full`}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        />
      </head>
      <body
        className="min-h-full bg-background text-on-surface selection:bg-primary/30 antialiased"
        suppressHydrationWarning
      >
        <AppProvider>
          <I18nProvider>
            <ThemeProvider>
              <AppSettingsSync />
              <PwaRegister />
              <OfflineBanner />
              <NotificationScheduler />
              <main className="mx-auto min-h-full max-w-[480px] px-4 pb-28 pt-2">
                {children}
              </main>
              <BottomNav />
            </ThemeProvider>
          </I18nProvider>
        </AppProvider>
      </body>
    </html>
  );
}

