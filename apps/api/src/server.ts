import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { seedDemoData } from "./services/seed.js";
import { startEmailOutboxWorker } from "./services/outbox.js";

await connectDatabase();
if (env.SEED_ON_START) {
  await seedDemoData();
}

startEmailOutboxWorker();

createApp().listen(env.PORT, () => {
  console.log(`LMS SaaS API listening on http://localhost:${env.PORT}/api/v1`);
});
