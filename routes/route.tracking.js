import express from 'express';
import { authenticateDonor, } from '../middleware/middleware.auth.js';
import { getDonorLocation, updateLocation } from '../controllers/controller.tracking.js';


const router = express.Router();

// Update location - works for both donor and receiver
router.post('/update-location', authenticateDonor, updateLocation);
// router.post('/update-location', authenticateReceiver, updateLocation);

// Get tracking locations

router.get('/donor-location/:donorId', authenticateDonor, getDonorLocation);
// router.get('/receiver-location/:receiverId', authenticateReceiver, getReceiverLocation);


export default router;