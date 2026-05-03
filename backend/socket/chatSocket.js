// Real-time support chat via Socket.io
// Rooms: 'support:{userId}' — customer + assigned agent
module.exports = (io) => {
  const activeRooms = new Map(); // userId -> agentSocketId

  io.on('connection', (socket) => {
    const { userId, role } = socket.handshake.auth;

    // ─── Customer events ───────────────────────────────────────────────────
    socket.on('customer:join_support', () => {
      const room = `support:${userId}`;
      socket.join(room);
      // Notify admins of new support request
      io.to('admins').emit('admin:new_support_request', {
        userId, socketId: socket.id, timestamp: new Date().toISOString(),
      });
    });

    socket.on('customer:message', ({ message }) => {
      const room = `support:${userId}`;
      io.to(room).emit('chat:message', {
        from: 'customer', userId, message,
        timestamp: new Date().toISOString(),
      });
    });

    // ─── Agent events ──────────────────────────────────────────────────────
    socket.on('agent:join_admins', () => {
      if (role === 'admin' || role === 'superadmin') {
        socket.join('admins');
      }
    });

    socket.on('agent:accept_support', ({ customerId }) => {
      const room = `support:${customerId}`;
      socket.join(room);
      activeRooms.set(customerId, socket.id);
      io.to(room).emit('chat:agent_joined', {
        agentId: socket.id, timestamp: new Date().toISOString(),
      });
    });

    socket.on('agent:message', ({ customerId, message }) => {
      const room = `support:${customerId}`;
      io.to(room).emit('chat:message', {
        from: 'agent', agentId: socket.id, message,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('agent:close_support', ({ customerId }) => {
      const room = `support:${customerId}`;
      io.to(room).emit('chat:closed', { timestamp: new Date().toISOString() });
      activeRooms.delete(customerId);
    });

    // ─── WebRTC signalling ─────────────────────────────────────────────────
    socket.on('webrtc:offer', ({ to, offer }) => {
      socket.to(to).emit('webrtc:offer', { from: socket.id, offer });
    });
    socket.on('webrtc:answer', ({ to, answer }) => {
      socket.to(to).emit('webrtc:answer', { from: socket.id, answer });
    });
    socket.on('webrtc:ice_candidate', ({ to, candidate }) => {
      socket.to(to).emit('webrtc:ice_candidate', { from: socket.id, candidate });
    });

    // ─── Disconnect ────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      if (role === 'customer') {
        io.to('admins').emit('admin:customer_disconnected', { userId });
      }
    });
  });
};
