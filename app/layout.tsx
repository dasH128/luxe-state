import type { Metadata } from "next";
import { Work_Sans } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-work-sans",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Luxe Estate — Premium Real Estate",
  description: "Luxe Estate — Find your sanctuary",
};

/**
 * Root layout.
 *
 * The `lang` attribute is populated from the `x-locale` header injected
 * by proxy.ts, which ensures it always matches the locale in the URL path.
 */
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const locale = headersList.get("x-locale") ?? "en";

  return (
    <html
      lang={locale}
      className={`${workSans.variable} antialiased h-full`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/icon?family=Material+Icons"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-on-background font-sans min-h-full flex flex-col selection:bg-primary/30 selection:text-on-background">
        {children}
      </body>
    </html>
  );
}
