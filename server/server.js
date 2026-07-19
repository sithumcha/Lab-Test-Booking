const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const mongoose = require('mongoose');

// Load environment variables
dotenv.config();

// Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/lab_test_booking';
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connection successful.'))
  .catch((err) => console.error('MongoDB connection failed:', err.message));

// Import routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const labRoutes = require('./routes/lab.routes');
const testRoutes = require('./routes/test.routes');
const bookingRoutes = require('./routes/booking.routes');
const resultRoutes = require('./routes/result.routes');
const paymentRoutes = require('./routes/payment.routes');
const reviewRoutes = require('./routes/review.routes');
const payoutRoutes = require('./routes/payout.routes');
const adminRoutes = require('./routes/admin.routes');
const chatRoutes = require('./routes/chat.routes');
const notificationRoutes = require('./routes/notification.routes');
const doctorRoutes = require('./routes/doctor.routes');
const aiRoutes = require('./routes/ai.routes');
const messageRoutes = require('./routes/message.routes');

// Import middlewares
const { errorHandler } = require('./middleware/errorHandler');
const registerTrackingSocket = require('./sockets/tracking.socket');
const registerChatSocket = require('./sockets/chat.socket');
// Initialize Express App
const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = socketio(server, {
  cors: {
    origin: '*', // Allow all origins for dev simplicity
    methods: ['GET', 'POST']
  }
});

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve local upload files statically (for offline/local fallback storage)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Register Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/labs', labRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/payouts', payoutRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/messages', messageRoutes);

// Base route for health check
app.get('/', (req, res) => {
  res.json({ status: 'healthy', service: 'Lab Test Booking Platform API Server' });
});

// Socket registration
registerTrackingSocket(io);
registerChatSocket(io);

// Global Error Handler middleware
app.use(errorHandler);

// Listen
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});
