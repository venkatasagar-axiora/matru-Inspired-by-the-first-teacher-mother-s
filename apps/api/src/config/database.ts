import mongoose from "mongoose";
import { env } from "./env.js";

let memoryServer: { getUri(): string; stop(): Promise<boolean> } | undefined;

export async function connectDatabase() {
  mongoose.set("strictQuery", true);
  if (env.USE_MEMORY_DB) {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const server = await MongoMemoryServer.create();
    memoryServer = server;
    await mongoose.connect(server.getUri());
    return;
  }

  await mongoose.connect(env.MONGODB_URI);
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  await memoryServer?.stop();
}
