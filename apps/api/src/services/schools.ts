import { School } from "../models/index.js";

export async function getOrCreateDefaultSchool() {
  return School.findOneAndUpdate(
    { slug: "demo-school" },
    {
      name: "Demo School",
      slug: "demo-school",
      district: "Demo District",
      timezone: "America/New_York",
      status: "active"
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}
