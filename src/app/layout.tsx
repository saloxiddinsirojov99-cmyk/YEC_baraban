import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YEC LUCKY DRAW — Premium Digital Raffle Platform",
  description: "YEC Gilam rasmiy elektron lotereya va baraban tizimi",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#070b14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz" className="h-full antialiased">
      <body className="min-h-full bg-[#070b14] text-slate-100 font-sans overflow-x-hidden selection:bg-amber-400/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
