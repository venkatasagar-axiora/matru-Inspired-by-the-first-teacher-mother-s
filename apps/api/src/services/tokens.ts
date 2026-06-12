import jwt, { type SignOptions } from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { env } from "../config/env.js";
import type { UserDocument } from "../models/index.js";

export function signAccessToken(user: UserDocument) {
  const options: SignOptions = { expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"] };
  return jwt.sign(
    { 
      role: user.role, 
      email: user.email, 
      organizationId: user.organizationId?.toString(),
      needsPasswordChange: !!user.needsPasswordChange
    }, 
    env.JWT_ACCESS_SECRET, 
    {
      ...options,
      subject: user._id.toString()
    }
  );
}

export function signRefreshToken(user: UserDocument) {
  const options: SignOptions = { expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"] };
  return jwt.sign({}, env.JWT_REFRESH_SECRET, { ...options, subject: user._id.toString() });
}

export async function hashToken(token: string) {
  return bcrypt.hash(token, 12);
}

export async function compareToken(token: string, hash?: string) {
  if (!hash) return false;
  return bcrypt.compare(token, hash);
}

export function createResetToken() {
  return crypto.randomBytes(32).toString("hex");
}
