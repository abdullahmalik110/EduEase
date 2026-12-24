import fs from "node:fs";
import { databaseFile, openDb } from "./index";
import { seed } from "./seed";

/** `--if-missing` leaves an existing database alone. */
const file = databaseFile();
if (process.argv.includes("--if-missing") && fs.existsSync(file)) process.exit(0);

for (const suffix of ["", "-wal", "-shm"]) fs.rmSync(file + suffix, { force: true });
seed(openDb(file));
console.log(`Demo database ready: ${file}`);
