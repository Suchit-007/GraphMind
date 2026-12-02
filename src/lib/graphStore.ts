import { enterpriseSeed } from "@/domain/seed";
import type { GraphData } from "@/domain/types";

let cache: GraphData | null = null;

export function getGraph(): GraphData {
  if (!cache) {
    cache = enterpriseSeed();
  }
  return cache;
}

export function resetGraphForTests(data?: GraphData) {
  cache = data ?? enterpriseSeed();
}
