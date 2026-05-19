const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const generateKeys = require('./utils/keyGenerator');
const authRoutes = require('./routes/authRoutes');

dotenv.config();

// Ensure RS256 keys exist
generateKeys();

const app = express();
const server = http.createServer(app);

// Temporary standard socket.io config without Redis for simple bootstrap
// Will be upgraded to Redis in Phase 2
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const socketHandler = require('./controllers/socketController');
socketHandler(io);

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
