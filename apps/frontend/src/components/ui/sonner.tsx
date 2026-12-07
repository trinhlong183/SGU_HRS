"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      richColors
      position="top-right"
      toastOptions={{
        classNames: {
          toast: "border border-border bg-card text-card-foreground shadow-md",
        },
      }}
      {...props}
    />
  );
}
