"use client";

import { Toaster } from "sonner";

import { useCurrentTheme } from "@/lib/providers/theme";

export const SonnerProvider = () => (
  <Toaster
    richColors
    closeButton
    position="bottom-center"
    // Above the add-to-cart bar on phones.
    mobileOffset={{ bottom: 96 }}
    theme={useCurrentTheme()}
  />
);
