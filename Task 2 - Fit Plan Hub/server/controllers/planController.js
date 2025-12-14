const FitnessPlan = require('../models/FitnessPlan');
const Subscription = require('../models/Subscription');
const { validationResult } = require('express-validator');

exports.createPlan = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, price, duration, content } = req.body;

    const plan = new FitnessPlan({
      title,
      description,
      price,
      duration,
      content,
      trainerId: req.user.userId
    });

    await plan.save();
    res.status(201).json(plan);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getPlans = async (req, res) => {
  try {
    const plans = await FitnessPlan.find()
      .populate('trainerId', 'name email bio')
      .sort({ createdAt: -1 });

    const userId = req.user?.userId;
    
    const plansWithAccess = await Promise.all(plans.map(async (plan) => {
      let hasAccess = false;
      
      if (userId) {
        const subscription = await Subscription.findOne({
          userId,
          planId: plan._id,
          active: true,
          expiryDate: { $gt: new Date() }
        });
        hasAccess = !!subscription;
      }

      if (hasAccess || plan.trainerId._id.toString() === userId) {
        return plan;
      } else {
        return {
          _id: plan._id,
          title: plan.title,
          description: plan.description,
          price: plan.price,
          duration: plan.duration,
          trainerId: plan.trainerId,
          createdAt: plan.createdAt
        };
      }
    }));

    res.json(plansWithAccess);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getPlanById = async (req, res) => {
  try {
    const plan = await FitnessPlan.findById(req.params.id)
      .populate('trainerId', 'name email bio');

    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }

    const userId = req.user?.userId;
    let hasAccess = false;

    if (userId) {
      if (plan.trainerId._id.toString() === userId) {
        hasAccess = true;
      } else {
        const subscription = await Subscription.findOne({
          userId,
          planId: plan._id,
          active: true,
          expiryDate: { $gt: new Date() }
        });
        hasAccess = !!subscription;
      }
    }

    if (hasAccess) {
      res.json({ plan, hasAccess: true });
    } else {
      res.json({
        plan: {
          _id: plan._id,
          title: plan.title,
          description: plan.description,
          price: plan.price,
          duration: plan.duration,
          trainerId: plan.trainerId,
          createdAt: plan.createdAt
        },
        hasAccess: false
      });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updatePlan = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const plan = await FitnessPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }

    if (plan.trainerId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to update this plan' });
    }

    const { title, description, price, duration, content } = req.body;

    plan.title = title || plan.title;
    plan.description = description || plan.description;
    plan.price = price !== undefined ? price : plan.price;
    plan.duration = duration || plan.duration;
    plan.content = content || plan.content;
    plan.updatedAt = Date.now();

    await plan.save();
    res.json(plan);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deletePlan = async (req, res) => {
  try {
    const plan = await FitnessPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }

    if (plan.trainerId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this plan' });
    }

    await Subscription.deleteMany({ planId: plan._id });
    await FitnessPlan.findByIdAndDelete(req.params.id);

    res.json({ message: 'Plan deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getTrainerPlans = async (req, res) => {
  try {
    const plans = await FitnessPlan.find({ trainerId: req.user.userId })
      .sort({ createdAt: -1 });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
