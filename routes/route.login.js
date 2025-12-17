import express from 'express';
import { unifiedLogin } from '../middleware/unifiedLogin';


const router = express.Router();


// ========== Public Auth Routes ==========
router.post('/loginUser', unifiedLogin)



export default router;