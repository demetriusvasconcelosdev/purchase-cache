import { history } from "./application/history.ts";
import { fileStore } from "./infrastructure/file.ts";
const cache = history(fileStore(".history/purchases.json"));
const url = process.env.HISTORY_URL;
console.table(
  await cache.refresh(async () => {
    if (process.argv.includes("--offline")) throw new Error("Offline");
    if (!url) return [{ id: "order-105", cents: 1875 }];
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error("History unavailable");
    return (await response.json()) as { id: string; cents: number }[];
  }),
);
