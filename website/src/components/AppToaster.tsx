"use client";

import { Toaster } from "sonner";

/** Root toaster — Cosmic Luxury dark shell. */
export function AppToaster() {
  return (
    <Toaster
      theme="dark"
      position="bottom-center"
      closeButton
      offset={24}
      mobileOffset={16}
      toastOptions={{
        style: {
          background: "color-mix(in oklab, var(--graphite) 92%, transparent)",
          border: "1px solid var(--hairline)",
          color: "var(--pearl)",
          borderRadius: "2px",
        },
      }}
    />
  );
}
