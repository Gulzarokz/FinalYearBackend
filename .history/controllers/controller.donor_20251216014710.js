import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import Donor from '../models/models.donor.js';
import Donation from '../models/models.donation.js';
import BloodRequest from '../models/models.bloodreguest.js';
import Notification from '../models/models.notification.js';
import Receiver from '../models/models.receiver.js';
import { sendOTP } from '../utils/utils.mail.js';

// Register new donor
export const registerDonor = async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      phone,
      age,
      address,
      city,
      bloodGroup,
      gender,
      lastDonationDate,
      location
    } = req.body;

    // Check if donor already exists
    const existingDonor = await Donor.findOne({ email });
    if (existingDonor) {
      return res.status(400).json({ message: 'Email already registered as donor' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new donor
    const donor = new Donor({
      fullName,
      email,
      password: hashedPassword,
      phone,
      age,
      address,
      city,
      bloodGroup,
      gender,
      lastDonationDate,

      // Fix applied here
      location: {
        latitude: location?.latitude,
        longitude: location?.longitude
      }
    });

    await donor.save();

    console.log(`✅ New donor registered: ${email}`);
    res.status(201).json({
      message: 'Donor registered successfully',
      donorId: donor._id
    });

  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};



// Get donor profile
export const getDonorProfile = async (req, res) => {
  try {
    const donor = await Donor.findById(req.userId)
      .select('-password -resetPasswordToken -resetPasswordExpires');

    if (!donor) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    res.json(donor);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
};

// Update donor profile
export const updateDonorProfile = async (req, res) => {
  try {
    const updates = req.body;

    // Don't allow password/email changes through this endpoint
    delete updates.password;
    delete updates.email;

    const donor = await Donor.findByIdAndUpdate(
      req.userId,
      updates,
      { new: true } // Return updated document
    ).select('-password');

    if (!donor) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    console.log(`✅ Profile updated for donor: ${donor.email}`);
    res.json({ message: 'Profile updated successfully', donor });
  } catch (error) {
    res.status(500).json({ message: 'Update failed', error: error.message });
  }
};


// Toggle donor availability status
export const toggleAvailability = async (req, res) => {
  try {
    const donor = await Donor.findById(req.userId);

    if (!donor) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    // Toggle availability
    donor.availability = !donor.availability;
    await donor.save();

    console.log(`✅ Availability toggled for donor: ${donor.email} -> ${donor.availability}`);
    res.json({
      message: 'Availability updated',
      availability: donor.availability
    });
  } catch (error) {
    res.status(500).json({ message: 'Update failed', error: error.message });
  }
};

// 🔹 Get all incoming blood requests
export const getBloodRequests = async (req, res) => {
  try {
    const requests = await BloodRequest.find({ status: "pending" })
      .populate("receiver", "fullName email"); // receiver must exist

    res.status(200).json(requests);
  } catch (error) {
    console.error("Get Blood Requests Error:", error);
    res.status(500).json({ message: "Failed to fetch requests" });
  }
};



//Donor accepts blood request
// export const acceptBloodRequest = async (req, res) => {
//   try {
//     const { requestId } = req.params;

//     const request = await BloodRequest.findById(requestId);

//     if (!request) {
//       return res.status(404).json({ message: "Request not found" });
//     }

//     if (request.donor.toString() !== req.userId) {
//       return res.status(403).json({ message: "Not authorized" });
//     }

//     if (request.status !== "pending") {
//       return res.status(400).json({ message: "Request already processed" });
//     }

//     request.status = "accepted";
//     request.acceptedAt = new Date();
//     await request.save();

//     // 🔴 SOCKET EVENT
//     const io = req.app.get("io");

//     io.to(`user-${request.receiver}`).emit("request-accepted", {
//       requestId: request._id,
//       donorId: request.donor,
//     });

//     res.status(200).json({
//       message: "Request accepted successfully",
//       request
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Failed to accept request" });
//   }
// };



export const acceptBloodRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await BloodRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.donor.toString() !== req.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (request.status !== "pending") {
      return res.status(400).json({ message: "Already processed" });
    }

    request.status = "accepted";
    request.acceptedAt = new Date();
    await request.save();

    // // 🔴 SOCKET NOTIFY RECEIVER
    // const io = req.app.get("io");
    // io.to(`user-${request.receiver}`).emit("request-accepted", {
    //   requestId: request._id,
    //   donorId: request.donor
    // });

    // res.status(200).json({
    //   message: "Request accepted successfully",
    //   request
    // });
    const notification = await Notification.create({
      user: request.receiver._id,
      userType: "receiver",
      title: "✅ Blood Request Accepted",
      message: `Donor ${request.donor.name} has accepted your blood request`,
      type: "request_accepted",
      relatedRequest: request._id
    });

    // 🔴 SOCKET NOTIFY RECEIVER
    const io = req.app.get("io");
    io.to(`user-${request.receiver._id}`).emit("notification", notification);

    res.status(200).json({
      message: "Request accepted successfully",
      request
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


export const declineBloodRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const request = await BloodRequest.findByIdAndUpdate(
      requestId,
      { status: "declined" },
      { new: true }
    );
    res.json({ message: "Request declined", request });
  } catch (error) {
    res.status(500).json({ message: "Failed to decline request" });
  }
};
// 🔹 Fetch all donors
export const getAllDonors = async (req, res) => {
  try {
    const donors = await Donor.find({}, "_id fullName bloodGroup city"); // only necessary fields
    res.json(donors);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch donors" });
  }
};







