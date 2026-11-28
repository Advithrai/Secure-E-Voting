require('dotenv').config();
// Set development environment if not specified
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'development';
}
const express = require('express');
const path = require('path');
const cors = require('cors');
const connectDB = require('./config/database');
const { initResultScheduler } = require('./jobs/resultScheduler');
const {
  authLimiter,
  voteLimiter,
  generalLimiter,
  speedLimiter,
  securityHeaders
} = require('./middleware/security');
const authRoutes = require('./routes/auth');
const candidateRoutes = require('./routes/candidates');
const adminRoutes = require('./routes/admin');
const adminAuthRoutes = require('./routes/adminAuth');
const electionRoutes = require('./routes/elections');
const auditRoutes = require('./routes/audit');
const superAdminRoutes = require('./routes/superAdmin');
const commentRoutes = require('./routes/comments');

const app = express();
connectDB();

// Security middleware
app.use(securityHeaders);
app.use(generalLimiter);
app.use(speedLimiter);

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((u) => u.trim()) : [])
];
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin-auth', adminAuthRoutes);
app.use('/api/elections', electionRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/super-admin', superAdminRoutes);
app.use('/api/comments', commentRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  console.log(`Rate limiting: ${process.env.NODE_ENV === 'development' ? 'DISABLED' : 'ENABLED'}`);
  initResultScheduler();
});