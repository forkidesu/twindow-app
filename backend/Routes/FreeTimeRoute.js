import express from 'express';
import { addFreeTime, deleteFreeTime, getFreeTime } from '../Controllers/FreeTimeController.js';
import { verifyToken } from '../Middlewares/AuthMiddleware.js';

const router = express.Router();

// ========================== Free Time Routes ==========================
router.get('/', verifyToken, getFreeTime);
router.post('/', verifyToken, addFreeTime);
router.delete('/:id', verifyToken, deleteFreeTime);

export default router;
