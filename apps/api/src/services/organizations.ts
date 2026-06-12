import { Organization } from "../models/index.js";

export async function getOrCreateDefaultOrganization() {
  return Organization.findOneAndUpdate(
    { slug: "demo-academy" },
    {
      name: "Demo Academy",
      slug: "demo-academy",
      type: "school",
      district: "Demo District",
      timezone: "America/New_York",
      status: "active",
      branding: { primaryColor: "#4f46e5", secondaryColor: "#0ea5e9", accentColor: "#10b981" },
      enabledModules: ["courses", "attendance", "assignments", "gradebook", "schedule", "messages", "announcements", "exams", "skills", "proctoring"]
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}
