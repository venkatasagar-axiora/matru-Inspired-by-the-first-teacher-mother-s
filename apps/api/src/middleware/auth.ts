import passport from "passport";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { User, Organization, type Role } from "../models/index.js";

passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: env.JWT_ACCESS_SECRET
    },
    async (payload, done) => {
      try {
        const user = await User.findById(payload.sub);
        if (!user) return done(null, false);
        // Superadmins have no org bound
        if (user.role !== "superadmin") {
          if (payload.organizationId && user.organizationId?.toString() !== payload.organizationId) return done(null, false);
          // Verify org subscription is not suspended
          if (user.organizationId) {
            const org = await Organization.findById(user.organizationId);
            if (org && org.status === "suspended") return done(null, false);
          }
        }
        return done(null, user);
      } catch (error) {
        return done(error, false);
      }
    }
  )
);

export const authenticate = passport.authenticate("jwt", { session: false });

export function authorize(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as { role?: Role } | undefined;
    if (!user?.role || !allowedRoles.includes(user.role)) {
      return res.status(403).json({ message: "You do not have permission to perform this action." });
    }
    next();
  };
}
