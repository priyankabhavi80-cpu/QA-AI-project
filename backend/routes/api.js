const express = require('express');
const router = express.Router();
const jiraFetchController = require('../controllers/jiraFetchController');
const jiraBugController = require('../controllers/jiraBugController');
const generateController = require('../controllers/generateController');

// Jira Fetch API
router.get('/jira/:ticketId', jiraFetchController.fetchTicket);

// Jira Create Bug API
router.post('/jira/create-defect', jiraBugController.createBug);

// Generation API
router.post('/generate', generateController.generate);

module.exports = router;
