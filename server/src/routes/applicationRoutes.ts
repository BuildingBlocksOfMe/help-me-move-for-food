import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createApplication,
  getApplications,
  updateApplicationStatus,
  cancelApplication,
} from '../controllers/applicationController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// バリデーションルール
const applicationValidation = [
  body('postId').isMongoId().withMessage('無効な投稿IDです'),
  body('message').trim().notEmpty().withMessage('メッセージを入力してください'),
];

const statusValidation = [
  body('status')
    .isIn(['pending', 'accepted', 'rejected', 'cancelled'])
    .withMessage('無効なステータスです'),
];

const idValidation = [
  param('id').isMongoId().withMessage('無効なIDです'),
];

// ルート
router.post('/', authMiddleware, applicationValidation, createApplication);
router.get('/', authMiddleware, getApplications);
router.put('/:id/status', authMiddleware, idValidation, statusValidation, updateApplicationStatus);
router.put('/:id/cancel', authMiddleware, idValidation, cancelApplication);

export default router;

