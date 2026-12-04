import { env } from "./env.js";

/**
 * Centralized external API URLs used across the backend.
 */
export const URLS = {
  turnstile: {
    verify: "https://challenges.cloudflare.com/turnstile/v0/siteverify",
  },
  telegram: {
    sendMessage: `https://api.telegram.org/bot${env.telegramBotToken}/sendMessage`,
  },
};

