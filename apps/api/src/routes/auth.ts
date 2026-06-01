import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { Invitation, User } from "../models/index.js";
import { compareToken, createResetToken, hashToken, signAccessToken, signRefreshToken } from "../services/tokens.js";
import { getOrCreateDefaultSchool } from "../services/schools.js";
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
        role: z.enum(["admin", "teacher", "student", "parent"]),
        inviteToken: z.string().optional()
      })
      .parse(req.body);

    let schoolId: string;
    if (body.role === "admin" || body.role === "teacher") {
      if (!body.inviteToken) {
        return res.status(403).json({ message: "Staff and administrator accounts must be created by invitation." });
      }
      const invitations = await Invitation.find({ email: body.email, role: body.role, acceptedAt: { $exists: false }, expiresAt: { $gt: new Date() } }).select(
        "+tokenHash"
      );
      const invitation = await findMatchingInvitation(invitations, body.inviteToken);
      if (!invitation) return res.status(403).json({ message: "Invitation is invalid or expired." });
      schoolId = invitation.schoolId.toString();
      invitation.acceptedAt = new Date();
      await invitation.save();
    } else {
      const school = await getOrCreateDefaultSchool();
      schoolId = school._id.toString();
    }

    const user = await User.create({ ...body, schoolId });
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = await hashToken(refreshToken);
    await user.save();
    res.status(201).json({ user, accessToken, refreshToken });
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
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = await hashToken(refreshToken);
    await user.save();
    await writeAudit({ ...req, user } as any, "login", "auth", user._id.toString());
    res.json({ user, accessToken, refreshToken });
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
    if (user) {
      const token = createResetToken();
      user.resetPasswordTokenHash = await hashToken(token);
      user.resetPasswordExpiresAt = new Date(Date.now() + 1000 * 60 * 30);
      await user.save();
      await queueEmail(user.schoolId.toString(), email, "Reset your K12 Platform password", `Use this reset token within 30 minutes: ${token}`);
    }
    res.json({ message: "If an account exists, password reset instructions have been sent." });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/logout", authenticate, async (req, res, next) => {
  try {
    const user = req.user as { _id: string; schoolId: string };
    await User.findByIdAndUpdate(user._id, { $unset: { refreshTokenHash: "" } });
    await writeAudit(req, "logout", "auth", user._id.toString());
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

authRouter.post("/invitations", authenticate, authorize("admin"), async (req, res, next) => {
  try {
    const actor = req.user as { _id: string; schoolId: string };
    const body = z
      .object({
        email: z.string().email(),
        role: z.enum(["admin", "teacher", "student", "parent"])
      })
      .parse(req.body);
    const token = createResetToken();
    const invitation = await Invitation.create({
      schoolId: actor.schoolId,
      email: body.email,
      role: body.role,
      tokenHash: await hashToken(token),
      invitedBy: actor._id,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
    });
    await queueEmail(actor.schoolId, body.email, "You are invited to K12 Platform", `Use this invitation token within 7 days: ${token}`);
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
