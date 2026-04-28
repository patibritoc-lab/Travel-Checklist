"use client";

import { useCloudSync } from "@/hooks/use-cloud-sync";

export function CloudSyncBootstrap() {
  useCloudSync();
  return null;
}
