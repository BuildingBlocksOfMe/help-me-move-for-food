import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import Application from '../models/Application';
import Post from '../models/Post';
import { AuthRequest } from '../middleware/auth';
import { sendNotification } from '../utils/notifications';

export const createApplication = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { postId, message } = req.body;
    const userId = req.userId!;

    // 投稿の存在確認
    const post = await Post.findById(postId);
    if (!post) {
      res.status(404).json({ message: '投稿が見つかりません' });
      return;
    }

    // 自分の投稿には応募できない
    if (post.userId.toString() === userId) {
      res.status(400).json({ message: '自分の投稿には応募できません' });
      return;
    }

    // 既に応募済みかチェック
    const existingApplication = await Application.findOne({ postId, userId });
    if (existingApplication) {
      res.status(400).json({ message: '既に応募済みです' });
      return;
    }

    // 投稿がopen状態かチェック
    if (post.status !== 'open') {
      res.status(400).json({ message: 'この投稿は応募を受け付けていません' });
      return;
    }

    const application = new Application({
      postId,
      userId,
      message,
    });

    await application.save();
    await application.populate('userId', 'name email profileImage');
    await application.populate('postId');

    // 通知を送信
    await sendNotification(
      post.userId.toString(),
      'application',
      '新しい応募',
      `${(application.userId as any).name}さんが応募しました`,
      application._id.toString(),
      'Application'
    );

    res.status(201).json(application);
  } catch (error) {
    console.error('Create application error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const getApplications = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { postId, userId, status } = req.query;
    const query: any = {};

    if (postId) {
      query.postId = postId;
    }
    if (userId) {
      query.userId = userId;
    }
    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('userId', 'name email profileImage')
      .populate('postId', 'title location date time status')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const updateApplicationStatus = async (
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
    const { status } = req.body;
    const userId = req.userId!;

    const application = await Application.findById(id).populate('postId');
    if (!application) {
      res.status(404).json({ message: '応募が見つかりません' });
      return;
    }

    const post = application.postId as any;

    // 投稿の所有者のみ承認/拒否できる
    if (post.userId.toString() !== userId) {
      res.status(403).json({ message: 'この応募を処理する権限がありません' });
      return;
    }

    // ステータス更新
    application.status = status;
    await application.save();

    // 承認された場合、投稿のステータスをmatchedに更新
    if (status === 'accepted') {
      post.status = 'matched';
      await post.save();

      // 他の応募を拒否
      await Application.updateMany(
        { postId: post._id, _id: { $ne: application._id } },
        { status: 'rejected' }
      );

      // 承認通知を送信
      await sendNotification(
        application.userId.toString(),
        'application_accepted',
        '応募が承認されました',
        'あなたの応募が承認されました',
        application._id.toString(),
        'Application'
      );
    } else if (status === 'rejected') {
      // 拒否通知を送信
      await sendNotification(
        application.userId.toString(),
        'application_rejected',
        '応募が拒否されました',
        '申し訳ございませんが、応募が拒否されました',
        application._id.toString(),
        'Application'
      );
    }

    await application.populate('userId', 'name email profileImage');
    await application.populate('postId');

    res.json(application);
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const cancelApplication = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    const application = await Application.findById(id);
    if (!application) {
      res.status(404).json({ message: '応募が見つかりません' });
      return;
    }

    // 応募者のみキャンセルできる
    if (application.userId.toString() !== userId) {
      res.status(403).json({ message: 'この応募をキャンセルする権限がありません' });
      return;
    }

    application.status = 'cancelled';
    await application.save();

    res.json({ message: '応募がキャンセルされました' });
  } catch (error) {
    console.error('Cancel application error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

