import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { seedDemoData } from "../services/seed.js";

await connectDatabase();
await seedDemoData();
await disconnectDatabase();

console.log("Demo data seeded. Login with admin@school.example / password123");
