import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createPost,
  getPosts,
  getPost,
  updatePost,
  deletePost,
} from '../controllers/postController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// バリデーションルール
const postValidation = [
  body('title').trim().notEmpty().withMessage('タイトルを入力してください'),
  body('description').trim().notEmpty().withMessage('説明を入力してください'),
  body('location').trim().notEmpty().withMessage('場所を入力してください'),
  body('date').isISO8601().withMessage('有効な日付を入力してください'),
  body('time').trim().notEmpty().withMessage('時間を入力してください'),
];

const updatePostValidation = [
  body('title').optional().trim().notEmpty().withMessage('タイトルを入力してください'),
  body('description').optional().trim().notEmpty().withMessage('説明を入力してください'),
  body('location').optional().trim().notEmpty().withMessage('場所を入力してください'),
  body('date').optional().isISO8601().withMessage('有効な日付を入力してください'),
  body('time').optional().trim().notEmpty().withMessage('時間を入力してください'),
  body('status').optional().isIn(['open', 'matched', 'completed', 'cancelled']).withMessage('無効なステータスです'),
];

const idValidation = [
  param('id').isMongoId().withMessage('無効なIDです'),
];

// ルート
router.post('/', authMiddleware, postValidation, createPost);
router.get('/', getPosts);
router.get('/:id', idValidation, getPost);
router.put('/:id', authMiddleware, idValidation, updatePostValidation, updatePost);
router.delete('/:id', authMiddleware, idValidation, deletePost);

export default router;

