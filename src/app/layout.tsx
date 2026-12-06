import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: '...',
  robots: {
    index: false,   // → génère <meta name="robots" content="noindex">
    follow: false,  // → génère <meta name="robots" content="nofollow">
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
