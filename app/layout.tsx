import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Viola UI Code · Free",
  description: "Viola UI components for Next.js and Tailwind CSS v4",
};

const themeScript = `try{var v=new URLSearchParams(location.search).get("state")||localStorage.getItem("viola-variant");if(v==="new"||v==="cash")document.documentElement.dataset.variant=v}catch(e){}try{var q=new URLSearchParams(location.search).get("theme");var d=q?q==="dark":localStorage.getItem("viola-theme")==="dark";if(d){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark"}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable} suppressHydrationWarning>
      <head>
        {/* Applies the saved theme (and account variant) before first paint, so a reload never flashes the wrong one */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
