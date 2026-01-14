'use strict';

const express = require('express');
const router = express.Router();
const profileController = require('../../controllers/profile.controller');

module.exports = function() {
    router.get('/', profileController.getProfiles);
    router.get('/:id', profileController.getProfileById);
    router.post('/', profileController.createProfile);
    
    return router;
}