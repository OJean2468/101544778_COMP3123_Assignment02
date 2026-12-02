import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI } from '../api';
import { useToast } from '../hooks/useToast';
import '../styles/EmployeeForm.css';

export default function AddEmployee() {
  const navigate = useNavigate();
  const { error: showError } = useToast();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    position: '',
    salary: '',
    date_of_joining: '',
    department: '',
    profile_picture: null
  });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please provide a valid email address';
    }
    if (!formData.position.trim()) {
      newErrors.position = 'Position is required';
    }
    if (!formData.salary) {
      newErrors.salary = 'Salary is required';
    } else if (Number(formData.salary) < 0) {
      newErrors.salary = 'Salary must be a positive number';
    }
    if (!formData.date_of_joining) {
      newErrors.date_of_joining = 'Date of joining is required';
    }
    if (!formData.department.trim()) {
      newErrors.department = 'Department is required';
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showError('File is too large. Maximum size is 5MB.');
        return;
      }
      if (!file.type.startsWith('image/')) {
        showError('Invalid file type. Please upload an image (JPG, PNG, GIF, WebP).');
        return;
      }
      setFormData(prev => ({ ...prev, profile_picture: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      await employeeAPI.create(formData);
      navigate('/employees');
    } catch (err) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="employee-form-container">
      <h1>Add New Employee</h1>
      <form onSubmit={handleSubmit} className="employee-form" noValidate>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="first_name">First Name: <span className="required">*</span></label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              placeholder="First name"
              disabled={loading}
              className={errors.first_name ? 'input-error' : ''}
            />
            {errors.first_name && <div className="field-error">{errors.first_name}</div>}
          </div>
          <div className="form-group">
            <label htmlFor="last_name">Last Name: <span className="required">*</span></label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              placeholder="Last name"
              disabled={loading}
              className={errors.last_name ? 'input-error' : ''}
            />
            {errors.last_name && <div className="field-error">{errors.last_name}</div>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="email">Email: <span className="required">*</span></label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email"
              disabled={loading}
              className={errors.email ? 'input-error' : ''}
            />
            {errors.email && <div className="field-error">{errors.email}</div>}
          </div>
          <div className="form-group">
            <label htmlFor="position">Position: <span className="required">*</span></label>
            <input
              type="text"
              id="position"
              name="position"
              value={formData.position}
              onChange={handleChange}
              placeholder="Position"
              disabled={loading}
              className={errors.position ? 'input-error' : ''}
            />
            {errors.position && <div className="field-error">{errors.position}</div>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="salary">Salary: <span className="required">*</span></label>
            <input
              type="number"
              id="salary"
              name="salary"
              value={formData.salary}
              onChange={handleChange}
              placeholder="Salary"
              disabled={loading}
              className={errors.salary ? 'input-error' : ''}
              step="0.01"
              min="0"
            />
            {errors.salary && <div className="field-error">{errors.salary}</div>}
          </div>
          <div className="form-group">
            <label htmlFor="date_of_joining">Date of Joining: <span className="required">*</span></label>
            <input
              type="date"
              id="date_of_joining"
              name="date_of_joining"
              value={formData.date_of_joining}
              onChange={handleChange}
              disabled={loading}
              className={errors.date_of_joining ? 'input-error' : ''}
            />
            {errors.date_of_joining && <div className="field-error">{errors.date_of_joining}</div>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="department">Department: <span className="required">*</span></label>
          <input
            type="text"
            id="department"
            name="department"
            value={formData.department}
            onChange={handleChange}
            placeholder="Department"
            disabled={loading}
            className={errors.department ? 'input-error' : ''}
          />
          {errors.department && <div className="field-error">{errors.department}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="profile_picture">Profile Picture:</label>
          <input
            type="file"
            id="profile_picture"
            accept="image/*"
            onChange={handleFileChange}
            disabled={loading}
          />
          <small>Max 5MB, formats: JPG, PNG, GIF, WebP</small>
          {preview && (
            <div className="image-preview">
              <p>Preview:</p>
              <img src={preview} alt="Preview" />
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Creating...' : 'Create Employee'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/employees')}
            className="btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
