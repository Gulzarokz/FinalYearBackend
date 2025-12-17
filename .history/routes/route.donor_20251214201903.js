import express from 'express';
import { acceptBloodRequest, declineBloodRequest, getAllDonors, getBloodRequests, getDonorProfile,
       registerDonor,  toggleAvailability, updateDonorProfile } from '../controllers/controller.donor.js';
import { authenticateDonor } from '../middleware/middleware.auth.js';





const router = express.Router();

// ========== Public Auth Routes ==========
router.post('/register', registerDonor);

// ========== Protected Routes (require authentication) ==========

router.get('/getprofile', authenticateDonor, getDonorProfile)
router.put('/updateprofile', authenticateDonor, updateDonorProfile);
router.patch('/availability', authenticateDonor, toggleAvailability);
router.get('/getRequests', getBloodRequests);
router.patch('/acceptRequest/:requestId', authenticateDonor, acceptBloodRequest);
router.patch('/declineBloodRequest/:requestId', authenticateDonor, declineBloodRequest)
router.get('/getAllDonors', getAllDonors);




export default router;