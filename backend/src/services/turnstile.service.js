import { env } from "../config/env.js";
import { URLS } from "../config/urls.js";
import { logger } from "../utils/logger.js";

/**
 * Verifies a Cloudflare Turnstile token with Cloudflare's server.
 *
 * @param {string} token - The cf-turnstile-response token from the frontend.
 * @param {string} [clientIp] - Optional visitor IP for stricter validation.
 * @param {string} [requestId] - Optional request ID for log correlation.
 * @returns {Promise<boolean>} true if the token is valid, false otherwise.
 */
const verifyTurnstileToken = async (token, clientIp, requestId) => {
  const body = {
    secret: env.turnstileSecretKey,
    response: token,
  };

  // Providing the visitor IP makes verification stricter (recommended)
  if (clientIp) {
    body.remoteip = clientIp;
  }

  const response = await fetch(URLS.turnstile.verify, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  });

  const data = await response.json();

  if (!response.ok) {
    logger.error("Turnstile verification request failed", {
      requestId,
      status: response.status,
      data,
    });
    return false;
  }

  // Log error codes from Cloudflare in development for easier debugging
  if (!data.success && data["error-codes"]?.length) {
    logger.warn("Turnstile validation failed", {
      requestId,
      errorCodes: data["error-codes"],
    });
  }

  return data.success === true;
};

export default verifyTurnstileToken;
