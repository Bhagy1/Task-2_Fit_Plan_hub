const Subscription = require('../models/Subscription');
const FitnessPlan = require('../models/FitnessPlan');

exports.subscribePlan = async (req, res) => {
  try {
    const { planId } = req.body;
    const userId = req.user.userId;

    const plan = await FitnessPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }

    const existingSubscription = await Subscription.findOne({
      userId,
      planId,
      active: true,
      expiryDate: { $gt: new Date() }
    });

    if (existingSubscription) {
      return res.status(400).json({ message: 'Already subscribed to this plan' });
    }

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + plan.duration);

    const subscription = new Subscription({
      userId,
      planId,
      expiryDate
    });

    await subscription.save();

    res.status(201).json({
      message: 'Subscription successful',
      subscription: {
        ...subscription.toObject(),
        plan: {
          title: plan.title,
          price: plan.price,
          duration: plan.duration
        }
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getUserSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({
      userId: req.user.userId,
      active: true
    })
    .populate({
      path: 'planId',
      populate: { path: 'trainerId', select: 'name email' }
    })
    .sort({ purchaseDate: -1 });

    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.checkSubscription = async (req, res) => {
  try {
    const { planId } = req.params;
    const userId = req.user.userId;

    const subscription = await Subscription.findOne({
      userId,
      planId,
      active: true,
      expiryDate: { $gt: new Date() }
    });

    res.json({
      subscribed: !!subscription,
      subscription: subscription || null
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.cancelSubscription = async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    const userId = req.user.userId;

    const subscription = await Subscription.findOne({
      _id: subscriptionId,
      userId
    });

    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    subscription.active = false;
    await subscription.save();

    res.json({ message: 'Subscription cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
