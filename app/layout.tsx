import "./globals.css";
import React from "react";

export const metadata = {
  title: "Fin Advisor AI - Smart Personal Finance for Young Professionals",
  description: "AI-powered, safe personal finance guidance for young Indian professionals, grounded in John Bogle, Robert Kiyosaki, and Benjamin Graham's wisdom.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
