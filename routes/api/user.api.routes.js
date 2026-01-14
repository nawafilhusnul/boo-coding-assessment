'use strict';

const express = require('express');
const router = express.Router();
const userController = require('../../controllers/user.controller');

module.exports = function() {
  router.post('/', userController.createUser);
  router.get('/', userController.getUsers);
  router.get('/:id', userController.getUserById);
  
  return router;
}
