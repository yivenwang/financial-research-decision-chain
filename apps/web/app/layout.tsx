import { sitePath } from "@/lib/site-path";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "安克创新研究决策链 MVP",
  description: "将来源、证据、论点、假设、确定性计算与研究决策串成可追溯更新闭环。",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: sitePath("/favicon.svg"),
    shortcut: sitePath("/favicon.svg"),
  },
  robots: { index: false, follow: false, nocache: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
