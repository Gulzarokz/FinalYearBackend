import Donation from '../models/models.donation.js';

export const createDonation = async (req, res) => {
    try {
        const donation = await Donation.create(req.body);
        res.status(201).json(donation);
    } catch (error) {
        res.status(500).json({ message: 'Error creating donation', error: error.message });
    }
};

// Get all donations
export const getAllDonations = async (req, res) => {
    try {
        const donations = await Donation.find()
            .populate('donor')
            .populate('receiver')
            .populate('request');
        res.json(donations);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching donations', error: error.message });
    }
};



// Update donation status
export const updateDonationStatus = async (req, res) => {
    try {
        const { status, bloodGroup, units, hospital } = req.body;
        const donation = await Donation.findByIdAndUpdate(
            req.params.id,
            req.bloodGroup,
            req.units,
            req.hospital,
            { status, bloodGroup, units, hospital },
            { new: true }
        );
        if (!donation) return res.status(404).json({ message: 'Donation not found' });
        res.json(donation);
    } catch (error) {
        res.status(500).json({ message: 'Error updating donation', error: error.message });
    }
};

// Delete donation
export const deleteDonation = async (req, res) => {
    try {
        const donation = await Donation.findByIdAndDelete(req.params.id);
        if (!donation) return res.status(404).json({ message: 'Donation not found' });
        res.json({ message: 'Donation deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting donation', error: error.message });
    }
};

// Get donation history for donor
export const getDonationHistory = async (req, res) => {
    try {
        const donations = await Donation.find({ donor: req.userId })
            .populate('receiver', 'name phone city')
            .populate('request')
            .sort({ donationDate: -1 }); // Most recent first

        res.json(donations);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching history', error: error.message });
    }
};