const generatePayhereHash = require('../utils/payhereHash');
const crypto = require('crypto');

const MERCHANT_ID = process.env.PAYHERE_MERCHANT_ID || '1211111'; // Mock sandbox merchant ID
const SECRET = process.env.PAYHERE_SECRET || 'sandboxSecret123'; // Mock sandbox merchant secret
const IS_SANDBOX = true;

/**
 * Initiates checkout data and generates signature hash
 * @param {object} param0 Checkout parameters
 * @returns {object} Form arguments for PayHere checkout
 */
const getCheckoutParams = ({ bookingId, amount, patientName, email, phone, address }) => {
  const currency = 'LKR';
  const returnUrl = `http://localhost:5173/book/confirm?bookingId=${bookingId}`;
  const cancelUrl = `http://localhost:5173/book/pay?bookingId=${bookingId}&status=cancelled`;
  const notifyUrl = `http://localhost:5000/api/payments/notify`; // Webhook address

  const hash = generatePayhereHash(MERCHANT_ID, bookingId, amount, currency, SECRET);

  const hashedSecret = crypto.createHash('md5').update(SECRET).digest('hex').toUpperCase();
  const mockWebhookHash = crypto.createHash('md5').update(MERCHANT_ID + bookingId + Number(amount).toFixed(2) + currency + '2' + hashedSecret).digest('hex').toUpperCase();

  return {
    merchant_id: MERCHANT_ID,
    return_url: returnUrl,
    cancel_url: cancelUrl,
    notify_url: notifyUrl,
    order_id: bookingId,
    items: `Lab Booking Ref: ${bookingId}`,
    currency: currency,
    amount: Number(amount).toFixed(2),
    first_name: patientName.split(' ')[0] || 'Patient',
    last_name: patientName.split(' ').slice(1).join(' ') || 'User',
    email: email || 'patient@labflow.lk',
    phone: phone || '0771234567',
    address: address || 'No. 10, Colombo',
    city: 'Colombo',
    country: 'Sri Lanka',
    hash,
    sandbox_mode: IS_SANDBOX,
    mock_webhook_hash: mockWebhookHash
  };
};

/**
 * Validates the webhook callback from PayHere
 * @param {object} body PayHere notify request body
 * @returns {boolean} Whether signature is valid
 */
const verifyWebhookSignature = (body) => {
  const {
    merchant_id,
    order_id,
    payhere_amount,
    payhere_currency,
    status_code,
    md5sig
  } = body;

  // Recalculate signature
  const hashedSecret = crypto
    .createHash('md5')
    .update(SECRET)
    .digest('hex')
    .toUpperCase();

  const concatStr = merchant_id + order_id + payhere_amount + payhere_currency + status_code + hashedSecret;
  const recalculatedSig = crypto
    .createHash('md5')
    .update(concatStr)
    .digest('hex')
    .toUpperCase();

  return recalculatedSig === md5sig;
};

module.exports = {
  getCheckoutParams,
  verifyWebhookSignature
};
