import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usersAPI } from '../services/api';

const TrainerProfile = () => {
  const [trainer, setTrainer] = useState(null);
  const [plans, setPlans] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTrainerProfile();
  }, [id]);

  const fetchTrainerProfile = async () => {
    try {
      const response = await usersAPI.getTrainerProfile(id);
      setTrainer(response.data.trainer);
      setPlans(response.data.plans);
      setIsFollowing(response.data.isFollowing);
    } catch (error) {
      setError('Failed to load trainer profile');
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await usersAPI.unfollowTrainer(id);
        setIsFollowing(false);
      } else {
        await usersAPI.followTrainer(id);
        setIsFollowing(true);
      }
      fetchTrainerProfile();
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    }
  };

  const handlePlanClick = (planId) => {
    navigate(`/plan/${planId}`);
  };

  if (loading) {
    return <div style={styles.loading}>Loading...</div>;
  }

  if (error || !trainer) {
    return <div style={styles.error}>{error || 'Trainer not found'}</div>;
  }

  return (
    <div style={styles.container}>
      <button onClick={() => navigate(-1)} style={styles.backButton}>
        ← Back
      </button>

      <div style={styles.profileCard}>
        <div style={styles.profileHeader}>
          <div style={styles.avatar}>
            {trainer.name.charAt(0).toUpperCase()}
          </div>
          <div style={styles.profileInfo}>
            <h1 style={styles.name}>{trainer.name}</h1>
            <p style={styles.email}>{trainer.email}</p>
            <p style={styles.followers}>{trainer.followersCount} followers</p>
          </div>
          <button 
            onClick={handleFollow} 
            style={isFollowing ? styles.unfollowButton : styles.followButton}
          >
            {isFollowing ? 'Unfollow' : 'Follow'}
          </button>
        </div>

        {trainer.bio && (
          <div style={styles.bioSection}>
            <h2 style={styles.sectionTitle}>About</h2>
            <p style={styles.bio}>{trainer.bio}</p>
          </div>
        )}
      </div>

      <div style={styles.plansSection}>
        <h2 style={styles.sectionTitle}>Fitness Plans</h2>
        {plans.length === 0 ? (
          <p style={styles.emptyMessage}>No plans available yet</p>
        ) : (
          <div style={styles.plansGrid}>
            {plans.map((plan) => (
              <div 
                key={plan._id} 
                style={styles.planCard}
                onClick={() => handlePlanClick(plan._id)}
              >
                <h3 style={styles.planTitle}>{plan.title}</h3>
                <p style={styles.planDescription}>{plan.description}</p>
                <div style={styles.planFooter}>
                  <span style={styles.price}>${plan.price}</span>
                  <span style={styles.duration}>{plan.duration} days</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px 20px'
  },
  backButton: {
    padding: '10px 20px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    marginBottom: '20px'
  },
  profileCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    padding: '40px',
    marginBottom: '30px'
  },
  profileHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '30px',
    marginBottom: '30px'
  },
  avatar: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    backgroundColor: '#007bff',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '48px',
    fontWeight: 'bold'
  },
  profileInfo: {
    flex: 1
  },
  name: {
    fontSize: '32px',
    color: '#333',
    margin: '0 0 10px 0'
  },
  email: {
    color: '#666',
    fontSize: '16px',
    margin: '0 0 5px 0'
  },
  followers: {
    color: '#007bff',
    fontSize: '14px',
    fontWeight: '500',
    margin: 0
  },
  followButton: {
    padding: '12px 30px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '500'
  },
  unfollowButton: {
    padding: '12px 30px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '500'
  },
  bioSection: {
    borderTop: '1px solid #e9ecef',
    paddingTop: '20px'
  },
  sectionTitle: {
    fontSize: '24px',
    color: '#333',
    marginBottom: '15px'
  },
  bio: {
    color: '#666',
    lineHeight: '1.6',
    fontSize: '16px'
  },
  plansSection: {
    marginTop: '40px'
  },
  plansGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '25px'
  },
  planCard: {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    cursor: 'pointer',
    transition: 'transform 0.2s'
  },
  planTitle: {
    fontSize: '20px',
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
    fontSize: '22px',
    fontWeight: 'bold',
    color: '#28a745'
  },
  duration: {
    color: '#666'
  },
  loading: {
    textAlign: 'center',
    fontSize: '18px',
    color: '#666',
    padding: '40px'
  },
  error: {
    textAlign: 'center',
    fontSize: '18px',
    color: '#dc3545',
    padding: '40px'
  },
  emptyMessage: {
    textAlign: 'center',
    color: '#666',
    fontSize: '16px',
    padding: '40px'
  }
};

export default TrainerProfile;
