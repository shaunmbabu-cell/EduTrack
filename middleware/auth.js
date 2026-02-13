// Check if user is authenticated
function ensureAuth(req, res, next) {
  if (!req.session.user) {
    return res.status(401).render('login', { error: 'Please log in first' });
  }
  res.locals.currentUser = req.session.user;
  next();
}

// Check if user is a teacher
function ensureTeacher(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'teacher') {
    return res.status(403).render('error', { error: 'Only teachers can access this' });
  }
  res.locals.currentUser = req.session.user;
  next();
}

// Check if user is a student
function ensureStudent(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'student') {
    return res.status(403).render('error', { error: 'Only students can access this' });
  }
  res.locals.currentUser = req.session.user;
  next();
}

// Make current user available in all templates
function setCurrentUser(req, res, next) {
  res.locals.currentUser = req.session.user || null;
  next();
}

module.exports = {
  ensureAuth,
  ensureTeacher,
  ensureStudent,
  setCurrentUser
};
