import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
    user: { // Who receives the notification
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    userType: {
        type: String,
        enum: ['donor', 'receiver'],
        required: true
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['request', 'donation', 'general'],
        required: true
    },
    read: {
        type: Boolean,
        default: false
    },
    relatedRequest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BloodRequest'
    }
}, {
    timestamps: true
});

// Index for faster queries
notificationSchema.index({ user: 1, userType: 1, createdAt: -1 });

export default mongoose.model('Notification', notificationSchema);
