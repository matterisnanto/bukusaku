import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "BukuSaku | AI-Powered Voice Financial Bookkeeping",
  description: "Aplikasi pencatatan keuangan pribadi & UMKM berbasis AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full" suppressHydrationWarning>
      <body className="min-h-full w-full flex justify-center bg-slate-100 dark:bg-[#0B0E14] text-slate-900 dark:text-white antialiased transition-colors duration-200 selection:bg-[#6C5CE7]/30 selection:text-white">
        <Providers>
          <main className="w-full max-w-md min-h-screen bg-slate-100 dark:bg-[#0B0E14] flex flex-col relative pb-24 border-x border-slate-200 dark:border-gray-900/50 shadow-sm dark:shadow-2xl">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}

