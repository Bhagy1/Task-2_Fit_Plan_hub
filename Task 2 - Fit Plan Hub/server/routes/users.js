const express = require('express');
const userController = require('../controllers/userController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/follow/:trainerId', auth, userController.followTrainer);

router.delete('/unfollow/:trainerId', auth, userController.unfollowTrainer);

router.get('/following', auth, userController.getFollowing);

router.get('/trainer/:trainerId', auth, userController.getTrainerProfile);

router.get('/feed', auth, userController.getPersonalizedFeed);

router.get('/trainers', auth, userController.getAllTrainers);

module.exports = router;
