const Employee = require('../models/Employee');
const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const { deleteFile, getUploadPath } = require('../middleware/uploadMiddleware');
const { logger } = require('../utils/logger');

// #3: GET /api/v1/emp/employees (Status: 200)
// Get employees owned by the authenticated user
exports.getAllEmployees = async (req, res) => {
  try {
    logger.info('Fetching all employees', { userId: req.user.id });
    const employees = await Employee.find({ user: req.user.id });
    logger.info('Employees fetched successfully', { userId: req.user.id, count: employees.length });
    return res.status(200).json(employees);
  } catch (error) {
    logger.error('Error fetching employees', { userId: req.user.id, error: error.message });
    return res.status(500).json({
      status: false,
      message: error.message || 'Error retrieving employees'
    });
  }
};

// #4: POST /api/v1/emp/employees (Status: 201)
// Create an employee for the authenticated user
exports.createEmployee = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (req.file) deleteFile(req.file.filename);
      logger.warn('Employee creation validation failed', { userId: req.user.id, errors: errors.array() });
      return res.status(400).json({
        status: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      first_name,
      last_name,
      email,
      position,
      salary,
      date_of_joining,
      department
    } = req.body;

    logger.info('Creating new employee', {
      userId: req.user.id,
      name: `${first_name} ${last_name}`,
      email,
      position,
      department,
      hasProfilePicture: !!req.file
    });

    const employeeData = {
      first_name,
      last_name,
      email,
      position,
      salary,
      date_of_joining,
      department,
      user: req.user.id
    };

    if (req.file) {
      employeeData.profile_picture = getUploadPath(req.file.filename);
    }

    const newEmployee = await Employee.create(employeeData);
    logger.info('Employee created successfully', {
      userId: req.user.id,
      employeeId: newEmployee._id,
      name: `${newEmployee.first_name} ${newEmployee.last_name}`
    });

    return res.status(201).json({
      message: 'Employee created successfully.',
      employee_id: newEmployee._id,
      employee: newEmployee
    });
  } catch (error) {
    if (req.file) deleteFile(req.file.filename);
    logger.error('Error creating employee', { userId: req.user.id, error: error.message });
    return res.status(500).json({
      status: false,
      message: error.message || 'Error creating employee'
    });
  }
};

// #5: GET /api/v1/emp/employees/:eid (Status: 200)
// Get an employee owned by the authenticated user
exports.getEmployeeById = async (req, res) => {
  try {
    const { eid } = req.params;

    if (!mongoose.Types.ObjectId.isValid(eid)) {
      logger.warn('Invalid employee ID format', { userId: req.user.id, employeeId: eid });
      return res.status(400).json({
        status: false,
        message: 'Invalid employee ID format'
      });
    }

    logger.info('Fetching employee by ID', { userId: req.user.id, employeeId: eid });

    // Must match BOTH employee ID and the logged-in user's ID
    const employee = await Employee.findOne({
      _id: eid,
      user: req.user.id
    });

    if (!employee) {
      logger.warn('Employee not found or no permission', { userId: req.user.id, employeeId: eid });
      return res.status(404).json({
        status: false,
        message: 'Employee not found or you do not have permission to view it'
      });
    }

    logger.info('Employee fetched successfully', {
      userId: req.user.id,
      employeeId: eid,
      name: `${employee.first_name} ${employee.last_name}`
    });

    return res.status(200).json(employee);
  } catch (error) {
    logger.error('Error fetching employee', { userId: req.user.id, employeeId: req.params.eid, error: error.message });
    return res.status(500).json({
      status: false,
      message: error.message || 'Error retrieving employee'
    });
  }
};

// #6: PUT /api/v1/emp/employees/:eid (Status: 200)
// Update an employee owned by the authenticated user
exports.updateEmployee = async (req, res) => {
  try {
    const { eid } = req.params;

    if (!mongoose.Types.ObjectId.isValid(eid)) {
      if (req.file) deleteFile(req.file.filename);
      logger.warn('Invalid employee ID format for update', { userId: req.user.id, employeeId: eid });
      return res.status(400).json({
        status: false,
        message: 'Invalid employee ID format'
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (req.file) deleteFile(req.file.filename);
      logger.warn('Employee update validation failed', { userId: req.user.id, employeeId: eid, errors: errors.array() });
      return res.status(400).json({
        status: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    logger.info('Updating employee', {
      userId: req.user.id,
      employeeId: eid,
      hasProfilePicture: !!req.file
    });

    const updateData = { ...req.body };
    delete updateData.user;
    delete updateData._id;

    if (req.file) {
      const employee = await Employee.findOne({ _id: eid, user: req.user.id });
      if (employee && employee.profile_picture) {
        deleteFile(employee.profile_picture);
      }
      updateData.profile_picture = getUploadPath(req.file.filename);
    }

    const updatedEmployee = await Employee.findOneAndUpdate(
      { _id: eid, user: req.user.id },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedEmployee) {
      if (req.file) deleteFile(req.file.filename);
      logger.warn('Employee not found or no permission for update', { userId: req.user.id, employeeId: eid });
      return res.status(404).json({
        status: false,
        message: 'Employee not found or you do not have permission to update it'
      });
    }

    logger.info('Employee updated successfully', {
      userId: req.user.id,
      employeeId: eid,
      name: `${updatedEmployee.first_name} ${updatedEmployee.last_name}`
    });

    return res.status(200).json({
      message: 'Employee details updated successfully.',
      employee: updatedEmployee
    });
  } catch (error) {
    if (req.file) deleteFile(req.file.filename);
    logger.error('Error updating employee', { userId: req.user.id, employeeId: req.params.eid, error: error.message });
    return res.status(500).json({
      status: false,
      message: error.message || 'Error updating employee'
    });
  }
};

// #7: DELETE /api/v1/emp/employees?eid=xxx (Status: 204)
// Delete an employee owned by the authenticated user
exports.deleteEmployee = async (req, res) => {
  try {
    const { eid } = req.query;

    if (!eid || !mongoose.Types.ObjectId.isValid(eid)) {
      logger.warn('Invalid employee ID for deletion', { userId: req.user.id, employeeId: eid });
      return res.status(400).json({
        status: false,
        message: 'Valid employee ID query parameter (?eid=xxx) is required'
      });
    }

    logger.info('Deleting employee', { userId: req.user.id, employeeId: eid });

    const deletedEmployee = await Employee.findOneAndDelete({
      _id: eid,
      user: req.user.id
    });

    if (!deletedEmployee) {
      logger.warn('Employee not found or no permission for deletion', { userId: req.user.id, employeeId: eid });
      return res.status(404).json({
        status: false,
        message: 'Employee not found or you do not have permission to delete it'
      });
    }

    if (deletedEmployee.profile_picture) {
      deleteFile(deletedEmployee.profile_picture);
    }

    logger.info('Employee deleted successfully', {
      userId: req.user.id,
      employeeId: eid,
      name: `${deletedEmployee.first_name} ${deletedEmployee.last_name}`
    });

    return res.status(204).send();
  } catch (error) {
    logger.error('Error deleting employee', { userId: req.user.id, employeeId: req.query.eid, error: error.message });
    return res.status(500).json({
      status: false,
      message: error.message || 'Error deleting employee'
    });
  }
};

// #8: GET /api/v1/emp/employees/search (Status: 200)
// Search employees by department or position
exports.searchEmployees = async (req, res) => {
  try {
    let { department, position } = req.query;

    logger.info('Searching employees', { userId: req.user.id, department, position });

    // Validate and sanitize query parameters
    if (department !== undefined) {
      if (typeof department !== 'string') {
        logger.warn('Invalid department parameter type', { userId: req.user.id, type: typeof department });
        return res.status(400).json({
          status: false,
          message: 'Invalid department parameter: must be a string'
        });
      }
      department = department.trim();
      if (department.length > 100) {
        logger.warn('Department parameter too long', { userId: req.user.id, length: department.length });
        return res.status(400).json({
          status: false,
          message: 'Invalid department parameter: must be 100 characters or less'
        });
      }
    }

    if (position !== undefined) {
      if (typeof position !== 'string') {
        logger.warn('Invalid position parameter type', { userId: req.user.id, type: typeof position });
        return res.status(400).json({
          status: false,
          message: 'Invalid position parameter: must be a string'
        });
      }
      position = position.trim();
      if (position.length > 100) {
        logger.warn('Position parameter too long', { userId: req.user.id, length: position.length });
        return res.status(400).json({
          status: false,
          message: 'Invalid position parameter: must be 100 characters or less'
        });
      }
    }

    const filter = { user: req.user.id };

    // Escape special regex characters to prevent ReDoS attacks
    const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    if (department && department.length > 0) {
      filter.department = { $regex: escapeRegex(department), $options: 'i' };
    }
    if (position && position.length > 0) {
      filter.position = { $regex: escapeRegex(position), $options: 'i' };
    }

    const employees = await Employee.find(filter);
    logger.info('Employee search completed', {
      userId: req.user.id,
      department,
      position,
      resultCount: employees.length
    });

    return res.status(200).json(employees);
  } catch (error) {
    logger.error('Error searching employees', { userId: req.user.id, error: error.message });
    return res.status(500).json({
      status: false,
      message: error.message || 'Error searching employees'
    });
  }
};