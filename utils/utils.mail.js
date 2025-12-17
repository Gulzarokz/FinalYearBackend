import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// ✅ ✅ CORRECT GMAIL TRANSPORT (NO PORT / NO SECURE)
export const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
    tls: {
        rejectUnauthorized: false, // ✅ Prevents TLS certificate issues
    },
});

// ✅ ✅ VERIFY TRANSPORTER ON SERVER START
transporter.verify((error, success) => {
    if (error) {
        console.error("❌ Email Transporter Error:", error);
    } else {
        console.log("✅ Email server is ready to send messages");
    }
});

// ✅ SEND OTP
export const sendOTP = async (email, otp) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Password Reset OTP - Blood Bank System",
        html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #e74c3c;">Password Reset Request</h2>
        <p>Your OTP is:</p>
        <h1 style="letter-spacing: 5px;">${otp}</h1>
        <p><strong>This OTP expires in 10 minutes.</strong></p>
      </div>
    `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ OTP sent to ${email}`);
    } catch (error) {
        console.error("❌ REAL Email Error:", error); // ✅ SHOW REAL ERROR
        throw error; // ✅ DO NOT HIDE IT
    }
};

// ✅ SEND NOTIFICATION
export const sendNotificationEmail = async (email, subject, message) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject,
        html: message,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ Notification sent to ${email}`);
    } catch (error) {
        console.error("❌ Email send error:", error);
    }
};
