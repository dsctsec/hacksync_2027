import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./preview.css";

export const metadata: Metadata = {
  title: "DOOM AI | HackSync 2027",
  icons: { icon: "/doom-ai/avatar.jpg" },
  description: "The HackSync 2027 event assistant.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
