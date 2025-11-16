require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { json } = require('express');
const whiskyRouter = require('./routes/whiskyRoutes');
const authRouter = require('./auth/authRoutes');
const { configurePassport } = require('./config/passport');
const passport = require('./config/passport');
const logRouter = require('./routes/logRoutes');
const aiRouter = require('./routes/aiRoutes');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(json());
configurePassport();
app.use(passport.initialize());

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/whiskies', whiskyRouter);
app.use('/auth', authRouter);
app.use('/api/logs', logRouter);
app.use('/api/ai', aiRouter);

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});


