import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { Invitation, User, Organization, SubscriptionPlan, Student, ParentProfile } from "../models/index.js";
import { compareToken, createResetToken, hashToken, signAccessToken, signRefreshToken } from "../services/tokens.js";
import { getOrCreateDefaultOrganization } from "../services/organizations.js";
import { queueEmail } from "../services/outbox.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { writeAudit } from "../services/audit.js";

export const authRouter = Router();

authRouter.post("/register", async (req, res, next) => {
  try {
    const body = z
      .object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(8),
        role: z.enum(["org_admin", "coordinator", "teacher", "student", "parent"]),
        inviteToken: z.string().optional(),
        organizationSlug: z.string().optional()
      })
      .parse(req.body);

    let organizationId: string;
    if (body.role === "org_admin" || body.role === "coordinator" || body.role === "teacher") {
      if (!body.inviteToken) {
        return res.status(403).json({ message: "Staff and administrator accounts must be created by invitation." });
      }
      const invitations = await Invitation.find({ email: body.email, role: body.role, acceptedAt: { $exists: false }, expiresAt: { $gt: new Date() } }).select(
        "+tokenHash"
      );
      const invitation = await findMatchingInvitation(invitations, body.inviteToken);
      if (!invitation) return res.status(403).json({ message: "Invitation is invalid or expired." });
      organizationId = invitation.organizationId.toString();
      invitation.acceptedAt = new Date();
      await invitation.save();
    } else {
      // For students/parents, resolve org from slug or use default
      if (body.organizationSlug) {
        const org = await Organization.findOne({ slug: body.organizationSlug, status: { $ne: "suspended" } });
        if (!org) return res.status(404).json({ message: "Organization not found." });
        organizationId = org._id.toString();
      } else {
        const org = await getOrCreateDefaultOrganization();
        organizationId = org._id.toString();
      }
    }

    // Organization plan limits check
    if (organizationId) {
      const org = await Organization.findById(organizationId).populate("subscriptionPlanId");
      if (org && org.subscriptionPlanId) {
        const plan = org.subscriptionPlanId as any;
        const limits = plan.limits;
        if (limits && limits.maxUsers) {
          const userCount = await User.countDocuments({ organizationId });
          if (userCount >= limits.maxUsers) {
            return res.status(403).json({
              message: `User registration quota reached. Maximum allowed under plan: ${limits.maxUsers}`
            });
          }
        }
      }
    }

    const userStatus = (body.role === "student" || body.role === "parent") ? "inactive" : "active";
    const user = await User.create({ ...body, organizationId, status: userStatus });

    // Auto-provision Student/Parent profile document
    if (body.role === "student") {
      await Student.create({
        organizationId,
        userId: user._id,
        studentId: "S-" + Date.now(),
        gradeLevel: "1",
        fullName: user.name,
        enrollmentStatus: "pending",
        status: "inactive"
      });
    } else if (body.role === "parent") {
      await ParentProfile.create({
        organizationId,
        userId: user._id,
        name: user.name,
        email: user.email
      });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = await hashToken(refreshToken);
    await user.save();
    res.status(201).json({ user, accessToken, refreshToken });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/onboard", async (req, res, next) => {
  try {
    const body = z.object({
      adminName: z.string().min(2),
      adminEmail: z.string().email(),
      adminPassword: z.string().min(8),
      orgName: z.string().min(2),
      orgSlug: z.string().min(2),
      orgType: z.enum(["school", "college", "university", "training", "corporate", "coaching", "ngo", "other"]),
      primaryColor: z.string().default("#4f46e5"),
      secondaryColor: z.string().default("#1e293b"),
      terminologyPreset: z.enum(["school", "university", "corporate", "coaching"]).default("school"),
      planSlug: z.string().default("pro-institution")
    }).parse(req.body);

    const existingOrg = await Organization.findOne({ slug: body.orgSlug });
    if (existingOrg) return res.status(400).json({ message: "Organization slug is already taken." });

    const existingUser = await User.findOne({ email: body.adminEmail });
    if (existingUser) return res.status(400).json({ message: "Admin email is already registered." });

    const plan = await SubscriptionPlan.findOne({ slug: body.planSlug }) || 
                 await SubscriptionPlan.findOne({ priceMonthly: 99 }) ||
                 { _id: null, features: ["courses", "attendance", "gradebook", "exams", "proctoring", "skills"] };

    let customTerminology: Record<string, string> = {};
    if (body.terminologyPreset === "university") {
      customTerminology = { student: "Learner", course: "Module", class: "Lecture", gradebook: "Assessments" };
    } else if (body.terminologyPreset === "corporate") {
      customTerminology = { student: "Associate", course: "Training", class: "Cohort", gradebook: "Assessments" };
    } else if (body.terminologyPreset === "coaching") {
      customTerminology = { student: "Candidate", course: "Program", class: "Batch", gradebook: "Grades" };
    }

    const org = await Organization.create({
      name: body.orgName,
      slug: body.orgSlug,
      type: body.orgType,
      status: "active",
      subscriptionStatus: "active",
      subscriptionPlanId: plan._id,
      branding: {
        primaryColor: body.primaryColor,
        secondaryColor: body.secondaryColor,
        accentColor: body.primaryColor
      },
      customTerminology,
      enabledModules: plan.features || ["courses", "attendance", "gradebook", "exams", "proctoring", "skills"]
    });

    const user = await User.create({
      name: body.adminName,
      email: body.adminEmail,
      password: body.adminPassword,
      role: "org_admin",
      organizationId: org._id
    });

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = await hashToken(refreshToken);
    await user.save();

    await writeAudit({ ...req, user } as any, "create", "onboarding", org._id.toString());
    res.status(201).json({ user, accessToken, refreshToken, organization: org });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const { email, password } = z.object({ email: z.string().email(), password: z.string() }).parse(req.body);
    const user = await User.findOne({ email }).select("+password +refreshTokenHash +status +needsPasswordChange");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    if (user.status === "inactive" || user.status === "left") {
      return res.status(403).json({ message: "Your access has been blocked. Please contact the administrator." });
    }
    // For non-superadmin, check org status
    if (user.role !== "superadmin" && user.organizationId) {
      const org = await Organization.findById(user.organizationId);
      if (org && org.status === "suspended") {
        return res.status(403).json({ message: "Your organization's account has been suspended. Please contact support." });
      }
    }
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = await hashToken(refreshToken);
    await user.save();
    // Fetch org details for the client
    let organization = null;
    if (user.organizationId) {
      organization = await Organization.findById(user.organizationId).select("name slug type logoUrl branding customTerminology enabledModules");
    }
    await writeAudit({ ...req, user } as any, "login", "auth", user._id.toString());
    res.json({ user, accessToken, refreshToken, organization });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/change-password", authenticate, async (req, res, next) => {
  try {
    const user = req.user as any;
    const { password } = z.object({ password: z.string().min(8) }).parse(req.body);
    const dbUser = await User.findById(user._id);
    if (!dbUser) return res.status(404).json({ message: "User not found." });
    dbUser.password = password;
    dbUser.needsPasswordChange = false;
    await dbUser.save();
    const accessToken = signAccessToken(dbUser);
    await writeAudit(req, "change-password", "auth", dbUser._id.toString());
    res.json({ message: "Password updated successfully.", accessToken });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/refresh", async (req, res, next) => {
  try {
    const { refreshToken } = z.object({ refreshToken: z.string() }).parse(req.body);
    const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    const userId = typeof payload.sub === "string" ? payload.sub : "";
    const user = await User.findById(userId).select("+refreshTokenHash");
    if (!user || !(await compareToken(refreshToken, user.refreshTokenHash ?? undefined))) {
      return res.status(401).json({ message: "Invalid refresh token." });
    }
    res.json({ accessToken: signAccessToken(user) });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/forgot-password", async (req, res, next) => {
  try {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);
    const user = await User.findOne({ email }).select("+resetPasswordTokenHash");
    if (user && user.organizationId) {
      const token = createResetToken();
      user.resetPasswordTokenHash = await hashToken(token);
      user.resetPasswordExpiresAt = new Date(Date.now() + 1000 * 60 * 30);
      await user.save();
      await queueEmail(user.organizationId.toString(), email, "Reset your LMS Platform password", `Use this reset token within 30 minutes: ${token}`);
    }
    res.json({ message: "If an account exists, password reset instructions have been sent." });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/logout", authenticate, async (req, res, next) => {
  try {
    const user = req.user as { _id: string; organizationId: string };
    await User.findByIdAndUpdate(user._id, { $unset: { refreshTokenHash: "" } });
    await writeAudit(req, "logout", "auth", user._id.toString());
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

authRouter.post("/invitations", authenticate, authorize("org_admin"), async (req, res, next) => {
  try {
    const actor = req.user as { _id: string; organizationId: string };
    const body = z
      .object({
        email: z.string().email(),
        role: z.enum(["org_admin", "coordinator", "teacher", "student", "parent", "proctor"])
      })
      .parse(req.body);
    const token = createResetToken();
    const invitation = await Invitation.create({
      organizationId: actor.organizationId,
      email: body.email,
      role: body.role,
      tokenHash: await hashToken(token),
      invitedBy: actor._id,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
    });
    await queueEmail(actor.organizationId, body.email, "You are invited to the LMS Platform", `Use this invitation token within 7 days: ${token}`);
    await writeAudit(req, "create", "invitation", invitation._id.toString(), { email: body.email, role: body.role });
    res.status(201).json({ invitation: { _id: invitation._id, email: invitation.email, role: invitation.role, expiresAt: invitation.expiresAt }, token });
  } catch (error) {
    next(error);
  }
});

async function findMatchingInvitation(invitations: Array<any>, token: string) {
  for (const invitation of invitations) {
    if (await compareToken(token, invitation.tokenHash)) return invitation;
  }
  return undefined;
}

authRouter.post("/reset-password", async (req, res, next) => {
  try {
    const { email, token, password } = z
      .object({
        email: z.string().email(),
        token: z.string().min(16),
        password: z.string().min(8)
      })
      .parse(req.body);

    const user = await User.findOne({ email }).select("+resetPasswordTokenHash +password");
    const isValid =
      user?.resetPasswordExpiresAt &&
      user.resetPasswordExpiresAt.getTime() > Date.now() &&
      (await compareToken(token, user.resetPasswordTokenHash ?? undefined));

    if (!user || !isValid) {
      return res.status(400).json({ message: "Reset token is invalid or expired." });
    }

    user.password = password;
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();
    res.json({ message: "Password reset complete." });
  } catch (error) {
    next(error);
  }
});
