// app/layout.tsx
"use client";

import { Footer } from "@/components/landing/footer";
import { Navigation } from "@/components/landing/navigation";
import { AuthProvider } from "@/lib/auth-context";
import { Inter } from "next/font/google";
import "./global.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";
import { usePathname } from "next/navigation";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Check if current route is a dashboard route
  const isDashboard = pathname?.startsWith("/dashboard");

  return (
    <html lang="en">
      <body className={inter.className}>
        <ThemeProvider>
          {!isDashboard && <Navigation />}
          <AuthProvider>
            {children}
            <Toaster position="top-right" richColors />
          </AuthProvider>
          {!isDashboard && <Footer />}
        </ThemeProvider>
      </body>
    </html>
  );
}
