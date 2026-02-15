"use client";

import { ViewerProvider } from "@/context/ViewerContext";
import { AppShell } from "@/components/layout/AppShell";

export default function Home() {
  return (
    <ViewerProvider>
      <AppShell />
    </ViewerProvider>
  );
}
