import { SonnerProvider } from "@/lib/providers/sonner";
import type { ReactNode } from "react";

export default async function CheckoutLayout({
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
