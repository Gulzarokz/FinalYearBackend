import mongoose from "mongoose";

const locationSchema = new mongoose.Schema({
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true }
}, { _id: false });

const donorSchema = new mongoose.Schema({
    fullName: { 
        type: String,
         required: true, 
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
    phone: { 
        type: String, 
        required: true },
    age: { 
        type: String,
         required: true },
    address: { 
        type: String,
         required: true
         },
    city: { 
        type: String, 
        required: true 
    },
    bloodGroup: {
        type: String,
        required: true,
        enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
    },
    gender: {
         type: String,
          required: true 
        },
    lastDonationDate: Date,
    availability: { 
        type: Boolean,
         default: true },
    resetPasswordToken: String,
    resetPasswordExpires: Date,

    // FIXED here
    location: locationSchema
}, { timestamps: true });

donorSchema.index({ email: 1 });
donorSchema.index({ bloodGroup: 1, availability: 1 });

export default mongoose.model('Donor', donorSchema);
