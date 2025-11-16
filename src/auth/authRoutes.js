const { Router } = require('express');
const jwt = require('jsonwebtoken');
const passport = require('../config/passport');

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${FRONTEND_URL}/login?error=google` }),
  (req, res) => {
    const user = req.user;
    const token = jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    const redirectUrl = `${FRONTEND_URL}/login?token=${encodeURIComponent(token)}`;
    res.redirect(302, redirectUrl);
  }
);

module.exports = router;



