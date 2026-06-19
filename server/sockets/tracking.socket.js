const Agent = require('../models/Agent');
const Booking = require('../models/Booking');

/**
 * Socket.io events for tracking agent live location
 * @param {object} io Socket.io server instance
 */
const registerTrackingSocket = (io) => {
  // Store simulated agent movement intervals
  // Format: { [bookingId]: Timer }
  const activeSimulations = {};

  io.on('connection', (socket) => {
    console.log(`[SOCKET] Client connected: ${socket.id}`);

    // Patient joins tracking room for a specific booking
    socket.on('join-booking-tracking', async ({ bookingId }) => {
      if (!bookingId) return;
      socket.join(bookingId);
      console.log(`[SOCKET] Client ${socket.id} joined tracking room for booking: ${bookingId}`);

      // Return current coordinates if available immediately
      try {
        const booking = await Booking.findById(bookingId).populate('agentId');
        if (booking && booking.agentId) {
          socket.emit('agent-location-update', {
            bookingId,
            agentName: booking.agentId.name,
            agentPhone: booking.agentId.phone,
            lat: booking.agentId.currentLocation.lat,
            lng: booking.agentId.currentLocation.lng
          });

          // DEVELOPMENT MODE: Trigger simulated agent movement if not already running
          if (!activeSimulations[bookingId] && booking.bookingStatus === 'assigned') {
            console.log(`[SOCKET] Starting simulated agent movement for booking: ${bookingId}`);
            
            let currentLat = booking.agentId.currentLocation.lat;
            let currentLng = booking.agentId.currentLocation.lng;
            
            // Patient location is target
            const targetLat = booking.location?.lat || 6.9271;
            const targetLng = booking.location?.lng || 79.8612;

            let stepCount = 0;
            const maxSteps = 30; // 30 updates

            const intervalId = setInterval(async () => {
              stepCount++;
              
              // Move 1/30th closer to target on each tick
              currentLat += (targetLat - currentLat) / (maxSteps - stepCount + 1);
              currentLng += (targetLng - currentLng) / (maxSteps - stepCount + 1);

              // Update agent coordinates in database
              await Agent.findByIdAndUpdate(booking.agentId._id, {
                currentLocation: { lat: currentLat, lng: currentLng }
              });

              // Broadcast update
              io.to(bookingId).emit('agent-location-update', {
                bookingId,
                agentName: booking.agentId.name,
                agentPhone: booking.agentId.phone,
                lat: currentLat,
                lng: currentLng
              });

              // Check if arrived
              if (stepCount >= maxSteps || (Math.abs(currentLat - targetLat) < 0.0001 && Math.abs(currentLng - targetLng) < 0.0001)) {
                clearInterval(activeSimulations[bookingId]);
                delete activeSimulations[bookingId];
                console.log(`[SOCKET] Simulated agent has arrived at destination for booking: ${bookingId}`);
                
                // Automatically transition booking status to 'collected'
                booking.bookingStatus = 'collected';
                await booking.save();
                io.to(bookingId).emit('booking-status-changed', { bookingId, status: 'collected' });
              }
            }, 3000); // Trigger update every 3 seconds

            activeSimulations[bookingId] = intervalId;
          }
        }
      } catch (err) {
        console.error('Socket fetch agent error:', err);
      }
    });

    // Agent updates their location
    socket.on('update-agent-location', async ({ agentId, bookingId, lat, lng }) => {
      try {
        if (!agentId || !lat || !lng) return;

        // Save location
        const agent = await Agent.findByIdAndUpdate(
          agentId,
          { currentLocation: { lat, lng } },
          { new: true }
        );

        if (agent && bookingId) {
          // Broadcast location to patient
          io.to(bookingId).emit('agent-location-update', {
            bookingId,
            agentName: agent.name,
            agentPhone: agent.phone,
            lat,
            lng
          });
        }
      } catch (err) {
        console.error('Socket location update error:', err);
      }
    });

    // Clean up simulation on disconnect
    socket.on('disconnect', () => {
      console.log(`[SOCKET] Client disconnected: ${socket.id}`);
    });
  });
};

module.exports = registerTrackingSocket;
