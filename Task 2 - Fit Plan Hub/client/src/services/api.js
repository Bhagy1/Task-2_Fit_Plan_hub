import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile')
};

export const plansAPI = {
  getAll: () => api.get('/plans'),
  getById: (id) => api.get(`/plans/${id}`),
  getMyPlans: () => api.get('/plans/my-plans'),
  create: (data) => api.post('/plans', data),
  update: (id, data) => api.put(`/plans/${id}`, data),
  delete: (id) => api.delete(`/plans/${id}`)
};

export const subscriptionsAPI = {
  subscribe: (planId) => api.post('/subscriptions/subscribe', { planId }),
  getMySubscriptions: () => api.get('/subscriptions/my-subscriptions'),
  checkSubscription: (planId) => api.get(`/subscriptions/check/${planId}`),
  cancel: (subscriptionId) => api.delete(`/subscriptions/${subscriptionId}`)
};

export const usersAPI = {
  followTrainer: (trainerId) => api.post(`/users/follow/${trainerId}`),
  unfollowTrainer: (trainerId) => api.delete(`/users/unfollow/${trainerId}`),
  getFollowing: () => api.get('/users/following'),
  getTrainerProfile: (trainerId) => api.get(`/users/trainer/${trainerId}`),
  getFeed: () => api.get('/users/feed'),
  getAllTrainers: () => api.get('/users/trainers')
};

export default api;
