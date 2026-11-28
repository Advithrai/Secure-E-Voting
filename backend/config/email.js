const nodemailer = require('nodemailer');

let cachedTransporter = null;
let usingEthereal = false;

async function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const hasRealCreds = !!process.env.EMAIL_USER && !!process.env.EMAIL_PASS;
  if (hasRealCreds) {
    cachedTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    usingEthereal = false;
    return cachedTransporter;
  }

  // Development: auto-create Ethereal test account
  const testAccount = await nodemailer.createTestAccount();
  cachedTransporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
  usingEthereal = true;
  console.log('[EMAIL SERVICE] Using Ethereal test SMTP. Emails will not be delivered, but a preview URL will be printed.');
  return cachedTransporter;
}

const sendOTP = async (to, otp) => {
  console.log(`[EMAIL SERVICE] Attempting to send OTP to: ${to}`);
  console.log(`[EMAIL SERVICE] EMAIL_USER configured: ${!!process.env.EMAIL_USER}`);
  console.log(`[EMAIL SERVICE] EMAIL_PASS configured: ${!!process.env.EMAIL_PASS}`);

  const transporter = await getTransporter();

  const mailOptions = {
    from: process.env.EMAIL_USER || 'no-reply@evoting.local',
    to,
    subject: 'Your OTP for E-Voting Verification',
    text: `Your OTP is: ${otp}. It expires in 5 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4F46E5;">E-Voting System</h2>
        <p>Your OTP for verification is:</p>
        <div style="background-color: #F3F4F6; padding: 20px; text-align: center; margin: 20px 0;">
          <span style="font-size: 32px; font-weight: bold; color: #4F46E5; letter-spacing: 5px;">${otp}</span>
        </div>
        <p><strong>This OTP expires in 5 minutes.</strong></p>
        <p>If you didn't request this OTP, please ignore this email.</p>
      </div>
    `
  };

  try {
    console.log(`[EMAIL SERVICE] Sending email to ${to}...`);
    const result = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL SERVICE] Email sent successfully! Message ID: ${result.messageId}`);
    if (usingEthereal) {
      const previewUrl = nodemailer.getTestMessageUrl(result);
      console.log(`[EMAIL SERVICE] Preview URL: ${previewUrl}`);
    }
  } catch (error) {
    console.error('[EMAIL SERVICE] Email sending failed:', error.message);
    console.error('[EMAIL SERVICE] Full error:', error);
    // Don't throw error, just log it for development
    console.log(`[FALLBACK] OTP for ${to}: ${otp}`);
  }
};

module.exports = { sendOTP };