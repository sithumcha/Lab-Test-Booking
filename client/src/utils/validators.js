/**
 * Validates Sri Lankan mobile phone numbers (e.g. 0771234567, +94771234567, 94771234567)
 * @param {string} phone Phone string
 * @returns {boolean} Whether valid
 */
export const validatePhone = (phone) => {
  if (!phone) return false;
  // Regex matches 9 or 10 digit local numbers or with country codes
  const phoneRegex = /^(?:\+94|94|0)?7\d{8}$/;
  return phoneRegex.test(phone.trim());
};

/**
 * Validates standard email addresses
 * @param {string} email Email string
 * @returns {boolean} Whether valid
 */
export const validateEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};
