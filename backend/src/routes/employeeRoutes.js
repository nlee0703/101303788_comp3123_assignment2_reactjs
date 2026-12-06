const express = require('express');
const authenticate = require('../middleware/auth');
const { uploadPicture } = require('../middleware/upload');
const controller = require('../controllers/employeeController');
const {
    createEmployeeRules,
    updateEmployeeRules,
    eidParamRules,
    eidQueryRules,
    searchRules
} = require('../validators/employeeValidators');

const router = express.Router();

// Every employee route requires a valid JWT
router.use(authenticate);

router.get('/employees', controller.listEmployees);
// Must come before /employees/:eid, otherwise "search" would be treated as an eid
router.get('/employees/search', searchRules, controller.searchEmployees);
router.post('/employees', uploadPicture, createEmployeeRules, controller.createEmployee);
router.get('/employees/:eid', eidParamRules, controller.getEmployee);
router.put('/employees/:eid', uploadPicture, updateEmployeeRules, controller.updateEmployee);
router.delete('/employees', eidQueryRules, controller.deleteEmployee);

module.exports = router;
