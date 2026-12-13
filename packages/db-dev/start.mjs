// Local development PostgreSQL without Docker. Data lives in packages/db-dev/.pgdata
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), ".pgdata");
const pg = new EmbeddedPostgres({
  databaseDir: dir,
  user: "littleus",
  password: "littleus",
  port: 5433,
  persistent: true,
});

if (!existsSync(dir)) await pg.initialise();
await pg.start();
try { await pg.createDatabase("littleus"); } catch { /* already exists */ }
console.log("Postgres ready: postgresql://littleus:littleus@localhost:5433/littleus");
const stop = async () => { await pg.stop(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
setInterval(() => {}, 1 << 30);
