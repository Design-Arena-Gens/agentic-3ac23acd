import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Garden Design Questionnaire",
  description: "AI-powered garden design consultation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 min-h-screen">
        {children}
      </body>
    </html>
  );
}
