import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getConversations,
  getMessages,
  createMessage,
  markAsRead,
} from '../controllers/messageController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// バリデーションルール
const messageValidation = [
  body('receiverId').isMongoId().withMessage('無効な受信者IDです'),
  body('content').trim().notEmpty().withMessage('メッセージ内容を入力してください'),
];

const conversationIdValidation = [
  param('conversationId').notEmpty().withMessage('会話IDが必要です'),
];

// ルート
router.get('/conversations', authMiddleware, getConversations);
router.get('/conversations/:conversationId', authMiddleware, conversationIdValidation, getMessages);
router.post('/', authMiddleware, messageValidation, createMessage);
router.put('/conversations/:conversationId/read', authMiddleware, conversationIdValidation, markAsRead);

export default router;

