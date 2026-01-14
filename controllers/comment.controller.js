'use strict';

const Comment = require('../models/Comment');

const createComment = async (req, res, next) => {
  try {
    const { profileId, userId, title, description, mbti, enneagram, zodiac } = req.body;
    
    if (!profileId || !userId) {
      return res.status(400).json({ error: 'profileId and userId are required' });
    }
    
    if (!mbti && !enneagram && !zodiac && !title && !description) {
      return res.status(400).json({ error: 'At least one vote (mbti, enneagram, zodiac) or content (title, description) is required' });
    }
    
    const comment = await Comment.create({
      profileId,
      userId,
      title,
      description,
      mbti,
      enneagram,
      zodiac,
      likes: []
    });
    
    await comment.populate('userId', 'name');
    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
};

const getComments = async (req, res, next) => {
  try {
    const { profileId, mbti, enneagram, zodiac, sort } = req.query;
    
    const filter = {};
    if (profileId) filter.profileId = profileId;
    if (mbti) filter.mbti = mbti;
    if (enneagram) filter.enneagram = enneagram;
    if (zodiac) filter.zodiac = zodiac;
    
    let query = Comment.find(filter).populate('userId', 'name');
    
    if (sort === 'best') {
      query = query.sort({ likes: -1 });
    } else {
      query = query.sort({ createdAt: -1 });
    }
    
    const comments = await query;
    
    if (sort === 'best') {
      comments.sort((a, b) => b.likesCount - a.likesCount);
    }
    
    res.json(comments);
  } catch (err) {
    next(err);
  }
};

const getCommentById = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id).populate('userId', 'name');
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    res.json(comment);
  } catch (err) {
    next(err);
  }
};

const likeComment = async (req, res, next) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }
    
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    if (comment.likes.includes(userId)) {
      return res.status(400).json({ error: 'User already liked this comment' });
    }
    
    comment.likes.push(userId);
    await comment.save();
    await comment.populate('userId', 'name');
    
    res.json(comment);
  } catch (err) {
    next(err);
  }
};

const unlikeComment = async (req, res, next) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }
    
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    const likeIndex = comment.likes.indexOf(userId);
    if (likeIndex === -1) {
      return res.status(400).json({ error: 'User has not liked this comment' });
    }
    
    comment.likes.splice(likeIndex, 1);
    await comment.save();
    await comment.populate('userId', 'name');
    
    res.json(comment);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createComment,
  getComments,
  getCommentById,
  likeComment,
  unlikeComment
};
