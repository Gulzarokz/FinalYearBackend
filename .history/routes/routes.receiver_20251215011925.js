import express, { Router } from 'express';
import { authenticateReceiver } from '../middleware/middleware.auth.js';
import { completeRequest, createBloodRequest,   findDonors, 
    getReceiverProfile, getRequestHistory,  registerReceiver,
      updateReceiverProfile } from '../controllers/controller.receiver.js';


const router = express.Router();



// ========== Public Auth Routes ==========
router.post('/register', registerReceiver);

// / ========== Protected Routes (require authentication) ==========
router.get('/ReceiverProfile', authenticateReceiver, getReceiverProfile);
router.put('/updateProfile', authenticateReceiver, updateReceiverProfile);
router.post('/CreateBloodRequest', authenticateReceiver, createBloodRequest);
router.get('/getRequests', authenticateReceiver, getRequestHistory);
router.post('/CompleteRequests/:requestId/complete', authenticateReceiver, completeRequest);
router.get('/findDonors',  findDonors);
;




export default router;