import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
// Load environment variables
dotenv.config({ debug: false });
import Donor from '../models/models.donor.js';
import Receiver from '../models/models.receiver.js';
import { sendOTP } from '../utils/utils.mail.js';


// forgotPassword and resetPassword 

const findUserByEmail = async (email) => {
    let donor = await Donor.findOne({ email });
    if (donor) return { user: donor, type: "donor" };

    let receiver = await Receiver.findOne({ email });
    if (receiver) return { user: receiver, type: "receiver" };

    return null;
};


// =============================
// 1️⃣ Forgot Password (Send OTP)
// =============================
export const forgotPassword = async (req, res) => {
    try {
        let { email } = req.body;

        if (!email) return res.status(400).json({ message: "Email is required" });

        email = email.toLowerCase().trim();

        // Check donor OR receiver
        const result = await findUserByEmail(email);
        if (!result) return res.status(404).json({ message: "Email not found" });

        const { user, type } = result;

        // Generate OTP
        const otp = crypto.randomInt(100000, 999999).toString();

        // Save OTP
        user.resetPasswordToken = otp;
        user.resetPasswordExpires = Date.now() + 600000; // 10 minutes
        await user.save();

        console.log(`✅ OTP saved for ${type}:`, otp);

        // Send OTP email
        await sendOTP(email, otp);

        res.json({ message: "OTP sent to your email" });
    } catch (error) {
        console.error("❌ Forgot Password Error:", error);
        res.status(500).json({ message: "Error sending OTP", error: error.message });
    }
};




// =============================
// 2️⃣ Reset Password With OTP
// =============================
export const resetPassword = async (req, res) => {
    try {
        let { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({ message: "All fields are required" });
        }

        email = email.toLowerCase().trim();

        // Find donor or receiver with valid OTP
        const donor = await Donor.findOne({
            email,
            resetPasswordToken: otp,
            resetPasswordExpires: { $gt: Date.now() }
        });

        const receiver = await Receiver.findOne({
            email,
            resetPasswordToken: otp,
            resetPasswordExpires: { $gt: Date.now() }
        });

        const user = donor || receiver;

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        // Update password
        user.password = await bcrypt.hash(newPassword, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.json({ message: "Password reset successful" });

    } catch (error) {
        console.error("❌ Reset Password Error:", error);
        res.status(500).json({ message: "Password reset failed", error: error.message });
    }
};