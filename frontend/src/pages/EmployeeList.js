import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { employeeAPI } from '../api';
import { useToast } from '../hooks/useToast';
import '../styles/EmployeeList.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith('http')) return imagePath;
  return `${API_URL}${imagePath}`;
};

export default function EmployeeList() {
  const navigate = useNavigate();
  const { error: showError } = useToast();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState({
    department: '',
    position: ''
  });
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const debounceTimerRef = useRef(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    fetchEmployees();
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const hasSearchInput = searchParams.department.trim() || searchParams.position.trim();

    if (hasSearchInput) {
      setIsSearchActive(true);
      debounceTimerRef.current = setTimeout(() => {
        performSearch();
      }, 500);
    } else {
      setIsSearchActive(false);
      fetchEmployees();
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchParams]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await employeeAPI.getAll();
      setEmployees(Array.isArray(data) ? data : data.employee || []);
    } catch (err) {
      showError(err.message);
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  const performSearch = async () => {
    try {
      setLoading(true);
      const data = await employeeAPI.search(searchParams);
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      showError(err.message);
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({ ...prev, [name]: value }));
  };

  const confirmDelete = (employeeId, name) => {
    setDeleteConfirm({ id: employeeId, name });
  };

  const handleDelete = async (employeeId) => {
    setDeleting(employeeId);
    try {
      await employeeAPI.delete(employeeId);
      setEmployees(prev => prev.filter(emp => emp._id !== employeeId));
      setDeleteConfirm(null);
    } catch (err) {
      showError(err.message);
      setDeleting(null);
    }
  };

  const handleClearSearch = () => {
    setSearchParams({ department: '', position: '' });
    setIsSearchActive(false);
  };

  if (loading && employees.length === 0) {
    return (
      <div className="employee-list-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading employees...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="employee-list-container">
      <div className="employee-header">
        <h1>Employees</h1>
        <Link to="/employees/add" className="btn-primary">
          + Add Employee
        </Link>
      </div>

      <div className="search-box">
        <div className="search-header">
          <h3>Search Employees</h3>
          {isSearchActive && (
            <span className="search-status">
              <span className="search-indicator">●</span> Search Active
            </span>
          )}
        </div>
        <div className="search-row">
          <input
            type="text"
            name="department"
            value={searchParams.department}
            onChange={handleSearchChange}
            placeholder="Search by department..."
            disabled={loading}
          />
          <input
            type="text"
            name="position"
            value={searchParams.position}
            onChange={handleSearchChange}
            placeholder="Search by position..."
            disabled={loading}
          />
          <button
            type="button"
            className="btn-secondary"
            onClick={handleClearSearch}
            disabled={loading || (!searchParams.department.trim() && !searchParams.position.trim())}
          >
            Clear Search
          </button>
        </div>
        <small className="search-hint">Results update automatically as you type (500ms delay)</small>
      </div>

      {employees.length === 0 && !loading ? (
        <div className="no-employees">
          <p>
            {isSearchActive
              ? 'No employees match your search criteria'
              : 'No employees yet'}
          </p>
          <p>
            {isSearchActive
              ? 'Try different search terms'
              : 'Start by adding your first employee!'}
          </p>
          {!isSearchActive && (
            <Link to="/employees/add" className="btn-primary">
              Add Employee
            </Link>
          )}
        </div>
      ) : (
        <div className="table-container">
          <table className="employee-table">
            <thead>
              <tr>
                <th>Picture</th>
                <th>Name</th>
                <th>Position</th>
                <th>Department</th>
                <th>Salary</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id}>
                  <td className="picture-cell">
                    {emp.profile_picture ? (
                      <img
                        src={getImageUrl(emp.profile_picture)}
                        alt={emp.first_name}
                        className="employee-thumbnail"
                      />
                    ) : (
                      <div className="no-picture">No image</div>
                    )}
                  </td>
                  <td>{emp.first_name} {emp.last_name}</td>
                  <td>{emp.position}</td>
                  <td>{emp.department}</td>
                  <td className="salary-cell">${Number(emp.salary).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  <td className="actions">
                    <Link
                      to={`/employees/${emp._id}`}
                      className="btn-link btn-view"
                    >
                      View
                    </Link>
                    <Link
                      to={`/employees/${emp._id}/edit`}
                      className="btn-link btn-edit"
                    >
                      Edit
                    </Link>
                    <button
                      className="btn-link btn-delete"
                      onClick={() => confirmDelete(emp._id, `${emp.first_name} ${emp.last_name}`)}
                      disabled={deleting === emp._id}
                    >
                      {deleting === emp._id ? 'Deleting...' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Confirm Delete</h2>
            <p>Are you sure you want to delete <strong>{deleteConfirm.name}</strong>?</p>
            <p className="warning-text">This action cannot be undone.</p>
            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setDeleteConfirm(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="btn-danger"
                onClick={() => handleDelete(deleteConfirm.id)}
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
