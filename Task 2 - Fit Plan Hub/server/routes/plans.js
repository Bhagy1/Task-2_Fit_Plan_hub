const express = require('express');
const { body } = require('express-validator');
const planController = require('../controllers/planController');
const { auth, isTrainer } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/',
  auth,
  isTrainer,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('price').isNumeric().withMessage('Price must be a number'),
    body('duration').isNumeric().withMessage('Duration must be a number')
  ],
  planController.createPlan
);

router.get('/', auth, planController.getPlans);

router.get('/my-plans', auth, isTrainer, planController.getTrainerPlans);

router.get('/:id', auth, planController.getPlanById);

router.put(
  '/:id',
  auth,
  isTrainer,
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
    body('price').optional().isNumeric().withMessage('Price must be a number'),
    body('duration').optional().isNumeric().withMessage('Duration must be a number')
  ],
  planController.updatePlan
);

router.delete('/:id', auth, isTrainer, planController.deletePlan);

module.exports = router;
