const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARS_REGEX = /^\+?[0-9\s\-().]+$/;

const contactValidator = (data) => {
  const { name, email, phone, service, message, turnstileToken } = data || {};

  // Check Turnstile token is present (actual verification happens in controller)
  if (typeof turnstileToken !== "string" || !turnstileToken.trim()) {
    return "Security verification token is missing.";
  }

  // Check required fields
  const requiredFields = {
    name,
    email,
    phone,
    service,
    message,
  };

  for (const [field, value] of Object.entries(requiredFields)) {
    if (typeof value !== "string" || !value.trim()) {
      return `Please provide a valid ${field}.`;
    }
  }

  // Check maximum lengths
  if (
    name.length > 100 ||
    email.length > 254 ||
    phone.length > 15 ||
    service.length > 50 ||
    message.length > 3000
  ) {
    return "One or more fields are too long.";
  }

  // Check email format
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Please provide a valid email address.";
  }

  // Check phone format (allowed characters and 7–15 digits)
  const trimmedPhone = phone.trim();
  const phoneDigits = trimmedPhone.replace(/\D/g, "");
  if (
    !PHONE_CHARS_REGEX.test(trimmedPhone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    return "Please provide a valid phone number.";
  }

  return null;
};

export default contactValidator;
