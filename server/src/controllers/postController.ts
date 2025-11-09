import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import Post from '../models/Post';
import { AuthRequest } from '../middleware/auth';

export const createPost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { title, description, location, date, time } = req.body;
    const userId = req.userId!;

    const post = new Post({
      userId,
      title,
      description,
      location,
      date: new Date(date),
      time,
    });

    await post.save();
    await post.populate('userId', 'name email profileImage');

    res.status(201).json(post);
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const getPosts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, userId, search, page = 1, limit = 10 } = req.query;
    const query: any = {};

    if (status) {
      query.status = status;
    }
    if (userId) {
      query.userId = userId;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const posts = await Post.find(query)
      .populate('userId', 'name email profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Post.countDocuments(query);

    res.json({
      posts,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const getPost = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id).populate('userId', 'name email profileImage');

    if (!post) {
      res.status(404).json({ message: '投稿が見つかりません' });
      return;
    }

    res.json(post);
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const updatePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { id } = req.params;
    const userId = req.userId!;
    const { title, description, location, date, time, status } = req.body;

    const post = await Post.findById(id);
    if (!post) {
      res.status(404).json({ message: '投稿が見つかりません' });
      return;
    }

    if (post.userId.toString() !== userId) {
      res.status(403).json({ message: 'この投稿を編集する権限がありません' });
      return;
    }

    if (title) post.title = title;
    if (description) post.description = description;
    if (location) post.location = location;
    if (date) post.date = new Date(date);
    if (time) post.time = time;
    if (status) post.status = status;

    await post.save();
    await post.populate('userId', 'name email profileImage');

    res.json(post);
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const deletePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    const post = await Post.findById(id);
    if (!post) {
      res.status(404).json({ message: '投稿が見つかりません' });
      return;
    }

    if (post.userId.toString() !== userId) {
      res.status(403).json({ message: 'この投稿を削除する権限がありません' });
      return;
    }

    await Post.findByIdAndDelete(id);
    res.json({ message: '投稿が削除されました' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

