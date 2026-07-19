/**
 * SMS service simulating Dialog / Mobitel gateways.
 * In a real-world scenario, this service calls SMS APIs.
 * In development mode, it writes messages to the console for testing.
 */

/**
 * Send SMS message to a phone number
 * @param {string} phone Patient's phone number
 * @param {string} message Message content
 * @returns {Promise<boolean>} Success indicator
 */
const sendSMS = async (phone, message) => {
  console.log('\n==================================================');
  console.log(`[SMS SENDER] TO: ${phone}`);
  console.log(`[SMS SENDER] MSG: ${message}`);
  console.log('==================================================\n');
  return true;
};

/**
 * Send WhatsApp message to a phone number
 * @param {string} phone Patient's phone number
 * @param {string} message Message content
 * @returns {Promise<boolean>} Success indicator
 */
const sendWhatsApp = async (phone, message) => {
  console.log('\n==================================================');
  console.log(`[WHATSAPP SENDER] TO: ${phone}`);
  console.log(`[WHATSAPP SENDER] MSG: ${message}`);
  console.log('==================================================\n');
  return true;
};

/**
 * Send an OTP code to a phone number
 * @param {string} phone Patient's phone number
 * @param {string} otp OTP code
 * @returns {Promise<boolean>} Success indicator
 */
const sendOTP = async (phone, otp) => {
  const message = `Your Lab Test Booking Platform verification code is: ${otp}. Valid for 5 minutes.`;
  return await sendSMS(phone, message);
};

module.exports = {
  sendSMS,
  sendOTP,
  sendWhatsApp
};
