'use strict';

const request = require('supertest');
const app = require('../app');
const Profile = require('../models/Profile');
const User = require('../models/User');
const Comment = require('../models/Comment');

describe('Comment API', () => {
  let profile;
  let userA;
  let userB;

  beforeEach(async () => {
    profile = await Profile.create({ name: 'Elon Musk' });
    userA = await User.create({ name: 'Alexis Sanchez' });
    userB = await User.create({ name: 'Brendan Eich' });
  });

  describe('POST /api/v1/comments', () => {
    it('should create a new comment with votes', async () => {
      const res = await request(app)
        .post('/api/v1/comments')
        .send({
          profileId: profile._id,
          userId: userA._id,
          title: 'Great analysis',
          description: 'I agree with this',
          mbti: 'INTP',
          enneagram: '5w6',
          zodiac: 'Gemini'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe('Great analysis');
      expect(res.body.mbti).toBe('INTP');
      expect(res.body.enneagram).toBe('5w6');
      expect(res.body.zodiac).toBe('Gemini');
      expect(res.body.likesCount).toBe(0);
    });

    it('should return 400 if profileId is missing', async () => {
      const res = await request(app)
        .post('/api/v1/comments')
        .send({ userId: userA._id, title: 'Test' });

      expect(res.statusCode).toBe(400);
    });

    it('should return 400 if userId is missing', async () => {
      const res = await request(app)
        .post('/api/v1/comments')
        .send({ profileId: profile._id, title: 'Test' });

      expect(res.statusCode).toBe(400);
    });

    it('should return 400 if no content or votes provided', async () => {
      const res = await request(app)
        .post('/api/v1/comments')
        .send({ profileId: profile._id, userId: userA._id });

      expect(res.statusCode).toBe(400);
    });

    it('should create comment with only mbti vote', async () => {
      const res = await request(app)
        .post('/api/v1/comments')
        .send({
          profileId: profile._id,
          userId: userA._id,
          mbti: 'ENFJ'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.mbti).toBe('ENFJ');
    });
  });

  describe('GET /api/v1/comments', () => {
    it('should return all comments', async () => {
      await Comment.create({ profileId: profile._id, userId: userA._id, mbti: 'INTP' });
      await Comment.create({ profileId: profile._id, userId: userB._id, mbti: 'ENFJ' });

      const res = await request(app).get('/api/v1/comments');

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(2);
    });

    it('should filter comments by profileId', async () => {
      const profile2 = await Profile.create({ name: 'Profile 2' });
      await Comment.create({ profileId: profile._id, userId: userA._id, mbti: 'INTP' });
      await Comment.create({ profileId: profile2._id, userId: userB._id, mbti: 'ENFJ' });

      const res = await request(app).get(`/api/v1/comments?profileId=${profile._id}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].mbti).toBe('INTP');
    });

    it('should filter comments by mbti', async () => {
      await Comment.create({ profileId: profile._id, userId: userA._id, mbti: 'INTP' });
      await Comment.create({ profileId: profile._id, userId: userB._id, mbti: 'ENFJ' });

      const res = await request(app).get('/api/v1/comments?mbti=INTP');

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].mbti).toBe('INTP');
    });

    it('should filter comments by enneagram', async () => {
      await Comment.create({ profileId: profile._id, userId: userA._id, enneagram: '5w6' });
      await Comment.create({ profileId: profile._id, userId: userB._id, enneagram: '9w1' });

      const res = await request(app).get('/api/v1/comments?enneagram=5w6');

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].enneagram).toBe('5w6');
    });

    it('should filter comments by zodiac', async () => {
      await Comment.create({ profileId: profile._id, userId: userA._id, zodiac: 'Gemini' });
      await Comment.create({ profileId: profile._id, userId: userB._id, zodiac: 'Leo' });

      const res = await request(app).get('/api/v1/comments?zodiac=Gemini');

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].zodiac).toBe('Gemini');
    });

    it('should sort comments by recent (default)', async () => {
      const comment1 = await Comment.create({ profileId: profile._id, userId: userA._id, mbti: 'INTP' });
      await new Promise(resolve => setTimeout(resolve, 10));
      const comment2 = await Comment.create({ profileId: profile._id, userId: userB._id, mbti: 'ENFJ' });

      const res = await request(app).get('/api/v1/comments?sort=recent');

      expect(res.statusCode).toBe(200);
      expect(res.body[0]._id).toBe(comment2._id.toString());
    });

    it('should sort comments by best (most likes)', async () => {
      const comment1 = await Comment.create({ 
        profileId: profile._id, 
        userId: userA._id, 
        mbti: 'INTP',
        likes: [userA._id]
      });
      const comment2 = await Comment.create({ 
        profileId: profile._id, 
        userId: userB._id, 
        mbti: 'ENFJ',
        likes: [userA._id, userB._id]
      });

      const res = await request(app).get('/api/v1/comments?sort=best');

      expect(res.statusCode).toBe(200);
      expect(res.body[0]._id).toBe(comment2._id.toString());
      expect(res.body[0].likesCount).toBe(2);
    });
  });

  describe('GET /api/v1/comments/:id', () => {
    it('should return a comment by id', async () => {
      const comment = await Comment.create({ 
        profileId: profile._id, 
        userId: userA._id, 
        title: 'Test Comment',
        mbti: 'INTP' 
      });

      const res = await request(app).get(`/api/v1/comments/${comment._id}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe('Test Comment');
    });

    it('should return 404 for non-existent comment', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app).get(`/api/v1/comments/${fakeId}`);

      expect(res.statusCode).toBe(404);
    });
  });

  describe('POST /api/v1/comments/:id/like', () => {
    it('should like a comment', async () => {
      const comment = await Comment.create({ 
        profileId: profile._id, 
        userId: userA._id, 
        mbti: 'INTP' 
      });

      const res = await request(app)
        .post(`/api/v1/comments/${comment._id}/like`)
        .send({ userId: userB._id });

      expect(res.statusCode).toBe(200);
      expect(res.body.likesCount).toBe(1);
      expect(res.body.likes).toContain(userB._id.toString());
    });

    it('should return 400 if user already liked', async () => {
      const comment = await Comment.create({ 
        profileId: profile._id, 
        userId: userA._id, 
        mbti: 'INTP',
        likes: [userB._id]
      });

      const res = await request(app)
        .post(`/api/v1/comments/${comment._id}/like`)
        .send({ userId: userB._id });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('User already liked this comment');
    });

    it('should return 400 if userId is missing', async () => {
      const comment = await Comment.create({ 
        profileId: profile._id, 
        userId: userA._id, 
        mbti: 'INTP' 
      });

      const res = await request(app)
        .post(`/api/v1/comments/${comment._id}/like`)
        .send({});

      expect(res.statusCode).toBe(400);
    });

    it('should return 404 for non-existent comment', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app)
        .post(`/api/v1/comments/${fakeId}/like`)
        .send({ userId: userA._id });

      expect(res.statusCode).toBe(404);
    });
  });

  describe('POST /api/v1/comments/:id/unlike', () => {
    it('should unlike a comment', async () => {
      const comment = await Comment.create({ 
        profileId: profile._id, 
        userId: userA._id, 
        mbti: 'INTP',
        likes: [userB._id]
      });

      const res = await request(app)
        .post(`/api/v1/comments/${comment._id}/unlike`)
        .send({ userId: userB._id });

      expect(res.statusCode).toBe(200);
      expect(res.body.likesCount).toBe(0);
      expect(res.body.likes).not.toContain(userB._id.toString());
    });

    it('should return 400 if user has not liked', async () => {
      const comment = await Comment.create({ 
        profileId: profile._id, 
        userId: userA._id, 
        mbti: 'INTP'
      });

      const res = await request(app)
        .post(`/api/v1/comments/${comment._id}/unlike`)
        .send({ userId: userB._id });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('User has not liked this comment');
    });

    it('should return 400 if userId is missing', async () => {
      const comment = await Comment.create({ 
        profileId: profile._id, 
        userId: userA._id, 
        mbti: 'INTP',
        likes: [userB._id]
      });

      const res = await request(app)
        .post(`/api/v1/comments/${comment._id}/unlike`)
        .send({});

      expect(res.statusCode).toBe(400);
    });

    it('should return 404 for non-existent comment', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app)
        .post(`/api/v1/comments/${fakeId}/unlike`)
        .send({ userId: userA._id });

      expect(res.statusCode).toBe(404);
    });
  });
});
