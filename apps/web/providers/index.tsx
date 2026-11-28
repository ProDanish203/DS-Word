"use client";

import type { ReactNode } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ReactQueryProvider } from "./react-query.provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
      <ReactQueryProvider>{children}</ReactQueryProvider>
    </TooltipProvider>
  );
}
