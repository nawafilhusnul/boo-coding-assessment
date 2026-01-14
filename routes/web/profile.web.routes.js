'use strict';

const express = require('express');
const router = express.Router();
const profileController = require('../../controllers/profile.controller');

module.exports = function() {

  router.get('/:id', profileController.getViewProfileById);
  router.get('/', profileController.getViewProfile);
  router.post('/', profileController.createProfile);

  return router;
}

