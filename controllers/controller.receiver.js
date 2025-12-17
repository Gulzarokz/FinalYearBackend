import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import Receiver from '../models/models.receiver.js';
import Donor from '../models/models.donor.js';
import BloodRequest from '../models/models.bloodreguest.js';
import Donation from '../models/models.donation.js';
import Notification from '../models/models.notification.js';
import { sendOTP } from '../utils/utils.mail.js';
import mongoose from 'mongoose';
// Register new receiver
export const registerReceiver = async (req, res) => {
    try {
        const { fullName, email, password, age, bloodGroup, hospitalName, city, contactNumber, urgencyLevel, gender, units, dateNeeded, location } = req.body;

        // Check if receiver already exists
        const existingReceiver = await Receiver.findOne({ email });
        if (existingReceiver) {
            return res.status(400).json({ message: 'Email already registered as receiver' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new receiver
        const receiver = new Receiver({
            fullName,
            email,
            password: hashedPassword,
            age,
            bloodGroup,
            hospitalName,
            city,
            contactNumber,
            urgencyLevel,
            gender,
            units,
            dateNeeded,
            location

        });

        await receiver.save();

        console.log(`✅ New receiver registered: ${email}`);
        res.status(201).json({
            message: 'Receiver registered successfully',
            receiverId: receiver._id
        });
    } catch (error) {
        console.error('❌ Registration error:', error);
        res.status(500).json({ message: 'Registration failed', error: error.message });
    }
};



// Forgot password - send OTP
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const receiver = await Receiver.findOne({ email });
        if (!receiver) {
            return res.status(404).json({ message: 'Email not found' });
        }

        // Generate 6-digit OTP
        const otp = crypto.randomInt(100000, 999999).toString();

        // Save OTP with expiration
        receiver.resetPasswordToken = otp;
        receiver.resetPasswordExpires = Date.now() + 600000; // 10 minutes
        await receiver.save();

        // Send OTP via email
        await sendOTP(email, otp);

        console.log(`✅ OTP sent to receiver: ${email}`);
        res.json({ message: 'OTP sent to your email' });
    } catch (error) {
        console.error('❌ Forgot password error:', error);
        res.status(500).json({ message: 'Error sending OTP', error: error.message });
    }
};

// Reset password using OTP
export const resetPassword = async (req, res) => {
    try {
        let { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword)
            return res.status(400).json({ message: "All fields are required" });

        email = email.toLowerCase().trim();

        const receiver = await Receiver.findOne({
            email,
            resetPasswordToken: otp,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!receiver)
            return res.status(400).json({ message: "Invalid or expired OTP" });

        receiver.password = await bcrypt.hash(newPassword, 10);
        receiver.resetPasswordToken = undefined;
        receiver.resetPasswordExpires = undefined;

        await receiver.save();

        res.json({ message: "Password reset successful" });

    } catch (error) {
        console.error("❌ Receiver reset password error:", error);
        res.status(500).json({ message: "Password reset failed", error: error.message });
    }
};




// Get receiver profile
export const getReceiverProfile = async (req, res) => {
    try {
        const receiver = await Receiver.findById(req.userId)
            .select('-password -resetPasswordToken -resetPasswordExpires');

        if (!receiver) {
            return res.status(404).json({ message: 'Receiver not found' });
        }

        res.json(receiver);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching profile', error: error.message });
    }
};

// Update receiver profile
export const updateReceiverProfile = async (req, res) => {
    try {
        const updates = req.body;

        // Don't allow password/email changes
        delete updates.password;
        delete updates.email;

        const receiver = await Receiver.findByIdAndUpdate(
            req.userId,
            updates,
            { new: true }
        ).select('-password');

        if (!receiver) {
            return res.status(404).json({ message: 'Receiver not found' });
        }

        console.log(`✅ Profile updated for receiver: ${receiver.email, receiver.password}`);
        res.json({ message: 'Profile updated successfully', receiver });
    } catch (error) {
        res.status(500).json({ message: 'Update failed', error: error.message });
    }
};



// Receiver creates blood request for a specific donor
export const createBloodRequest = async (req, res) => {
    try {
        const { donorId, bloodGroup, units, urgency, hospital, notes } = req.body;

        if (!donorId || !bloodGroup || !units || !hospital) {
            return res.status(400).json({
                message: "Donor, blood group, units and hospital are required"
            });
        }

        const donor = await Donor.findById(donorId);
        if (!donor || !donor.availability) {
            return res.status(404).json({ message: "Donor not available" });
        }

        const request = new BloodRequest({
            receiver: req.userId,
            donor: donorId,
            bloodGroup,
            units,
            urgency: urgency || "medium",
            hospital,
            notes,
            status: "pending"
        });

        await request.save();

        // 🔔 Notification for donor
        const notification = await Notification.create({
            user: donorId,
            userType: "donor",
            title: "🩸 New Blood Request",
            message: `${units} units needed at ${hospital}`,
            type: "request",
            relatedRequest: request._id
        });

        // 🔴 Real-time socket
        const io = req.app.get("io");
        io.to(`user-${donorId}`).emit("notification", notification);

        res.status(201).json({
            message: "Blood request sent to donor successfully",
            request
        });

    } catch (error) {
        console.error("❌ Create request error:", error);
        res.status(500).json({ message: "Failed to create request" });
    }
};



// Get all request history for receiver


export const getRequestHistory = async (req, res) => {
    try {
        const receiverId = req.userId; // string from JWT
        console.log("Receiver ID from JWT:", receiverId);

        if (!receiverId) {
            return res.status(401).json({ message: "Unauthorized: receiver not logged in" });
        }

        // Mongoose auto-casts string to ObjectId, no need to convert manually
        const requests = await BloodRequest.find({ receiver: receiverId })
            .populate("donor", "fullName phone bloodGroup city")
            .sort({ requestDate: -1 });

        console.log("Requests found:", requests);

        if (!requests.length) {
            return res.status(200).json({ message: "No requests found", requests: [] });
        }

        res.status(200).json({ count: requests.length, requests });
    } catch (error) {
        console.error("Error fetching blood request history:", error);
        res.status(500).json({
            message: "Error fetching blood request history",
            error: error.message,
        });
    }
};




// Find donors by blood group and location (supports partial, case-insensitive matches)

export const findDonors = async (req, res) => {
    try {
        const { bloodGroup, city } = req.query;

        // Helper to escape special regex characters
        const escapeRegex = (text = '') => text.toString().trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        // Build query
        let query = { availability: true };

        if (bloodGroup) {
            const bgRegex = new RegExp(`^${escapeRegex(bloodGroup)}$`, 'i'); // exact match, case-insensitive
            query.bloodGroup = { $regex: bgRegex };
        }

        if (city) {
            const cityRegex = new RegExp(escapeRegex(city), 'i'); // partial match, case-insensitive
            query.city = { $regex: cityRegex };
        }

        // Fetch donors from DB
        const donors = await Donor.find(query)
            .select('-password -resetPasswordToken -resetPasswordExpires')
            .sort({ lastDonationDate: 1 }); // prioritize donors who haven't donated recently

        res.status(200).json({
            count: donors.length,
            donors
        });
    } catch (error) {
        console.error("Error finding donors:", error);
        res.status(500).json({ message: 'Error finding donors', error: error.message });
    }
};






// Complete a blood request

export const completeRequest = async (req, res) => {
    try {
        const { requestId } = req.params;

        const request = await BloodRequest.findOneAndUpdate(
            {
                _id: requestId,
                receiver: req.userId,
                status: { $in: ['accepted', 'pending'] }
            },
            {
                status: 'completed',
                completedDate: new Date()
            },
            { new: true }
        );

        if (!request) {
            return res.status(404).json({ message: 'Request not found or cannot be completed' });
        }

        // Update donation status
        await Donation.findOneAndUpdate(
            { request: request._id },
            { status: 'completed' }
        );

        console.log(`✅ Request completed: ${requestId}`);
        res.json({ message: 'Request marked as completed', request });
    } catch (error) {
        res.status(500).json({ message: 'Error completing request', error: error.message });
    }
};


// Get notifications for receiver
export const getReceiverNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            user: req.userId,
            userType: 'receiver'
        })
            .sort({ createdAt: -1 })
            .limit(50);

        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching notifications', error: error.message });
    }
};

