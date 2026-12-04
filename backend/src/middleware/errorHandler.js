import { logger } from "../utils/logger.js";

const errorHandler = (err, req, res, next) => {
  const statusCode = err.status || err.statusCode || 500;

  logger.error("Unhandled server error", {
    requestId: req.id,
    method: req.method,
    path: req.originalUrl,
    ip: req.ip,
    statusCode,
    errorName: err.name,
    errorMessage: err.message,
    stack: err.stack,
  });

  let message = "Something went wrong.";
  if (statusCode === 413) {
    message = "Request body is too large.";
  } else if (statusCode === 400) {
    message = "Invalid request data.";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export default errorHandler;