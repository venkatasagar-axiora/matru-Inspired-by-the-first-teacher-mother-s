import type { ErrorRequestHandler, RequestHandler } from "express";

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const status = error.statusCode ?? 500;
  res.status(status).json({
    message: error.message ?? "Unexpected server error",
    details: process.env.NODE_ENV === "production" ? undefined : error.stack
  });
};
