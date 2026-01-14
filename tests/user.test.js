'use strict';

const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

describe('User API', () => {
  describe('POST /api/v1/users', () => {
    it('should create a new user', async () => {
      const res = await request(app)
        .post('/api/v1/users')
        .send(
          {
            name: 'Husnul Nawafil'
          }
        );

      expect(res.statusCode).toBe(201);
      expect(res.body.name).toBe('Husnul Nawafil');
      expect(res.body._id).toBeDefined();
    });

    it('should return 400 if name is missing', async () => {
      const res = await request(app)
        .post('/api/v1/users')
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Name is required');
    });
  });

  describe('GET /api/v1/users', () => {
    it('should return all users', async () => {
      await User.create({ name: 'Husnul Nawafil' });
      await User.create({ name: 'Emma Watson' });

      const res = await request(app).get('/api/v1/users');

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(2);
    });

    it('should return empty array when no users exist', async () => {
      const res = await request(app).get('/api/v1/users');

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(0);
    });
  });

  describe('GET /api/v1/users/:id', () => {
    it('should return a user by id', async () => {
      const user = await User.create({ name: 'Emma Watson' });

      const res = await request(app).get(`/api/v1/users/${user._id}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.name).toBe('Emma Watson');
    });

    it('should return 404 for non-existent user', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app).get(`/api/v1/users/${fakeId}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
