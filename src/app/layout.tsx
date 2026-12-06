import type { Metadata } from "next";
import "./globals.css";
import { DemoProvider } from "@/components/demo-context";
import { ModalProvider } from "@/components/modals";
import { AppShell } from "@/components/app-shell";

export const metadata: Metadata = {
  title: "Kova Press · 独立创作者出版社区",
  description: "阅读独立作者的完整样章，发现月付专栏、视觉手记与个人作品集。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
