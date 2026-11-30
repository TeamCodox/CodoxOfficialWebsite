import contactValidator from "../validators/contact.validator.js";
import sendTelegramMessage from "../services/telegram.service.js";
import verifyTurnstileToken from "../services/turnstile.service.js";

const submitContactForm = async (req, res, next) => {
  try {
    const { name, email, phone, service, message, turnstileToken } = req.body;

    // Step 1: Validate all fields (including token presence check)
    const validationError = contactValidator(req.body);
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    // Step 2: Verify Turnstile token with Cloudflare's server
    // Pass visitor IP for stricter validation (works behind proxies with trust proxy enabled)
    const clientIp = req.ip;
    const isHuman = await verifyTurnstileToken(turnstileToken, clientIp);

    if (!isHuman) {
      return res.status(403).json({
        success: false,
        message: "Security verification failed. Please try again.",
      });
    }

    // Step 3: Prepare and send Telegram notification
    const telegramMessage = `
🔔 NEW INQUIRY

👤 Name: ${name.trim()}
📧 Email: ${email.trim()}
📞 Phone: ${phone.trim()}

🛠 Service: ${service.trim()}

💬 Message:
${message.trim()}
`;

    await sendTelegramMessage(telegramMessage);

    return res.status(200).json({
      success: true,
      message: "Inquiry submitted successfully!",
    });

  } catch (error) {
    next(error);
  }
};

export default submitContactForm;
