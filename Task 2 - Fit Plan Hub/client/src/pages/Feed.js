import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersAPI, plansAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Feed = () => {
  const [feed, setFeed] = useState([]);
  const [allPlans, setAllPlans] = useState([]);
  const [showFollowing, setShowFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [showFollowing]);

  const fetchData = async () => {
    try {
      if (showFollowing) {
        const response = await usersAPI.getFeed();
        setFeed(response.data);
      } else {
        const response = await plansAPI.getAll();
        setAllPlans(response.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlanClick = (planId) => {
    navigate(`/plan/${planId}`);
  };

  const handleTrainerClick = (trainerId) => {
    navigate(`/trainer/${trainerId}`);
  };

  const plans = showFollowing ? feed : allPlans;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>
          {user?.role === 'trainer' ? 'Browse Plans' : 'Your Fitness Feed'}
        </h1>
        {user?.role !== 'trainer' && (
          <div style={styles.toggleContainer}>
            <button
              onClick={() => setShowFollowing(false)}
              style={{
                ...styles.toggleButton,
                ...((!showFollowing) && styles.activeToggle)
              }}
            >
              All Plans
            </button>
            <button
              onClick={() => setShowFollowing(true)}
              style={{
                ...styles.toggleButton,
                ...(showFollowing && styles.activeToggle)
              }}
            >
              Following
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div style={styles.loading}>Loading...</div>
      ) : plans.length === 0 ? (
        <div style={styles.empty}>
          {showFollowing 
            ? 'Follow trainers to see their plans here' 
            : 'No plans available'}
        </div>
      ) : (
        <div style={styles.plansGrid}>
          {plans.map((plan) => (
            <div key={plan._id} style={styles.planCard}>
              <div onClick={() => handlePlanClick(plan._id)} style={styles.planContent}>
                <h3 style={styles.planTitle}>{plan.title}</h3>
                <p style={styles.planDescription}>{plan.description}</p>
                <div style={styles.planFooter}>
                  <span style={styles.price}>${plan.price}</span>
                  <span style={styles.duration}>{plan.duration} days</span>
                </div>
              </div>
              {plan.trainerId && (
                <div 
                  onClick={() => handleTrainerClick(plan.trainerId._id || plan.trainerId)}
                  style={styles.trainer}
                >
                  <span>By: {plan.trainerId.name || 'Trainer'}</span>
                </div>
              )}
              {plan.isPurchased && (
                <div style={styles.badge}>Purchased</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px 20px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px'
  },
  title: {
    fontSize: '32px',
    color: '#333'
  },
  toggleContainer: {
    display: 'flex',
    gap: '10px'
  },
  toggleButton: {
    padding: '10px 20px',
    backgroundColor: '#e9ecef',
    color: '#333',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  activeToggle: {
    backgroundColor: '#007bff',
    color: 'white'
  },
  plansGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '25px'
  },
  planCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    overflow: 'hidden',
    position: 'relative',
    transition: 'transform 0.2s'
  },
  planContent: {
    padding: '25px',
    cursor: 'pointer'
  },
  planTitle: {
    fontSize: '22px',
    marginBottom: '10px',
    color: '#333'
  },
  planDescription: {
    color: '#666',
    marginBottom: '20px',
    lineHeight: '1.5'
  },
  planFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  price: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#28a745'
  },
  duration: {
    color: '#666'
  },
  trainer: {
    padding: '15px 25px',
    backgroundColor: '#f8f9fa',
    borderTop: '1px solid #e9ecef',
    cursor: 'pointer',
    color: '#007bff'
  },
  badge: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    backgroundColor: '#28a745',
    color: 'white',
    padding: '5px 15px',
    borderRadius: '15px',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  loading: {
    textAlign: 'center',
    fontSize: '18px',
    color: '#666',
    padding: '40px'
  },
  empty: {
    textAlign: 'center',
    fontSize: '18px',
    color: '#666',
    padding: '40px'
  }
};

export default Feed;
