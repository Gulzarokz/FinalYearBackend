import express from 'express';
import { authenticateDonor } from '../middleware/middleware.auth.js';
import { createDonation, deleteDonation, getAllDonations, updateDonationStatus } from '../controllers/controller.donation.js';

const router = express.Router();


router.post('/createDonation', authenticateDonor, createDonation);
router.get('/getAllDonation', authenticateDonor, getAllDonations);
router.put('/updateDonation/:id', authenticateDonor, updateDonationStatus);
router.delete('/deleteDonation/:id', authenticateDonor, deleteDonation);


export default router;