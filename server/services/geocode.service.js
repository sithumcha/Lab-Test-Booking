const CollectionZone = require('../models/CollectionZone');

/**
 * Mocks geocoding an address (returns random coordinates around Colombo, Sri Lanka for dev testing)
 * @param {string} address Input street/city address
 * @returns {Promise<{lat: number, lng: number}>} Coordinates object
 */
const geocodeAddress = async (address) => {
  console.log(`[GEOCODE SERVICE] Geocoding address: "${address}"`);
  
  // Base coordinates around Colombo center
  const baseLat = 6.9271;
  const baseLng = 79.8612;
  
  // Generate random drift to separate markers
  const driftLat = (Math.random() - 0.5) * 0.05;
  const driftLng = (Math.random() - 0.5) * 0.05;

  return {
    lat: parseFloat((baseLat + driftLat).toFixed(6)),
    lng: parseFloat((baseLng + driftLng).toFixed(6))
  };
};

/**
 * Checks if a coordinate is within a lab's home collection zone
 * @param {string} labId Lab Partner database ID
 * @param {{lat: number, lng: number}} coordinates Coordinates point
 * @returns {Promise<object|null>} The matched collection zone details, or null
 */
const getMatchingZone = async (labId, { lat, lng }) => {
  try {
    // MongoDB $geoIntersects queries whether the Point is within the Polygon
    const zone = await CollectionZone.findOne({
      labId,
      location: {
        $geoIntersects: {
          $geometry: {
            type: 'Point',
            coordinates: [lng, lat] // Mongoose coordinates are [longitude, latitude]
          }
        }
      }
    });
    
    return zone;
  } catch (error) {
    console.error('Error finding collection zone geoIntersects:', error);
    return null;
  }
};

module.exports = {
  geocodeAddress,
  getMatchingZone
};
