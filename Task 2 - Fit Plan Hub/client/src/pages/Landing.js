import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { plansAPI } from '../services/api';

const Landing = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setLoading(false);
          return;
        }
        const response = await plansAPI.getAll();
        setPlans(response.data.slice(0, 6));
      } catch (error) {
        console.error('Error fetching plans:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Welcome to FitPlanHub</h1>
        <p style={styles.heroText}>
          Connect with professional trainers and access personalized fitness plans
        </p>
        <div style={styles.buttonGroup}>
          <button onClick={() => navigate('/login')} style={styles.primaryButton}>
            Login
          </button>
          <button onClick={() => navigate('/signup')} style={styles.secondaryButton}>
            Sign Up
          </button>
        </div>
      </div>

      {!loading && plans.length > 0 && (
        <div style={styles.plansSection}>
          <h2 style={styles.sectionTitle}>Featured Plans</h2>
          <div style={styles.plansGrid}>
            {plans.map((plan) => (
              <div key={plan._id} style={styles.planCard}>
                <h3 style={styles.planTitle}>{plan.title}</h3>
                <p style={styles.planDescription}>{plan.description}</p>
                <div style={styles.planFooter}>
                  <span style={styles.price}>${plan.price}</span>
                  <span style={styles.duration}>{plan.duration} days</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f8f9fa'
  },
  hero: {
    backgroundColor: '#007bff',
    color: 'white',
    padding: '80px 20px',
    textAlign: 'center'
  },
  heroTitle: {
    fontSize: '48px',
    marginBottom: '20px',
    fontWeight: 'bold'
  },
  heroText: {
    fontSize: '20px',
    marginBottom: '40px',
    maxWidth: '600px',
    margin: '0 auto 40px'
  },
  buttonGroup: {
    display: 'flex',
    gap: '20px',
    justifyContent: 'center'
  },
  primaryButton: {
    padding: '15px 40px',
    fontSize: '18px',
    backgroundColor: 'white',
    color: '#007bff',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  secondaryButton: {
    padding: '15px 40px',
    fontSize: '18px',
    backgroundColor: 'transparent',
    color: 'white',
    border: '2px solid white',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  plansSection: {
    padding: '60px 20px',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  sectionTitle: {
    fontSize: '36px',
    textAlign: 'center',
    marginBottom: '40px',
    color: '#333'
  },
  plansGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '30px'
  },
  planCard: {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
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
  }
};

export default Landing;
