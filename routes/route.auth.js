import express from 'express';
import { forgotPassword, resetPassword } from '../middleware/middlewar.passAuth.js';


const router = express.Router();
// ========== Public Auth Routes ==========

router.post('/forgot-password',forgotPassword );
router.post('/reset-password', resetPassword);





export default router;