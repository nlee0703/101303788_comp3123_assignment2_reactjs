const { matchedData } = require('express-validator');
const Employee = require('../models/Employee');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const { pictureUrl, deletePicture } = require('../middleware/upload');

// Ownership rule: every query below filters on BOTH the employee id AND
// user: req.user.id (the id from the verified JWT). A user can therefore never
// read, change, delete or search another user's employees.

// Called when the owner-filtered query found nothing: tells apart
// "no such employee" (404) from "it exists but belongs to someone else" (403).
async function notFoundOrForbidden(eid, req, action) {
    const exists = await Employee.exists({ _id: eid });
    if (exists) {
        logger.warn('Authorization failed: employee belongs to another user', { action, employee_id: eid, user_id: req.user.id });
        return new AppError(403, 'You do not have permission to access this employee');
    }
    return new AppError(404, `Employee not found with id ${eid}`);
}

// Escapes regex special characters so search text is matched literally
function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/v1/emp/employees
async function listEmployees(req, res) {
    const employees = await Employee.find({ user: req.user.id }).sort({ created_at: -1 });
    res.status(200).json({ status: true, count: employees.length, employees });
}

// GET /api/v1/emp/employees/search?department=...&position=...
async function searchEmployees(req, res) {
    const { department, position } = matchedData(req, { locations: ['query'] });

    // Always limited to the logged-in user's employees
    const filter = { user: req.user.id };
    // Case-insensitive, partial match
    if (department) filter.department = { $regex: escapeRegex(department), $options: 'i' };
    if (position) filter.position = { $regex: escapeRegex(position), $options: 'i' };

    const employees = await Employee.find(filter).sort({ created_at: -1 });
    res.status(200).json({ status: true, count: employees.length, employees });
}

// POST /api/v1/emp/employees  (JSON or multipart/form-data with profile_picture)
async function createEmployee(req, res) {
    const data = { ...req.body, user: req.user.id }; // owner comes from the token
    if (req.file) data.profile_picture = pictureUrl(req.file);

    const employee = await Employee.create(data);
    logger.info('Employee created', { employee_id: employee._id.toString(), user_id: req.user.id, picture: Boolean(req.file) });

    res.status(201).json({
        status: true,
        message: 'Employee created successfully.',
        employee_id: employee._id,
        employee
    });
}

// GET /api/v1/emp/employees/:eid
async function getEmployee(req, res) {
    const { eid } = req.params;
    const employee = await Employee.findOne({ _id: eid, user: req.user.id });
    if (!employee) throw await notFoundOrForbidden(eid, req, 'read');

    res.status(200).json({ status: true, employee });
}

// PUT /api/v1/emp/employees/:eid  (JSON or multipart/form-data with profile_picture)
async function updateEmployee(req, res) {
    const { eid } = req.params;
    const employee = await Employee.findOne({ _id: eid, user: req.user.id });
    if (!employee) throw await notFoundOrForbidden(eid, req, 'update');

    const oldPicture = employee.profile_picture;
    employee.set(req.body);
    if (req.file) employee.profile_picture = pictureUrl(req.file);
    await employee.save();

    // The new picture replaced the old one, so the old file is removed
    if (req.file && oldPicture) deletePicture(oldPicture);

    logger.info('Employee updated', { employee_id: eid, user_id: req.user.id, fields: Object.keys(req.body), picture: Boolean(req.file) });
    res.status(200).json({ status: true, message: 'Employee details updated successfully.', employee });
}

// DELETE /api/v1/emp/employees?eid=xxx
async function deleteEmployee(req, res) {
    const { eid } = req.query;
    const employee = await Employee.findOneAndDelete({ _id: eid, user: req.user.id });
    if (!employee) throw await notFoundOrForbidden(eid, req, 'delete');

    deletePicture(employee.profile_picture);
    logger.info('Employee deleted', { employee_id: eid, user_id: req.user.id });
    // 204 No Content: success with an empty body
    res.status(204).end();
}

module.exports = { listEmployees, searchEmployees, createEmployee, getEmployee, updateEmployee, deleteEmployee };
