import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { seedDemoData } from "./services/seed.js";

await connectDatabase();
if (env.SEED_ON_START) {
  await seedDemoData();
}

createApp().listen(env.PORT, () => {
  console.log(`K12 API listening on http://localhost:${env.PORT}/api/v1`);
});
