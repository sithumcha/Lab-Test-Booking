const nodemailer = require('nodemailer');

// Set up transporter based on env variables, fallback to mock/console log
const useRealSmtp = process.env.EMAIL_HOST && process.env.EMAIL_USER;

let transporter;
if (useRealSmtp) {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: process.env.EMAIL_PORT === '465',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
}

/**
 * Sends an email notification
 * @param {string} to Recipient email
 * @param {string} subject Subject line
 * @param {string} text Plain text content
 * @param {string} html HTML content
 * @returns {Promise<boolean>} Success state
 */
const sendEmail = async ({ to, subject, text, html }) => {
  if (useRealSmtp && transporter) {
    try {
      await transporter.sendMail({
        from: `"${process.env.EMAIL_FROM_NAME || 'LabFlow Platform'}" <${process.env.EMAIL_FROM_ADDRESS || 'noreply@labflow.lk'}>`,
        to,
        subject,
        text,
        html
      });
      return true;
    } catch (err) {
      console.error('SMTP sending error:', err);
      return false;
    }
  } else {
    console.log('\n==================================================');
    console.log(`[EMAIL SENDER] TO: ${to}`);
    console.log(`[EMAIL SENDER] SUBJECT: ${subject}`);
    console.log(`[EMAIL SENDER] TEXT: ${text}`);
    console.log('==================================================\n');
    return true;
  }
};

module.exports = { sendEmail };
