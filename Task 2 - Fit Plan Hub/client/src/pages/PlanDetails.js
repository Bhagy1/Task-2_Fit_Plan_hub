import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { plansAPI, subscriptionsAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';

const PlanDetails = () => {
  const [plan, setPlan] = useState(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlanDetails();
  }, [id]);

  const fetchPlanDetails = async () => {
    try {
      const response = await plansAPI.getById(id);
      setPlan(response.data.plan);
      setHasAccess(response.data.hasAccess || false);
    } catch (error) {
      setError('Failed to load plan details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async () => {
    try {
      await subscriptionsAPI.subscribe(id);
      setSuccess('Successfully subscribed to plan!');
      fetchPlanDetails();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to subscribe');
    }
  };

  const handleTrainerClick = () => {
    if (plan?.trainerId?._id) {
      navigate(`/trainer/${plan.trainerId._id}`);
    }
  };

  if (loading) {
    return <div style={styles.loading}>Loading...</div>;
  }

  if (!plan) {
    return <div style={styles.error}>Plan not found</div>;
  }

  return (
    <div style={styles.container}>
      <button onClick={() => navigate(-1)} style={styles.backButton}>
        ← Back
      </button>

      {error && <div style={styles.errorBox}>{error}</div>}
      {success && <div style={styles.successBox}>{success}</div>}

      <div style={styles.planContainer}>
        <div style={styles.header}>
          <h1 style={styles.title}>{plan.title}</h1>
          <div style={styles.priceContainer}>
            <span style={styles.price}>${plan.price}</span>
            <span style={styles.duration}>{plan.duration} days</span>
          </div>
        </div>

        {plan.trainerId && (
          <div style={styles.trainerInfo} onClick={handleTrainerClick}>
            <span style={styles.trainerLabel}>By:</span>
            <span style={styles.trainerName}>{plan.trainerId.name}</span>
          </div>
        )}

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Description</h2>
          <p style={styles.description}>{plan.description}</p>
        </div>

        {hasAccess ? (
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Plan Content</h2>
            <div style={styles.content}>
              {plan.content ? (
                <pre style={styles.contentText}>{plan.content}</pre>
              ) : (
                <p style={styles.noContent}>No detailed content available yet.</p>
              )}
            </div>
            <div style={styles.accessBadge}>You have full access to this plan</div>
          </div>
        ) : (
          <div style={styles.lockedSection}>
            <div style={styles.lockIcon}>🔒</div>
            <p style={styles.lockText}>
              Subscribe to access the full workout plan and content
            </p>
            {user?.role !== 'trainer' && (
              <button onClick={handleSubscribe} style={styles.subscribeButton}>
                Subscribe Now - ${plan.price}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '900px',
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
  planContainer: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    padding: '40px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '20px',
    paddingBottom: '20px',
    borderBottom: '2px solid #e9ecef'
  },
  title: {
    fontSize: '32px',
    color: '#333',
    margin: 0
  },
  priceContainer: {
    textAlign: 'right'
  },
  price: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#28a745',
    display: 'block'
  },
  duration: {
    color: '#666',
    fontSize: '14px'
  },
  trainerInfo: {
    marginBottom: '30px',
    cursor: 'pointer',
    color: '#007bff'
  },
  trainerLabel: {
    color: '#666',
    marginRight: '10px'
  },
  trainerName: {
    fontSize: '18px',
    fontWeight: '500'
  },
  section: {
    marginBottom: '30px'
  },
  sectionTitle: {
    fontSize: '24px',
    color: '#333',
    marginBottom: '15px'
  },
  description: {
    color: '#666',
    lineHeight: '1.6',
    fontSize: '16px'
  },
  content: {
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '5px'
  },
  contentText: {
    whiteSpace: 'pre-wrap',
    color: '#333',
    lineHeight: '1.6',
    fontFamily: 'inherit',
    margin: 0
  },
  noContent: {
    color: '#666',
    fontStyle: 'italic'
  },
  lockedSection: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    marginTop: '30px'
  },
  lockIcon: {
    fontSize: '48px',
    marginBottom: '20px'
  },
  lockText: {
    fontSize: '18px',
    color: '#666',
    marginBottom: '30px'
  },
  subscribeButton: {
    padding: '15px 40px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    fontSize: '18px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  accessBadge: {
    backgroundColor: '#d4edda',
    color: '#155724',
    padding: '15px',
    borderRadius: '5px',
    marginTop: '20px',
    textAlign: 'center',
    fontWeight: '500'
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
  errorBox: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '15px',
    borderRadius: '5px',
    marginBottom: '20px'
  },
  successBox: {
    backgroundColor: '#d4edda',
    color: '#155724',
    padding: '15px',
    borderRadius: '5px',
    marginBottom: '20px'
  }
};

export default PlanDetails;
