const express = require('express');
const { ensureTeacher, ensureAuth } = require('../middleware/auth');
const Schedule = require('../models/Schedule');

const router = express.Router();

// Add schedule (teacher)
router.get('/add', ensureTeacher, (req, res) => {
  const days = Schedule.getDaysOfWeek();
  res.render('schedules/add', { days });
});

router.post('/add', ensureTeacher, async (req, res) => {
  const { day, time, subject, room } = req.body;
  
  if (!day || !time || !subject || !room) {
    const days = Schedule.getDaysOfWeek();
    return res.render('schedules/add', { days, error: 'All fields are required' });
  }
  
  try {
    await Schedule.add(day, time, subject, room);
    res.redirect('/schedules/view');
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to add schedule' });
  }
});

// View schedule
router.get('/view', ensureAuth, async (req, res) => {
  try {
    const schedules = await Schedule.getAll();
    const days = Schedule.getDaysOfWeek();
    
    const schedule = {};
    days.forEach(day => {
      schedule[day] = schedules.filter(s => s.day === day).sort((a, b) => a.time.localeCompare(b.time));
    });
    
    res.render('schedules/view', { schedule, days });
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to load schedule' });
  }
});

// Delete schedule (teacher)
router.post('/:id/delete', ensureTeacher, async (req, res) => {
  try {
    await Schedule.delete(req.params.id);
    res.redirect('/schedules/view');
  } catch (err) {
    res.status(500).render('error', { error: 'Failed to delete schedule' });
  }
});

module.exports = router;
