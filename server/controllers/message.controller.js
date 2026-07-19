const Message = require('../models/Message');

// Send a message
exports.sendMessage = async (req, res) => {
  try {
    const { bookingId, receiverId, text } = req.body;
    const senderId = req.user._id;

    if (!bookingId || !receiverId || !text) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const message = await Message.create({
      bookingId,
      senderId,
      receiverId,
      text
    });

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error sending message' });
  }
};

// Get messages for a booking
exports.getMessages = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const messages = await Message.find({ bookingId })
      .populate('senderId', 'name role')
      .populate('receiverId', 'name role')
      .sort('createdAt');

    res.status(200).json({ success: true, data: messages });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error fetching messages' });
  }
};
