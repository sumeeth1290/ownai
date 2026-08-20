import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { CartBar } from "@/components/CartBar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "BiteGo — Food delivery",
  description:
    "Order food from restaurants near you. A Swiggy/Zomato-style demo with customer, kitchen and rider apps.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${plusJakarta.variable} min-h-screen antialiased`}>
        <Providers>
          <Header />
          <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-6">{children}</main>
          <Footer />
          <CartBar />
        </Providers>
      </body>
    </html>
  );
}
