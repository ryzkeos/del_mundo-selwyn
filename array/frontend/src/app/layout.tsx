import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/common/toast";
import { AppShell } from "@/layouts/app_shell";
import { AuthProvider } from "@/state/auth_context";
import { CartProvider } from "@/state/cart_context";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/components.css";

export const metadata: Metadata = { title: "Fresh Dairy", description: "Order fresh milk, cheese, yogurt, butter and ice cream online", icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon-32.png", sizes: "32x32", type: "image/png" }, { url: "/favicon-192.png", sizes: "192x192", type: "image/png" }], apple: "/apple-touch-icon.png" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

const THEME_SCRIPT = `try{var t=localStorage.getItem("fresh_dairy_theme");if(!t){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body>
        <div id="app_root">
          <AuthProvider>
            <ToastProvider>
              <CartProvider>
                <AppShell>{children}</AppShell>
              </CartProvider>
            </ToastProvider>
          </AuthProvider>
        </div>
      </body>
    </html>
  );
}
