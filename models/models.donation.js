import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema({
    // Who donated
    donor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Donor',
        required: true
    },
    // Who received
    receiver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Receiver',
        required: true
    },
    // Related blood request
    request: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BloodRequest',
        required: true
    },
    bloodGroup: {
        type: String,
        required: true
    },
    units: {
        type: Number,
        required: true
    },
    donationDate: {
        type: Date,
        default: Date.now
    },
    hospital: {
        type: String,
        required: true
    },
    // Donation status
    status: {
        type: String,
        enum: ['scheduled', 'completed', 'cancelled'],
        default: 'scheduled'
    }
}, {
    timestamps: true
});

// Indexes for history queries
donationSchema.index({ donor: 1, donationDate: -1 });
donationSchema.index({ receiver: 1, donationDate: -1 });

export default mongoose.model('Donation', donationSchema);