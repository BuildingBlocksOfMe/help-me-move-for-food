import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import Review from '../models/Review';
import Post from '../models/Post';
import Application from '../models/Application';
import { AuthRequest } from '../middleware/auth';

export const createReview = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { revieweeId, postId, rating, comment } = req.body;
    const reviewerId = req.userId!;

    if (reviewerId === revieweeId) {
      res.status(400).json({ message: '自分自身をレビューできません' });
      return;
    }

    // 投稿の存在確認
    const post = await Post.findById(postId);
    if (!post) {
      res.status(404).json({ message: '投稿が見つかりません' });
      return;
    }

    // 投稿が完了状態か確認
    if (post.status !== 'completed') {
      res.status(400).json({ message: '完了した投稿のみレビューできます' });
      return;
    }

    // マッチングが成立しているか確認
    const application = await Application.findOne({
      postId,
      status: 'accepted',
      $or: [{ userId: reviewerId }, { userId: revieweeId }],
    });

    if (!application) {
      res.status(403).json({ message: 'マッチングが成立していません' });
      return;
    }

    // 既にレビュー済みかチェック
    const existingReview = await Review.findOne({
      postId,
      reviewerId,
    });

    if (existingReview) {
      res.status(400).json({ message: '既にレビュー済みです' });
      return;
    }

    const review = new Review({
      reviewerId,
      revieweeId,
      postId,
      rating,
      comment,
    });

    await review.save();
    await review.populate('reviewerId', 'name email profileImage');
    await review.populate('revieweeId', 'name email profileImage');
    await review.populate('postId', 'title');

    res.status(201).json(review);
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const getReviews = async (req: Request, res: Response): Promise<void> => {
  try {
    const { revieweeId, postId, reviewerId } = req.query;
    const query: any = {};

    if (revieweeId) {
      query.revieweeId = revieweeId;
    }
    if (postId) {
      query.postId = postId;
    }
    if (reviewerId) {
      query.reviewerId = reviewerId;
    }

    const reviews = await Review.find(query)
      .populate('reviewerId', 'name email profileImage')
      .populate('revieweeId', 'name email profileImage')
      .populate('postId', 'title location')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const getReview = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const review = await Review.findById(id)
      .populate('reviewerId', 'name email profileImage')
      .populate('revieweeId', 'name email profileImage')
      .populate('postId', 'title location');

    if (!review) {
      res.status(404).json({ message: 'レビューが見つかりません' });
      return;
    }

    res.json(review);
  } catch (error) {
    console.error('Get review error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const updateReview = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { id } = req.params;
    const reviewerId = req.userId!;
    const { rating, comment } = req.body;

    const review = await Review.findById(id);
    if (!review) {
      res.status(404).json({ message: 'レビューが見つかりません' });
      return;
    }

    if (review.reviewerId.toString() !== reviewerId) {
      res.status(403).json({ message: 'このレビューを編集する権限がありません' });
      return;
    }

    if (rating !== undefined) review.rating = rating;
    if (comment) review.comment = comment;

    await review.save();
    await review.populate('reviewerId', 'name email profileImage');
    await review.populate('revieweeId', 'name email profileImage');
    await review.populate('postId', 'title');

    res.json(review);
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const deleteReview = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const reviewerId = req.userId!;

    const review = await Review.findById(id);
    if (!review) {
      res.status(404).json({ message: 'レビューが見つかりません' });
      return;
    }

    if (review.reviewerId.toString() !== reviewerId) {
      res.status(403).json({ message: 'このレビューを削除する権限がありません' });
      return;
    }

    await Review.findByIdAndDelete(id);
    res.json({ message: 'レビューが削除されました' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const getUserAverageRating = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { userId } = req.params;

    const reviews = await Review.find({ revieweeId: userId });
    const averageRating =
      reviews.length > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
        : 0;

    res.json({
      userId,
      averageRating: Math.round(averageRating * 10) / 10,
      totalReviews: reviews.length,
    });
  } catch (error) {
    console.error('Get user average rating error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

