import rateLimit from "express-rate-limit";
import { logger } from "../utils/logger.js";

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
  handler: (req, res, next, options) => {
    logger.warn("Rate limit exceeded", {
      requestId: req.id,
      ip: req.ip,
      path: req.originalUrl,
    });
    res.status(options.statusCode).json(options.message);
  },
});

export default contactLimiter;