import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createReview,
  getReviews,
  getReview,
  updateReview,
  deleteReview,
  getUserAverageRating,
} from '../controllers/reviewController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// バリデーションルール
const reviewValidation = [
  body('revieweeId').isMongoId().withMessage('無効なレビュー対象者IDです'),
  body('postId').isMongoId().withMessage('無効な投稿IDです'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('評価は1から5の整数である必要があります'),
  body('comment').trim().notEmpty().withMessage('コメントを入力してください'),
];

const updateReviewValidation = [
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('評価は1から5の整数である必要があります'),
  body('comment').optional().trim().notEmpty().withMessage('コメントを入力してください'),
];

const idValidation = [
  param('id').isMongoId().withMessage('無効なIDです'),
];

const userIdValidation = [
  param('userId').isMongoId().withMessage('無効なユーザーIDです'),
];

// ルート
router.post('/', authMiddleware, reviewValidation, createReview);
router.get('/', getReviews);
router.get('/:id', idValidation, getReview);
router.put('/:id', authMiddleware, idValidation, updateReviewValidation, updateReview);
router.delete('/:id', authMiddleware, idValidation, deleteReview);
router.get('/user/:userId/average', userIdValidation, getUserAverageRating);

export default router;

