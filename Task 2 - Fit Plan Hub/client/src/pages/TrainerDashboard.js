import React, { useState, useEffect } from 'react';
import { plansAPI } from '../services/api';

const TrainerDashboard = () => {
  const [plans, setPlans] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    duration: '',
    content: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await plansAPI.getMyPlans();
      setPlans(response.data);
    } catch (error) {
      setError('Failed to fetch plans');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingPlan) {
        await plansAPI.update(editingPlan._id, formData);
        setSuccess('Plan updated successfully');
      } else {
        await plansAPI.create(formData);
        setSuccess('Plan created successfully');
      }
      
      setFormData({ title: '', description: '', price: '', duration: '', content: '' });
      setShowForm(false);
      setEditingPlan(null);
      fetchPlans();
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (plan) => {
    setEditingPlan(plan);
    setFormData({
      title: plan.title,
      description: plan.description,
      price: plan.price,
      duration: plan.duration,
      content: plan.content || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (planId) => {
    if (window.confirm('Are you sure you want to delete this plan?')) {
      try {
        await plansAPI.delete(planId);
        setSuccess('Plan deleted successfully');
        fetchPlans();
      } catch (error) {
        setError('Failed to delete plan');
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingPlan(null);
    setFormData({ title: '', description: '', price: '', duration: '', content: '' });
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Trainer Dashboard</h1>
        {!showForm && (
          <button onClick={() => setShowForm(true)} style={styles.createButton}>
            Create New Plan
          </button>
        )}
      </div>

      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}

      {showForm && (
        <div style={styles.formContainer}>
          <h2 style={styles.formTitle}>
            {editingPlan ? 'Edit Plan' : 'Create New Plan'}
          </h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            <input
              type="text"
              placeholder="Plan Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              style={styles.input}
            />
            <textarea
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              style={styles.textarea}
            />
            <input
              type="number"
              placeholder="Price"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              required
              style={styles.input}
            />
            <input
              type="number"
              placeholder="Duration (days)"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              required
              style={styles.input}
            />
            <textarea
              placeholder="Plan Content (workout details, instructions, etc.)"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              style={styles.textarea}
              rows="6"
            />
            <div style={styles.buttonGroup}>
              <button type="submit" style={styles.submitButton}>
                {editingPlan ? 'Update Plan' : 'Create Plan'}
              </button>
              <button type="button" onClick={handleCancel} style={styles.cancelButton}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={styles.plansContainer}>
        <h2 style={styles.sectionTitle}>My Plans</h2>
        {plans.length === 0 ? (
          <p style={styles.emptyMessage}>No plans created yet</p>
        ) : (
          <div style={styles.plansList}>
            {plans.map((plan) => (
              <div key={plan._id} style={styles.planCard}>
                <h3 style={styles.planTitle}>{plan.title}</h3>
                <p style={styles.planDescription}>{plan.description}</p>
                <div style={styles.planDetails}>
                  <span style={styles.price}>${plan.price}</span>
                  <span style={styles.duration}>{plan.duration} days</span>
                </div>
                <div style={styles.actions}>
                  <button onClick={() => handleEdit(plan)} style={styles.editButton}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(plan._id)} style={styles.deleteButton}>
                    Delete
                  </button>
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
  createButton: {
    padding: '12px 24px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px'
  },
  formContainer: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    marginBottom: '30px'
  },
  formTitle: {
    marginBottom: '20px',
    color: '#333'
  },
  form: {
    display: 'flex',
    flexDirection: 'column'
  },
  input: {
    padding: '12px',
    marginBottom: '15px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px'
  },
  textarea: {
    padding: '12px',
    marginBottom: '15px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    fontFamily: 'inherit',
    resize: 'vertical'
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px'
  },
  submitButton: {
    padding: '12px 24px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
    flex: 1
  },
  cancelButton: {
    padding: '12px 24px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px'
  },
  plansContainer: {
    marginTop: '40px'
  },
  sectionTitle: {
    fontSize: '24px',
    marginBottom: '20px',
    color: '#333'
  },
  plansList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px'
  },
  planCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  planTitle: {
    fontSize: '20px',
    marginBottom: '10px',
    color: '#333'
  },
  planDescription: {
    color: '#666',
    marginBottom: '15px',
    lineHeight: '1.5'
  },
  planDetails: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '15px'
  },
  price: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#28a745'
  },
  duration: {
    color: '#666'
  },
  actions: {
    display: 'flex',
    gap: '10px'
  },
  editButton: {
    flex: 1,
    padding: '8px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  deleteButton: {
    flex: 1,
    padding: '8px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  error: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '12px',
    borderRadius: '4px',
    marginBottom: '15px'
  },
  success: {
    backgroundColor: '#d4edda',
    color: '#155724',
    padding: '12px',
    borderRadius: '4px',
    marginBottom: '15px'
  },
  emptyMessage: {
    textAlign: 'center',
    color: '#666',
    fontSize: '18px',
    padding: '40px'
  }
};

export default TrainerDashboard;
