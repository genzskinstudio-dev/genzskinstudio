import nodemailer from 'nodemailer';

export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    let transporter;

    // Check if real SMTP configurations are provided in .env
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587'),
        secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
      
      const mailOptions = {
        from: `"${process.env.EMAIL_FROM_NAME || 'GenZ Skin Studio'}" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log(`[EMAIL SENT] Message ID: ${info.messageId} to ${to}`);
      return info;
    } else {
      // Fallback: Create ethereal test account for local testing
      console.log('No SMTP email credentials in .env. Creating Ethereal test account...');
      const testAccount = await nodemailer.createTestAccount();
      
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });

      const mailOptions = {
        from: '"GenZ Skin Studio" <newsletter@genzskinstudio.com>',
        to,
        subject,
        text,
        html,
      };

      const info = await transporter.sendMail(mailOptions);
      const testUrl = nodemailer.getTestMessageUrl(info);
      console.log(`[TEST EMAIL SENT] To: ${to}`);
      console.log(`[TEST EMAIL PREVIEW URL] ${testUrl}`);
      return { ...info, previewUrl: testUrl };
    }
  } catch (error) {
    console.error('Error sending email:', error);
    // Return mock sent status to prevent backend from crashing on local dev email errors
    return { error: error.message, mockSent: true };
  }
};
