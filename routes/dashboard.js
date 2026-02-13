const express = require('express');
const { ensureTeacher, ensureStudent } = require('../middleware/auth');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Grade = require('../models/Grade');

const router = express.Router();

// Teacher dashboard
router.get('/teacher', ensureTeacher, async (req, res) => {
  try {
    const studentCount = (await Student.getAll()).length;
    const pendingLeaves = (await Leave.getPending()).length;
    const totalGrades = (await Grade.getAll()).length;
    
    res.render('dashboard_teacher', {
      studentCount,
      pendingLeaves,
      totalGrades
    });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load dashboard' });
  }
});

// Student dashboard
router.get('/student', ensureStudent, async (req, res) => {
  try {
    const studentId = req.session.user.id;
    const attendance = await Attendance.getByStudent(studentId);
    const leaves = await Leave.getByStudent(studentId);
    const grades = await Grade.getByStudent(studentId);
    
    const presentDays = attendance.filter(a => a.status === 'present').length;
    const absentDays = attendance.filter(a => a.status === 'absent').length;
    
    res.render('dashboard_student', {
      presentDays,
      absentDays,
      leaveCount: leaves.length,
      gradeCount: grades.length
    });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load dashboard' });
  }
});

module.exports = router;
