const { sendSMS, sendWhatsApp } = require('./sms.service');
const { sendEmail } = require('./email.service');
const formatLKR = require('../utils/formatLKR');

/**
 * Notify patient of booking confirmation
 * @param {object} booking Booking document
 * @param {object} user User document
 */
const sendBookingConfirmation = async (booking, user) => {
  const phoneMsg = `Hi ${user.name}, your lab booking Ref: ${booking._id.toString().substring(18)} for LKR ${booking.totalAmount} is confirmed for ${new Date(booking.appointmentDate).toDateString()} at ${booking.timeSlot}. Thank you for using LabFlow!`;
  
  const emailHtml = `
    <h2>Booking Confirmation</h2>
    <p>Hi ${user.name},</p>
    <p>Your booking <strong>Ref: ${booking._id}</strong> has been successfully confirmed.</p>
    <ul>
      <li><strong>Date:</strong> ${new Date(booking.appointmentDate).toDateString()}</li>
      <li><strong>Time Slot:</strong> ${booking.timeSlot}</li>
      <li><strong>Total Amount:</strong> ${formatLKR(booking.totalAmount)}</li>
      <li><strong>Collection Type:</strong> ${booking.collectionType === 'home' ? 'Home Collection' : 'Walk-In'}</li>
    </ul>
    <p>You can check status or track progress in your dashboard.</p>
  `;

  await Promise.all([
    user.phone ? sendSMS(user.phone, phoneMsg) : Promise.resolve(),
    user.phone ? sendWhatsApp(user.phone, phoneMsg) : Promise.resolve(),
    user.email ? sendEmail({ to: user.email, subject: 'Booking Confirmed - LabFlow', text: phoneMsg, html: emailHtml }) : Promise.resolve()
  ]);
};

/**
 * Notify patient that collection agent is assigned
 * @param {object} booking Booking document
 * @param {object} agent Agent document
 * @param {object} user User document
 */
const sendAgentDispatchedAlert = async (booking, agent, user) => {
  const msg = `Hi ${user.name}, collection agent ${agent.name} (${agent.phone}) has been dispatched for your home sample collection. Track live: http://localhost:5173/track/${booking._id}`;
  
  const emailHtml = `
    <h2>Sample Collection Agent Dispatched</h2>
    <p>Hi ${user.name},</p>
    <p>Our agent <strong>${agent.name}</strong> is on the way to collect your samples.</p>
    <p><strong>Agent Phone:</strong> ${agent.phone}</p>
    <p>You can track the agent live on Google Maps using this link: <a href="http://localhost:5173/track/${booking._id}">Live Tracking Link</a></p>
  `;

  await Promise.all([
    user.phone ? sendSMS(user.phone, msg) : Promise.resolve(),
    user.phone ? sendWhatsApp(user.phone, msg) : Promise.resolve(),
    user.email ? sendEmail({ to: user.email, subject: 'Sample Collection Dispatched - LabFlow', text: msg, html: emailHtml }) : Promise.resolve()
  ]);
};

/**
 * Notify patient that their report is ready
 * @param {object} booking Booking document
 * @param {object} user User document
 */
const sendResultReadyAlert = async (booking, user) => {
  const msg = `Hi ${user.name}, your lab test reports are ready! Log in to your dashboard to download the PDF: http://localhost:5173/dashboard`;
  
  const emailHtml = `
    <h2>Lab Test Results Ready</h2>
    <p>Hi ${user.name},</p>
    <p>Your lab test results for booking <strong>Ref: ${booking._id}</strong> are ready.</p>
    <p>You can view and download the PDF report from your Patient Dashboard.</p>
    <a href="http://localhost:5173/dashboard" style="background-color: #007bff; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px;">Go to Dashboard</a>
  `;

  await Promise.all([
    user.phone ? sendSMS(user.phone, msg) : Promise.resolve(),
    user.phone ? sendWhatsApp(user.phone, msg) : Promise.resolve(),
    user.email ? sendEmail({ to: user.email, subject: 'Lab Test Reports Ready - LabFlow', text: msg, html: emailHtml }) : Promise.resolve()
  ]);
};

module.exports = {
  sendBookingConfirmation,
  sendAgentDispatchedAlert,
  sendResultReadyAlert
};
