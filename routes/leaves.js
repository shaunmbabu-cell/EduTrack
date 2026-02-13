const express = require('express');
const { ensureTeacher, ensureStudent, ensureAuth } = require('../middleware/auth');
const Leave = require('../models/Leave');
const Student = require('../models/Student');

const router = express.Router();

// Apply leave (student)
router.get('/apply', ensureStudent, (req, res) => {
  res.render('leaves/apply');
});

router.post('/apply', ensureStudent, async (req, res) => {
  const { startDate, endDate, reason } = req.body;
  const studentId = req.session.user.id;
  
  if (!startDate || !endDate || !reason) {
    return res.render('leaves/apply', { error: 'All fields are required' });
  }
  
  try {
    await Leave.apply(studentId, startDate, endDate, reason);
    res.redirect('/leaves/my');
  } catch (err) {
    res.render('leaves/apply', { error: 'Failed to apply for leave' });
  }
});

// My leave applications (student)
router.get('/my', ensureStudent, async (req, res) => {
  try {
    const studentId = req.session.user.id;
    const leaves = await Leave.getByStudent(studentId);
    res.render('leaves/my', { leaves });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load leaves' });
  }
});

// Leave requests (teacher)
router.get('/requests', ensureTeacher, async (req, res) => {
  try {
    const leaves = await Leave.getPending();
    const students = await Student.getAll();
    
    const requests = leaves.map(leave => {
      const student = students.find(s => s.id === leave.studentId);
      return { ...leave, studentName: student ? student.name : 'Unknown' };
    });
    
    res.render('leaves/requests', { requests });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load requests' });
  }
});

// Update leave status (teacher)
router.post('/:id/status', ensureTeacher, async (req, res) => {
  const { status } = req.body;
  
  try {
    await Leave.updateStatus(req.params.id, status);
    res.redirect('/leaves/requests');
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to update status' });
  }
});

module.exports = router;
