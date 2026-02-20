/**
 * Haversine Formula - Calculates the great-circle distance between two points
 * on a sphere given their longitudes and latitudes.
 * 
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
export function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in kilometers
}

/**
 * Convert degrees to radians
 * @param {number} degrees
 * @returns {number} Radians
 */
function toRad(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Filter properties within a radius from a center point
 * @param {Array} properties - Array of property objects
 * @param {number} centerLat - Center latitude
 * @param {number} centerLon - Center longitude
 * @param {number} radiusKm - Radius in kilometers
 * @returns {Array} Filtered properties
 */
export function filterPropertiesByRadius(properties, centerLat, centerLon, radiusKm) {
  return properties.filter(property => {
    const distance = calculateHaversineDistance(
      centerLat,
      centerLon,
      property.latitude,
      property.longitude
    );
    return distance <= radiusKm;
  });
}

/**
 * Check if a point is inside a polygon using ray casting algorithm
 * @param {number} lat - Point latitude
 * @param {number} lon - Point longitude
 * @param {Array} polygon - Array of [lat, lon] coordinates forming the polygon
 * @returns {boolean} True if point is inside polygon
 */
export function isPointInPolygon(lat, lon, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][1],
      yi = polygon[i][0];
    const xj = polygon[j][1],
      yj = polygon[j][0];

    const intersect = (yi > lon) !== (yj > lon) &&
      lon < ((xj - xi) * (lon - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Filter properties within a polygon boundary
 * @param {Array} properties - Array of property objects
 * @param {Array} polygon - Array of [lat, lon] coordinates forming the polygon
 * @returns {Array} Filtered properties
 */
export function filterPropertiesByBoundary(properties, polygon) {
  return properties.filter(property => {
    return isPointInPolygon(property.latitude, property.longitude, polygon);
  });
}

/**
 * Find nearby amenities within a certain distance
 * @param {Array} amenities - Array of amenity objects with latitude and longitude
 * @param {number} propertyLat - Property latitude
 * @param {number} propertyLon - Property longitude
 * @param {number} radiusKm - Radius in kilometers
 * @returns {Array} Amenities within radius with distance calculated
 */
export function findNearbyAmenities(amenities, propertyLat, propertyLon, radiusKm = 2) {
  return amenities
    .map(amenity => ({
      ...amenity,
      distance: calculateHaversineDistance(
        propertyLat,
        propertyLon,
        amenity.latitude,
        amenity.longitude
      )
    }))
    .filter(amenity => amenity.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance);
}
