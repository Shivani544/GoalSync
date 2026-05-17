const nodemailer = require('nodemailer');
const Notification = require('../models/Notification');

// Transporter with fallback config
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
  port: process.env.SMTP_PORT || 2525,
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  }
});

const sendNotification = async (recipientId, senderId, title, message, type, recipientEmail = null) => {
  try {
    // 1. Create In-App Notification
    await Notification.create({
      recipientId,
      senderId,
      title,
      message,
      type
    });

    // 2. Try Email Notification
    if (recipientEmail && process.env.SMTP_USER) {
      const mailOptions = {
        from: '"GoalSync System" <noreply@goalsync.com>',
        to: recipientEmail,
        subject: `[GoalSync] ${title}`,
        text: message
      };
      await transporter.sendMail(mailOptions);
      console.log(`Email notification successfully sent to ${recipientEmail}`);
    } else {
      console.log(`Mock Email sent to recipientId ${recipientId}: "${title}" - ${message}`);
    }
  } catch (error) {
    console.error('Notification delivery failed:', error.message);
  }
};

module.exports = { sendNotification };
