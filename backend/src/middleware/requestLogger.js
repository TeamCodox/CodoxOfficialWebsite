import crypto from "node:crypto";
import { logger } from "../utils/logger.js";

const requestLogger = (req, res, next) => {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();

  req.id = requestId;
  res.setHeader("X-Request-Id", requestId);

  res.on("finish", () => {
    logger.info("HTTP request", {
      requestId,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Date.now() - startTime,
      ip: req.ip,
    });
  });

  next();
};

export default requestLogger;
