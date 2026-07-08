import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LoginModal from "@/components/auth/LoginModal";
import { Providers } from "@/providers/Providers";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "تورینو | بهترین تورهای داخلی و خارجی",
  description: "تورینو برگزار کننده بهترین تور های داخلی و خارجی",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className={vazirmatn.variable}>
        <Providers>
          <Header />
          <main className="main-content">{children}</main>
          <Footer />
          <LoginModal />
        </Providers>
      </body>
    </html>
  );
}
