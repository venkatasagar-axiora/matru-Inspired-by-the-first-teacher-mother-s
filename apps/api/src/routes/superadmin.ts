import { Router } from "express";
import { z } from "zod";
import { authorize } from "../middleware/auth.js";
import { Organization, SubscriptionPlan, User } from "../models/index.js";
import { writeAudit } from "../services/audit.js";

export const superadminRouter = Router();
const superOnly = authorize("superadmin");

// ─── Platform Metrics ────────────────────────────────────────────────
superadminRouter.get("/metrics", superOnly, async (_req, res, next) => {
  try {
    const [totalOrgs, activeOrgs, totalUsers, totalPlans] = await Promise.all([
      Organization.countDocuments(),
      Organization.countDocuments({ status: "active" }),
      User.countDocuments({ role: { $ne: "superadmin" } }),
      SubscriptionPlan.countDocuments({ isActive: true })
    ]);
    const trialOrgs = await Organization.countDocuments({ subscriptionStatus: "trial" });
    const expiredOrgs = await Organization.countDocuments({ subscriptionStatus: "expired" });
    res.json({ totalOrgs, activeOrgs, trialOrgs, expiredOrgs, totalUsers, totalPlans });
  } catch (error) {
    next(error);
  }
});

// ─── Organization CRUD ───────────────────────────────────────────────
superadminRouter.get("/organizations", superOnly, async (_req, res, next) => {
  try {
    const orgs = await Organization.find().sort({ createdAt: -1 }).limit(200);
    res.json(orgs);
  } catch (error) {
    next(error);
  }
});

superadminRouter.post("/organizations", superOnly, async (req, res, next) => {
  try {
    const body = z.object({
      name: z.string().min(2),
      slug: z.string().min(2),
      type: z.enum(["school", "college", "university", "training", "corporate", "coaching", "ngo", "other"]).default("school"),
      timezone: z.string().default("UTC")
    }).parse(req.body);
    const org = await Organization.create(body);
    await writeAudit(req, "create", "organization", org._id.toString());
    res.status(201).json(org);
  } catch (error) {
    next(error);
  }
});

superadminRouter.patch("/organizations/:id", superOnly, async (req, res, next) => {
  try {
    const org = await Organization.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!org) return res.status(404).json({ message: "Organization not found." });
    await writeAudit(req, "update", "organization", org._id.toString());
    res.json(org);
  } catch (error) {
    next(error);
  }
});

superadminRouter.patch("/organizations/:id/status", superOnly, async (req, res, next) => {
  try {
    const { status } = z.object({ status: z.enum(["active", "inactive", "suspended", "trial"]) }).parse(req.body);
    const org = await Organization.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!org) return res.status(404).json({ message: "Organization not found." });
    await writeAudit(req, "update-status", "organization", org._id.toString(), { status });
    res.json(org);
  } catch (error) {
    next(error);
  }
});

// ─── Subscription Plan CRUD ─────────────────────────────────────────
superadminRouter.get("/plans", superOnly, async (_req, res, next) => {
  try {
    res.json(await SubscriptionPlan.find().sort({ priceMonthly: 1 }));
  } catch (error) {
    next(error);
  }
});

superadminRouter.post("/plans", superOnly, async (req, res, next) => {
  try {
    const plan = await SubscriptionPlan.create(req.body);
    await writeAudit(req, "create", "subscription-plan", plan._id.toString());
    res.status(201).json(plan);
  } catch (error) {
    next(error);
  }
});

superadminRouter.patch("/plans/:id", superOnly, async (req, res, next) => {
  try {
    const plan = await SubscriptionPlan.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!plan) return res.status(404).json({ message: "Plan not found." });
    await writeAudit(req, "update", "subscription-plan", plan._id.toString());
    res.json(plan);
  } catch (error) {
    next(error);
  }
});
