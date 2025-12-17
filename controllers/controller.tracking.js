import Donor from '../models/models.donor.js';
import Receiver from '../models/models.receiver.js';
import BloodRequest from '../models/models.bloodreguest.js';



// Update user location (donor or receiver)
export const updateLocation = async (req, res) => {
    try {
        const { latitude, longitude } = req.body;
        const { userId, userType } = req;

        // Update location based on user type
        if (userType === 'donor') {
            await Donor.findByIdAndUpdate(userId, {
                location: { latitude, longitude }
            });
        } else if (userType === 'receiver') {
            await Receiver.findByIdAndUpdate(userId, {
                location: { latitude, longitude }
            });
        }

        // Broadcast location update via Socket.IO
        const io = req.app.get('io');
        io.emit('location-updated', { userId, latitude, longitude, userType });

        res.json({ message: 'Location updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating location', error: error.message });
    }
};

// Get location of donor for specific request
export const getDonorLocation = async (req, res) => {
    try {
        const { requestId } = req.params;

        // Find the request and get donor location
        const request = await BloodRequest.findOne({
            _id: requestId,
            receiver: req.userId,
            status: 'accepted'
        }).populate('donor', 'fullName phone location');

        if (!request || !request.donor) {
            return res.status(404).json({ message: 'Donor location not available' });
        }

        res.json({
            donor: {
                name: request.donor.fullName,
                phone: request.donor.phone,
                location: request.donor.location
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching location', error: error.message });
    }
};

// Get location of receiver for specific donation
export const getReceiverLocation = async (req, res) => {
    try {
        const { requestId } = req.params;

        // Find the request and get receiver location
        const request = await BloodRequest.findOne({
            _id: requestId,
            donor: req.userId,
            status: 'accepted'
        }).populate('receiver', 'fullName phone location hospital');

        if (!request || !request.receiver) {
            return res.status(404).json({ message: 'Receiver location not available' });
        }

        res.json({
            receiver: {
                name: request.receiver.fullNamename,
                phone: request.receiver.phone,
                location: request.receiver.location,
                hospital: request.hospital
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching location', error: error.message });
    }
};