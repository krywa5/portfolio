import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "../../i18n/routing";
import "./globals.css";

import Header from "@/components/Header";
import PageTransition from "@/components/PageTransition";
import QueryProvider from "@/components/providers/QueryProvider";
import * as Toast from "@radix-ui/react-toast";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jetbrainsMono",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isPl = locale === "pl";

  return {
    title: isPl
      ? "Krystian Wasilewski — Senior Frontend / React Developer"
      : "Krystian Wasilewski — Senior Frontend / React Developer",
    description: isPl
      ? "Portfolio Senior Frontend / React Developera z ponad 7-letnim doświadczeniem komercyjnym w React, TypeScript, Next.js, TanStack Query i Redux Toolkit."
      : "Portfolio of a Senior Frontend / React Developer with 7+ years of commercial experience in React, TypeScript, Next.js, TanStack Query, and Redux Toolkit.",
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html lang={locale}>
      <body className={`${jetbrainsMono.variable} antialiased min-h-screen flex flex-col`}>
        <NextIntlClientProvider>
          <QueryProvider>
            <Toast.Provider swipeDirection="right">
              <Header />
              <main className="flex-1">
                <PageTransition>{children}</PageTransition>
              </main>
            </Toast.Provider>
          </QueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
