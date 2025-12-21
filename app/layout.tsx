import "@/styles/globals.css";
import { Nunito } from "next/font/google";
import { Metadata, Viewport } from "next";
import clsx from "clsx";

import { Providers } from "./providers";

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { siteConfig } from "@/config/site";
import { fontSans } from "@/config/fonts";
import TopNavbar from "@/components/ui/navbar";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: "/favicon.ico",
  },
};

// export const viewport: Viewport = {
//   themeColor: [
//     { media: "(prefers-color-scheme: light)", color: "white" },
//     { media: "(prefers-color-scheme: dark)", color: "black" },
//   ],
// };

const nunito = Nunito({
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className={nunito.className} suppressHydrationWarning lang="en">
      <head />
      <body className={clsx("min-h-screen bg-background antialiased")}>
        <TopNavbar />
        <Providers>
          <SidebarProvider>
            <AppSidebar />
            <main className="flex w-full flex-col">
              <SidebarTrigger />
              {children}
            </main>
          </SidebarProvider>
        </Providers>
      </body>
    </html>
  );
}
