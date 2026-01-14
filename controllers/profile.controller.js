'use strict';

const Profile = require('../models/Profile');

const getViewProfileById = async (req, res, next) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).send('Profile not found');
    }
    res.render('profile_template', { profile });
  } catch (err) {
    next(err);
  }
};

const getViewProfile = async (req, res, next) => {
  try {
    const profile = await Profile.findOne();
    if (!profile) {
      return res.status(404).send('No profiles found');
    }
    res.render('profile_template', { profile });
  } catch (err) {
    next(err);
  }
};

const createProfile = async (req, res, next) => {
  try {
    const profileData = {
      ...req.body,
      image: req.body.image || "https://soulverse.boo.world/images/1.png"
    };
    const profile = await Profile.create(profileData);
    res.status(201).json(profile);
  } catch (err) {
    next(err);
  }
};

const getProfiles = async (req, res, next) => {
  try {
    const profiles = await Profile.find();
    res.json(profiles);
  } catch (err) {
    next(err);
  }
};

const getProfileById = async (req, res, next) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    res.json(profile);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getViewProfileById,
  getViewProfile,
  createProfile,
  getProfiles,
  getProfileById
};
