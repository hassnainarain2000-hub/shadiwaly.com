import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import './globals.css';

export const metadata: Metadata = {
  title: 'Shadiwaly Admin',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="rose-royal">
      <body className="min-h-dvh bg-background text-text antialiased">{children}</body>
    </html>
  );
}
