const express = require('express');
const { ensureTeacher, ensureStudent } = require('../middleware/auth');
const Grade = require('../models/Grade');
const Student = require('../models/Student');

const router = express.Router();

// Add grade (teacher)
router.get('/add', ensureTeacher, async (req, res) => {
  try {
    const students = await Student.getAll();
    res.render('grades/add', { students });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load form' });
  }
});

router.post('/add', ensureTeacher, async (req, res) => {
  const { studentId, subject, marks } = req.body;
  
  if (!studentId || !subject || !marks) {
    const students = await Student.getAll();
    return res.render('grades/add', { students, error: 'All fields are required' });
  }
  
  try {
    await Grade.add(studentId, subject, marks);
    res.redirect('/grades');
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to add grade' });
  }
});

// List all grades (teacher)
router.get('/', ensureTeacher, async (req, res) => {
  try {
    const grades = await Grade.getAll();
    const students = await Student.getAll();
    
    const gradesWithStudent = grades.map(g => {
      const student = students.find(s => s.id === g.studentId);
      return { ...g, studentName: student ? student.name : 'Unknown' };
    });
    
    res.render('grades/list', { grades: gradesWithStudent });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load grades' });
  }
});

// My grades (student)
router.get('/my', ensureStudent, async (req, res) => {
  try {
    const studentId = req.session.user.id;
    const grades = await Grade.getByStudent(studentId);
    res.render('grades/my', { grades });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load grades' });
  }
});

// Delete grade (teacher)
router.post('/:id/delete', ensureTeacher, async (req, res) => {
  try {
    await Grade.delete(req.params.id);
    res.redirect('/grades');
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to delete grade' });
  }
});

module.exports = router;
