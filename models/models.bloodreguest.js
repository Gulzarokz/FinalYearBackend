import mongoose from 'mongoose';

const bloodRequestSchema = new mongoose.Schema({
    // Who is requesting blood
    receiver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Receiver',
        required: true
    },
    // Who accepted the request (assigned when accepted)
    donor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Donor', 
        default: null
    },
    // Blood type needed
    bloodGroup: {
        type: String,
        required: true,
        enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
    },
    // Number of blood units needed
    units: {
        type: Number,
        required: true,
        min: 1
    },
    // Priority level of request
    urgency: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'medium'
    },
    // Hospital/location where blood is needed
    hospital: {
        type: String,
        required: true
    },
    // Request status lifecycle
    status: {
        type: String,
        enum: ['pending', 'accepted', 'completed', 'cancelled'],
        default: 'pending'
    },
    // Timestamps
    requestDate: {
        type: Date,
        default: Date.now
    },
    completedDate: Date,
    // Additional information
    notes: String
}, {
    timestamps: true
});

// Indexes for faster queries
bloodRequestSchema.index({ receiver: 1, status: 1 });
bloodRequestSchema.index({ bloodGroup: 1, status: 1 });
bloodRequestSchema.index({ donor: 1 });

export default mongoose.model('BloodRequest', bloodRequestSchema);