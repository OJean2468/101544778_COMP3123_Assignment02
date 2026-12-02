import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { employeeAPI } from '../api';
import { useToast } from '../hooks/useToast';
import '../styles/EmployeeDetail.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith('http')) return imagePath;
  return `${API_URL}${imagePath}`;
};

export default function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { error: showError } = useToast();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchEmployee();
  }, [id]);

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await employeeAPI.getById(id);
      setEmployee(data);
    } catch (err) {
      const errorMsg = err.message;
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatSalary = (salary) => {
    if (!salary && salary !== 0) return 'N/A';
    return Number(salary).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await employeeAPI.delete(id);
      navigate('/employees', { replace: true });
    } catch (err) {
      showError(err.message);
      setDeleting(false);
      setDeleteConfirm(false);
    }
  };

  if (loading) {
    return (
      <div className="employee-detail-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading employee details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="employee-detail-container">
        <div className="error-state">
          <h2>Error Loading Employee</h2>
          <p className="error-message">{error}</p>
          <Link to="/employees" className="btn-secondary">
            Back to Employees
          </Link>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="employee-detail-container">
        <div className="not-found-state">
          <h2>Employee Not Found</h2>
          <p>The employee you're looking for doesn't exist or has been deleted.</p>
          <Link to="/employees" className="btn-secondary">
            Back to Employees
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="employee-detail-container">
      <div className="detail-header">
        <h1>{employee.first_name} {employee.last_name}</h1>
        <div className="detail-actions">
          <Link
            to={`/employees/${employee._id}/edit`}
            className="btn-primary"
          >
            Edit
          </Link>
          <button
            onClick={() => setDeleteConfirm(true)}
            className="btn-danger"
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
          <Link to="/employees" className="btn-secondary">
            Back
          </Link>
        </div>
      </div>

      <div className="detail-content">
        {employee.profile_picture ? (
          <div className="detail-picture">
            <img src={getImageUrl(employee.profile_picture)} alt={employee.first_name} />
          </div>
        ) : (
          <div className="detail-picture no-picture">
            <p>No Profile Picture</p>
          </div>
        )}

        <div className="detail-info">
          <div className="info-row">
            <label>Email:</label>
            <span>{employee.email}</span>
          </div>
          <div className="info-row">
            <label>Position:</label>
            <span>{employee.position}</span>
          </div>
          <div className="info-row">
            <label>Department:</label>
            <span>{employee.department}</span>
          </div>
          <div className="info-row">
            <label>Salary:</label>
            <span>{formatSalary(employee.salary)}</span>
          </div>
          <div className="info-row">
            <label>Date of Joining:</label>
            <span>{formatDate(employee.date_of_joining)}</span>
          </div>
          <div className="info-row">
            <label>Created:</label>
            <span>{formatDate(employee.created_at)}</span>
          </div>
        </div>
      </div>

      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Confirm Delete</h2>
            <p>Are you sure you want to delete <strong>{employee.first_name} {employee.last_name}</strong>?</p>
            <p className="warning-text">This action cannot be undone.</p>
            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setDeleteConfirm(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
