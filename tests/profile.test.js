'use strict';

const request = require('supertest');
const app = require('../app');
const Profile = require('../models/Profile');

describe('Profile API', () => {
  describe('POST /api/v1/profiles', () => {
    it('should create a new profile', async () => {
      const res = await request(app)
        .post('/api/v1/profiles')
        .send({
          name: 'Test User',
          description: 'Test description',
          mbti: 'INTJ',
          enneagram: '5w6',
          variant: 'sp/so',
          tritype: 513,
          socionics: 'ILE',
          sloan: 'RCOEI',
          psyche: 'VLFE'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.name).toBe('Test User');
      expect(res.body.mbti).toBe('INTJ');
      expect(res.body.image).toBe('https://soulverse.boo.world/images/1.png');
    });

    it('should use default image if not provided', async () => {
      const res = await request(app)
        .post('/api/v1/profiles')
        .send({ name: 'No Image User' });

      expect(res.statusCode).toBe(201);
      expect(res.body.image).toBe('https://soulverse.boo.world/images/1.png');
    });
  });

  describe('GET /api/v1/profiles', () => {
    it('should return all profiles', async () => {
      await Profile.create({ name: 'Profile 1' });
      await Profile.create({ name: 'Profile 2' });

      const res = await request(app).get('/api/v1/profiles');

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(2);
    });

    it('should return empty array when no profiles exist', async () => {
      const res = await request(app).get('/api/v1/profiles');

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(0);
    });
  });

  describe('GET /api/v1/profiles/:id', () => {
    it('should return a profile by id', async () => {
      const profile = await Profile.create({ name: 'Test Profile', mbti: 'ENFP' });

      const res = await request(app).get(`/api/v1/profiles/${profile._id}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.name).toBe('Test Profile');
      expect(res.body.mbti).toBe('ENFP');
    });

    it('should return 404 for non-existent profile', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app).get(`/api/v1/profiles/${fakeId}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
