import type { Metadata } from "next";
import "./globals.css";
import { DemoProvider } from "@/components/demo-context";
import { ModalProvider } from "@/components/modals";
import { AppShell } from "@/components/app-shell";

export const metadata: Metadata = {
  title: "Kova · 独立创作者订阅与分享广场",
  description: "面向全球创作者的数字出版社区：瀑布流发现、专栏订阅、单篇付费与一级分享赚钱",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full">
        <DemoProvider>
          <ModalProvider>
            <AppShell>{children}</AppShell>
          </ModalProvider>
        </DemoProvider>
      </body>
    </html>
  );
}
