import { SonnerProvider } from "@/lib/providers/sonner";
import type { ReactNode } from "react";

export default async function ProductsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <SonnerProvider />
      {children}
    </>
  );
}
