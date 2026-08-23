import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Zain } from "next/font/google";
import { ModalProvider } from "@/hooks/useModal";
import "./globals.css";

const zain = Zain({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-zain",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "{{PROJECT_NAME}}",
  description: "Next.js TypeScript boilerplate by Arbitrat.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className={`${zain.variable} ${dmSans.variable}`}>
      <body className={dmSans.className}>
        <ModalProvider>{children}</ModalProvider>
      </body>
    </html>
  );
}
