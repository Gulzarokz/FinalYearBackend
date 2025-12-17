import mongoose from "mongoose";

const receiverSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true
    },
    bloodGroup: {
        type: String,
        required: true
    },
    hospitalName: {
        type: String,
        required: true
    },
    city: {
        type: String,
        required: true
    },
    contactNumber: {
        type: String,
        required: true
    },
    urgencyLevel: {
        type: String,
        required: true
    },
    gender:
    {
        type: String,
        required: true
    },

    units: {
        type: Number,
        required: true
    },

    dateNeeded: {
        type: String,
        required: true
    },
    // Password reset tokens
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    // Geolocation for tracking
    location: {
        latitude: Number,
        longitude: Number
    }
}, {
    timestamps: true
});

// Index for faster queries
receiverSchema.index({ email: 1 });

export default mongoose.model('Receiver', receiverSchema);