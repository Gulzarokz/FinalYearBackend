import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { Server } from 'socket.io';
// Load environment variables
dotenv.config({ debug: false });

// // Route Imports
import donorRoutes from './routes/route.donor.js';
import dontationRoutes from './routes/route.donation.js';
import receiverRoutes from './routes/routes.receiver.js';
import trackingRoutes from './routes/route.tracking.js';
import connectDb from './config/Database.js';
import bodyParser from 'body-parser';
import { unifiedLogin } from './middleware/unifiedLogin.js';
import passAuth from './routes/route.auth.js';




const app = express();
const httpServer = createServer(app);

// Socket.IO setup with CORS
const io = new Server(httpServer, {
    cors: {
        origin: 'http://localhost:5173',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
        credentials: true
    }
});

// Middleware
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true // Allow cookies to be sent
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Parse cookies from requests
app.use(bodyParser.json())


// 

// // Socket.IO for Live Location Tracking
// const activeUsers = new Map(); // Store active user connections

// io.on('connection', (socket) => {
//     console.log('🔌 User connected:', socket.id);

//     // User joins tracking room
//     socket.on('join-tracking', ({ userId, userType }) => {
//         activeUsers.set(userId, { socketId: socket.id, userType });
//         socket.join(`user-${userId}`);
//         console.log(`👤 ${userType} ${userId} joined tracking`);
//     });

//     // Real-time location updates
//     socket.on('update-location', ({ userId, latitude, longitude }) => {
//         // Broadcast location to all other users
//         socket.broadcast.emit('location-updated', { userId, latitude, longitude });
//         console.log(`📍 Location updated for user ${userId}`);
//     });

//     // User disconnects
//     socket.on('disconnect', () => {
//         // Remove user from active users
//         for (let [userId, data] of activeUsers.entries()) {
//             if (data.socketId === socket.id) {
//                 activeUsers.delete(userId);
//                 console.log(`🔌 User ${userId} disconnected`);
//                 break;
//             }
//         }
//     });
// });

io.on('connection', (socket) => {
  console.log('🔌 User connected:', socket.id);

  // Store active users
  const activeUsers = new Map();

  // User joins tracking
  socket.on('join-tracking', ({ userId, userType }) => {
    if (!userId) return;

    activeUsers.set(userId, {
      socketId: socket.id,
      userType,
    });

    socket.join(`user-${userId}`);

    console.log(`👤 ${userType || 'User'} ${userId} joined tracking`);
  });

  // Real-time location update
  socket.on('update-location', ({ userId, latitude, longitude }) => {
    if (!userId || !latitude || !longitude) return;

    // Send location to ALL except sender
    socket.broadcast.emit('location-updated', {
      userId,
      latitude,
      longitude,
    });

    console.log(`📍 Location updated for user ${userId}`);
  });

  // On disconnect
  socket.on('disconnect', () => {
    for (let [userId, data] of activeUsers.entries()) {
      if (data.socketId === socket.id) {
        activeUsers.delete(userId);
        console.log(`❌ User ${userId} disconnected`);
        break;
      }
    }
  });
});


// Make Socket.IO instance accessible to routes
app.set('io', io);



// API Routes
app.use('/api/v1/donors', donorRoutes);
app.use('/api/v1/donations', dontationRoutes);
app.use('/api/v1/receivers', receiverRoutes);
app.use('/api/v1/tracking', trackingRoutes);
app.use('/api/v1/auth', unifiedLogin)
app.use('/api/v1/authPass', passAuth)


// Start Server
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
    connectDb();

    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 Socket.IO enabled for real-time tracking`);
});
