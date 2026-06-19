const Message = require('../models/Message');
const Notification = require('../models/Notification');
const User = require('../models/User');

const registerChatSocket = (io) => {
  const chatNamespace = io.of('/chat');

  chatNamespace.on('connection', (socket) => {
    console.log('User connected to chat socket:', socket.id);

    // Join a private room for two users
    socket.on('join_chat', ({ userId, partnerId }) => {
      // Create a deterministic room name
      const room = [userId, partnerId].sort().join('_');
      socket.join(room);
      console.log(`Socket ${socket.id} joined room ${room}`);
    });

    // Join a global room to receive notifications anywhere
    socket.on('join_global', (userId) => {
      const globalRoom = `global_${userId}`;
      socket.join(globalRoom);
      console.log(`Socket ${socket.id} joined global room ${globalRoom}`);
    });

    // Handle sending a message
    socket.on('send_message', async (data) => {
      try {
        const { senderId, receiverId, text } = data;
        const room = [senderId, receiverId].sort().join('_');

        // Save to database
        const message = await Message.create({
          senderId,
          receiverId,
          text
        });

        // Get sender details for the notification text
        const senderUser = await User.findById(senderId).select('name');
        const senderName = senderUser ? senderUser.name : 'Someone';

        // Create notification
        const notification = await Notification.create({
          userId: receiverId,
          type: 'chat',
          content: `New message from ${senderName}: ${text.length > 30 ? text.substring(0, 30) + '...' : text}`,
          link: '/dashboard'
        });

        // Broadcast to the chat room (for the active LiveChatBox)
        socket.to(room).emit('receive_message', message);

        // Broadcast to the receiver's global room (for Toast notifications)
        socket.to(`global_${receiverId}`).emit('new_message_notification', { message, notification });
      } catch (err) {
        console.error('Chat send error:', err);
      }
    });

    socket.on('disconnect', () => {
      console.log('User disconnected from chat:', socket.id);
    });
  });
};

module.exports = registerChatSocket;
