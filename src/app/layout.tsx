import type { Metadata, Viewport } from "next";
import { RotateNotice } from "@/components/app/RotateNotice";
import { ServiceWorker } from "@/components/app/ServiceWorker";
import { SessionGuard } from "@/components/app/SessionGuard";
import { strings } from "@/content/strings.es-CL";
import { nunito } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: strings.app.title,
  description: strings.app.description,
  robots: { index: false, follow: false },
  applicationName: strings.app.title,
  appleWebApp: { capable: true, title: strings.app.title, statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#7cc8f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CL" className={`${nunito.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <SessionGuard />
        <RotateNotice />
        <ServiceWorker />
      </body>
    </html>
  );
}
