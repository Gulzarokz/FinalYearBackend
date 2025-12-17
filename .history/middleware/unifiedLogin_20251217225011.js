import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
// Load environment variables
dotenv.config({ debug: false });
import { sendOTP } from "../utils/utils.mail.js";
import Donor from "../models/models.donor.js";
import Receiver from "../models/models.receiver.js";



// export const unifiedLogin = async (req, res) => {
//     try {
//         const { email, password } = req.body;

//         // ✅ 1. VALIDATION (prevents bcrypt crash)
//         if (!email || !password) {
//             return res.status(400).json({
//                 message: "Email and password are required"
//             });
//         }
//         let user = await donor.findOne({ email: email.toLowerCase().trim() });
//         let role = "donor";

//         if (!user) {
//             user = await Receiver.findOne({ email: email.toLowerCase().trim() });
//             role = "Receiver";
//         }

//         // If user still not found
//         if (!user) {
//             return res.status(404).json({ message: "User not found" });
//         }

//         // Compare password
//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) {
//             return res.status(401).json({ message: "Invalid credentials" });
//         }

//         // Generate JWT
//         // const token = jwt.sign(
//         //     { userId: user._id, role },
//         //     process.env.JWT_SECRET,
//         //     { expiresIn: "7d" }
//         // );
//         const token = jwt.sign(
//             {
//                 userId: donor._id,
//                 role: "donor"
//             },
//             process.env.JWT_SECRET,
//             { expiresIn: "7d" }
//         );

//         // Set cookie
//         res.cookie("authToken", token, {
//             httpOnly: true,
//             secure: true,
//             sameSite: "strict",
//             maxAge: 7 * 24 * 60 * 60 * 1000
//         });

//         // Send response
//         res.status(200).json({
//             message: "Login successful",
//             role,
//             token,
//             user: {
//                 id: user._id,
//                 fullName: user.fullName,
//                 email: user.email,
//                 bloodGroup: user.bloodGroup,
//                 availability: user.availability
//             }
//         });


//     } catch (error) {
//         console.error("❌ Login error:", error);
//         res.status(500).json({
//             message: "Login failed",
//             error: error.message
//         });
//     }
// };

export const unifiedLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        let user = await Donor.findOne({ email: email.toLowerCase().trim() });
        let role = "Donor";

        if (!user) {
            user = await Receiver.findOne({ email: email.toLowerCase().trim() });
            role = "Receiver";
        }

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // ✅ CORRECT JWT
        const token = jwt.sign(
            {
                userId: user._id,   // ✅ FIXED
                role: role          // ✅ FIXED (case matches middleware)
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("authToken", token, {
            httpOnly: true,
            secure: false, // ⚠️ set true only in HTTPS
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            message: "Login successful",
            role,
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                bloodGroup: user.bloodGroup,
                availability: user.availability
            }
        });

    } catch (error) {
        console.error("❌ Login error:", error);
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
};
