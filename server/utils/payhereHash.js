const crypto = require('crypto');

/**
 * Generates PayHere MD5 signature hash
 * @param {string} merchantId PayHere Merchant ID
 * @param {string} orderId Booking/Order Reference
 * @param {number} amount PayHere transaction price
 * @param {string} currency PayHere currency (usually "LKR")
 * @param {string} merchantSecret PayHere Merchant Secret key
 * @returns {string} MD5 hash string in uppercase
 */
const generatePayhereHash = (merchantId, orderId, amount, currency, merchantSecret) => {
  // 1. MD5 of secret in uppercase
  const hashedSecret = crypto
    .createHash('md5')
    .update(merchantSecret)
    .digest('hex')
    .toUpperCase();

  // 2. Format amount to 2 decimal places
  const formattedAmount = Number(amount).toFixed(2);

  // 3. Concat variables
  const concatStr = merchantId + orderId + formattedAmount + currency + hashedSecret;

  // 4. Generate final MD5 hash
  return crypto
    .createHash('md5')
    .update(concatStr)
    .digest('hex')
    .toUpperCase();
};

module.exports = generatePayhereHash;
