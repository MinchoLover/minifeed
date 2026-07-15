import type { Metadata } from "next";
import { Suspense } from "react";
import { ThemeProvider } from "next-themes";

import {
  AppHeader,
  AppHeaderFallback,
} from "@/components/minifeed/app-header";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "MiniFeed",
  description: "작은 장면과 댓글을 나누는 미니 피드",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="min-h-svh bg-background font-sans text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <a
            href="#main-content"
            className="fixed left-3 top-3 z-50 -translate-y-20 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            본문으로 건너뛰기
          </a>
          <Suspense fallback={<AppHeaderFallback />}>
            <AppHeader />
          </Suspense>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
