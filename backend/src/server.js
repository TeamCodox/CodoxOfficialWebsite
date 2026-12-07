import app from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./utils/logger.js";

if (!process.env.VERCEL) {
  app.listen(env.port, () => {
    logger.info("Server started", { port: env.port });
  });
}

export default app;