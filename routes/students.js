const express = require('express');
const { ensureTeacher } = require('../middleware/auth');
const Student = require('../models/Student');

const router = express.Router();

// List all students
router.get('/', ensureTeacher, async (req, res) => {
  try {
    const q = req.query.q || '';
    const students = await Student.getAll(q);
    res.render('students/index', { students, q });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load students' });
  }
});

// New student form
router.get('/new', ensureTeacher, (req, res) => {
  res.render('students/new');
});

// Create student
router.post('/', ensureTeacher, async (req, res) => {
  const { name, email, course, year } = req.body;
  
  if (!name || !email || !course || !year) {
    return res.render('students/new', { error: 'All fields are required' });
  }
  
  try {
    await Student.create({ name, email, course, year });
    res.redirect('/students');
  } catch (err) {
    res.render('students/new', { error: 'Failed to create student' });
  }
});

// Get student by ID
router.get('/:id', ensureTeacher, async (req, res) => {
  try {
    const student = await Student.getById(req.params.id);
    if (!student) {
      return res.status(404).render('error', { error: 'Student not found' });
    }
    res.render('students/show', { student });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load student' });
  }
});

// Edit student form
router.get('/:id/edit', ensureTeacher, async (req, res) => {
  try {
    const student = await Student.getById(req.params.id);
    if (!student) {
      return res.status(404).render('error', { error: 'Student not found' });
    }
    res.render('students/edit', { student });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load student' });
  }
});

// Update student
router.post('/:id/update', ensureTeacher, async (req, res) => {
  const { name, email, course, year } = req.body;
  
  if (!name || !email || !course || !year) {
    return res.render('students/edit', { error: 'All fields are required' });
  }
  
  try {
    await Student.update(req.params.id, { name, email, course, year });
    res.redirect(`/students/${req.params.id}`);
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to update student' });
  }
});

// Delete student
router.post('/:id/delete', ensureTeacher, async (req, res) => {
  try {
    await Student.delete(req.params.id);
    res.redirect('/students');
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to delete student' });
  }
});

module.exports = router;
