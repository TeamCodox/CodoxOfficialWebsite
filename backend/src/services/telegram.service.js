import { env } from "../config/env.js";
import { URLS } from "../config/urls.js";

const sendTelegramMessage = async (message) => {
  const response = await fetch(URLS.telegram.sendMessage, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      chat_id: env.telegramChatId,
      text: message,
    }),
    signal: AbortSignal.timeout(5000),
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    console.error("Telegram API error:", data);

    throw new Error("Failed to send Telegram notification.");
  }

  return data;
};

export default sendTelegramMessage;