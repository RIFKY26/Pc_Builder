import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Rakit — PC Builder", description: "Rancang PC yang cocok dengan budget dan kebutuhanmu." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
