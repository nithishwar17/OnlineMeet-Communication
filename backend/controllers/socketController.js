const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join a specific room
    socket.on('join-room', (roomId, userId) => {
      socket.join(roomId);
      console.log(`Socket ${socket.id} (User: ${userId}) joined room: ${roomId}`);
      
      // Notify others in the room
      socket.to(roomId).emit('user-connected', userId, socket.id);

      socket.on('disconnect', () => {
        console.log(`Socket ${socket.id} disconnected`);
        socket.to(roomId).emit('user-disconnected', userId, socket.id);
      });
    });

    // WebRTC Signaling: Offer
    socket.on('offer', (payload) => {
      io.to(payload.target).emit('offer', payload);
    });

    // WebRTC Signaling: Answer
    socket.on('answer', (payload) => {
      io.to(payload.target).emit('answer', payload);
    });

    // WebRTC Signaling: ICE Candidate
    socket.on('ice-candidate', (incoming) => {
      io.to(incoming.target).emit('ice-candidate', incoming.candidate);
    });
  });
};

module.exports = socketHandler;
