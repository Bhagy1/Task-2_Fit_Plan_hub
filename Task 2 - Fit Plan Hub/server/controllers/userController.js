const User = require('../models/User');
const FitnessPlan = require('../models/FitnessPlan');
const Subscription = require('../models/Subscription');

exports.followTrainer = async (req, res) => {
  try {
    const { trainerId } = req.params;
    const userId = req.user.userId;

    if (userId === trainerId) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const trainer = await User.findById(trainerId);
    if (!trainer) {
      return res.status(404).json({ message: 'Trainer not found' });
    }

    if (trainer.role !== 'trainer') {
      return res.status(400).json({ message: 'User is not a trainer' });
    }

    const user = await User.findById(userId);
    
    if (user.following.includes(trainerId)) {
      return res.status(400).json({ message: 'Already following this trainer' });
    }

    user.following.push(trainerId);
    trainer.followers.push(userId);

    await user.save();
    await trainer.save();

    res.json({ message: 'Successfully followed trainer' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.unfollowTrainer = async (req, res) => {
  try {
    const { trainerId } = req.params;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    const trainer = await User.findById(trainerId);

    if (!trainer) {
      return res.status(404).json({ message: 'Trainer not found' });
    }

    user.following = user.following.filter(id => id.toString() !== trainerId);
    trainer.followers = trainer.followers.filter(id => id.toString() !== userId);

    await user.save();
    await trainer.save();

    res.json({ message: 'Successfully unfollowed trainer' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getFollowing = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .populate('following', 'name email bio');
    
    res.json(user.following);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getTrainerProfile = async (req, res) => {
  try {
    const { trainerId } = req.params;
    
    const trainer = await User.findById(trainerId).select('-password');
    if (!trainer) {
      return res.status(404).json({ message: 'Trainer not found' });
    }

    if (trainer.role !== 'trainer') {
      return res.status(400).json({ message: 'User is not a trainer' });
    }

    const plans = await FitnessPlan.find({ trainerId }).select('title description price duration createdAt');
    
    const isFollowing = req.user ? await User.findOne({
      _id: req.user.userId,
      following: trainerId
    }) : null;

    res.json({
      trainer: {
        id: trainer._id,
        name: trainer.name,
        email: trainer.email,
        bio: trainer.bio,
        followersCount: trainer.followers.length
      },
      plans,
      isFollowing: !!isFollowing
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getPersonalizedFeed = async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const user = await User.findById(userId).populate('following');
    
    const followedTrainerIds = user.following.map(trainer => trainer._id);
    
    const plans = await FitnessPlan.find({
      trainerId: { $in: followedTrainerIds }
    })
    .populate('trainerId', 'name email bio')
    .sort({ createdAt: -1 });

    const subscriptions = await Subscription.find({
      userId,
      active: true,
      expiryDate: { $gt: new Date() }
    });

    const subscribedPlanIds = subscriptions.map(sub => sub.planId.toString());

    const feedPlans = plans.map(plan => ({
      ...plan.toObject(),
      isPurchased: subscribedPlanIds.includes(plan._id.toString())
    }));

    res.json(feedPlans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAllTrainers = async (req, res) => {
  try {
    const trainers = await User.find({ role: 'trainer' })
      .select('name email bio followers')
      .sort({ createdAt: -1 });

    const trainersWithStats = trainers.map(trainer => ({
      id: trainer._id,
      name: trainer.name,
      email: trainer.email,
      bio: trainer.bio,
      followersCount: trainer.followers.length
    }));

    res.json(trainersWithStats);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
