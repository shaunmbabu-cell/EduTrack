const express = require('express');
const { ensureTeacher, ensureStudent, ensureAuth } = require('../middleware/auth');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

const router = express.Router();

// Mark attendance (teacher)
router.get('/mark', ensureTeacher, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const date = req.query.date || today;
    const students = await Student.getAll();
    res.render('attendance/mark', { date, students });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load attendance page' });
  }
});

router.post('/mark', ensureTeacher, async (req, res) => {
  const { date, studentId, status } = req.body;
  
  try {
    await Attendance.mark(studentId, date, status);
    res.redirect(`/attendance/mark?date=${date}`);
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to mark attendance' });
  }
});

// View my attendance (student)
router.get('/my', ensureStudent, async (req, res) => {
  try {
    const studentId = req.session.user.id;
    const records = await Attendance.getByStudent(studentId);
    const presentDays = records.filter(r => r.status === 'present').length;
    const absentDays = records.filter(r => r.status === 'absent').length;
    const total = records.length;
    const percentage = total > 0 ? ((presentDays / total) * 100).toFixed(1) : 0;
    
    res.render('attendance/my', {
      records,
      stats: { presentDays, absentDays, total, percentage }
    });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load attendance' });
  }
});

module.exports = router;
