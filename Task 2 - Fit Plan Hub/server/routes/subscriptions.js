const express = require('express');
const { body } = require('express-validator');
const subscriptionController = require('../controllers/subscriptionController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/subscribe',
  auth,
  [body('planId').notEmpty().withMessage('Plan ID is required')],
  subscriptionController.subscribePlan
);

router.get('/my-subscriptions', auth, subscriptionController.getUserSubscriptions);

router.get('/check/:planId', auth, subscriptionController.checkSubscription);

router.delete('/:subscriptionId', auth, subscriptionController.cancelSubscription);

module.exports = router;
