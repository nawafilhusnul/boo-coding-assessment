'use strict';

const express = require('express');
const router = express.Router();
const commentController = require('../../controllers/comment.controller');

module.exports = function() {
  router.post('/', commentController.createComment);
  router.get('/', commentController.getComments);
  router.get('/:id', commentController.getCommentById);
  router.post('/:id/like', commentController.likeComment);
  router.post('/:id/unlike', commentController.unlikeComment);
  
  return router;
}
