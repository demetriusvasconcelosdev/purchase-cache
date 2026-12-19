import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  rmSync,
} from "node:fs";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";
import type { Store } from "../application/history.ts";
export function fileStore(path: string): Store {
  return {
    read() {
      try {
        return readFileSync(path, "utf8");
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw e;
      }
    },
    replace(raw) {
      mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
      const tmp = path + "." + randomUUID();
      try {
        writeFileSync(tmp, raw, { flag: "wx", mode: 0o600, flush: true });
        renameSync(tmp, path);
      } finally {
        rmSync(tmp, { force: true });
      }
    },
    clear() {
      rmSync(path, { force: true });
    },
  };
}
