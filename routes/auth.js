const express = require('express');
const User = require('../models/User');

const router = express.Router();

// Login page
router.get('/', (req, res) => {
  res.render('login', { error: null });
});

// Process login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const user = await User.verify(email, password);
    if (!user) {
      return res.render('login', { error: 'Invalid email or password' });
    }
    
    req.session.user = {
      id: user.id,
      email: user.email,
      role: user.role
    };
    
    res.redirect(user.role === 'teacher' ? '/dashboard/teacher' : '/dashboard/student');
  } catch (err) {
    res.render('login', { error: 'Login failed. Please try again.' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/auth');
});

module.exports = router;
