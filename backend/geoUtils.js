// Geo utilities for generating random coordinates within polygons
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load GeoJSON data
const geojsonPath = join(__dirname, '../datasets/neighborghoods/bucharest_neighborhoods_final.geojson');
const zonesData = JSON.parse(fs.readFileSync(geojsonPath, 'utf-8'));

/**
 * Check if a point is inside a polygon using ray casting algorithm
 */
function pointInPolygon(point, polygon) {
  const [x, y] = point;
  let inside = false;
  
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    
    const intersect = ((yi > y) !== (yj > y)) &&
      (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    
    if (intersect) inside = !inside;
  }
  
  return inside;
}

/**
 * Get polygon bounds divided into sub-regions
 */
function getSubRegionBounds(coordinates, subRegion) {
  // Get all points from the polygon
  const allPoints = coordinates[0]; // First ring (exterior)
  
  // Calculate bounds
  let minLng = Infinity, maxLng = -Infinity;
  let minLat = Infinity, maxLat = -Infinity;
  
  allPoints.forEach(([lng, lat]) => {
    minLng = Math.min(minLng, lng);
    maxLng = Math.max(maxLng, lng);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  });
  
  const centerLng = (minLng + maxLng) / 2;
  const centerLat = (minLat + maxLat) / 2;
  
  // Define sub-region bounds
  let bounds = { minLng, maxLng, minLat, maxLat };
  
  if (subRegion) {
    switch (subRegion.toLowerCase()) {
      case 'north':
        bounds.minLat = centerLat;
        break;
      case 'south':
        bounds.maxLat = centerLat;
        break;
      case 'east':
        bounds.minLng = centerLng;
        break;
      case 'west':
        bounds.maxLng = centerLng;
        break;
      case 'northeast':
      case 'north-east':
        bounds.minLat = centerLat;
        bounds.minLng = centerLng;
        break;
      case 'northwest':
      case 'north-west':
        bounds.minLat = centerLat;
        bounds.maxLng = centerLng;
        break;
      case 'southeast':
      case 'south-east':
        bounds.maxLat = centerLat;
        bounds.minLng = centerLng;
        break;
      case 'southwest':
      case 'south-west':
        bounds.maxLat = centerLat;
        bounds.maxLng = centerLng;
        break;
    }
  }
  
  return bounds;
}

/**
 * Generate a random point within a polygon's sub-region
 */
export function getRandomCoordinateInZone(zoneName, subRegion = null, maxAttempts = 100) {
  // Find the zone in GeoJSON
  const feature = zonesData.features.find(
    f => f.properties.name.toLowerCase() === zoneName.toLowerCase()
  );
  
  if (!feature) {
    console.log(`Zone ${zoneName} not found in GeoJSON`);
    return null;
  }
  
  const coordinates = feature.geometry.coordinates;
  const polygon = coordinates[0]; // Exterior ring
  
  // Get bounds for the sub-region
  const bounds = getSubRegionBounds(coordinates, subRegion);
  
  // Generate random points until one falls inside the polygon
  for (let i = 0; i < maxAttempts; i++) {
    const randomLng = bounds.minLng + Math.random() * (bounds.maxLng - bounds.minLng);
    const randomLat = bounds.minLat + Math.random() * (bounds.maxLat - bounds.minLat);
    
    if (pointInPolygon([randomLng, randomLat], polygon)) {
      return {
        zone_name: feature.properties.name,
        latitude: randomLat,
        longitude: randomLng,
        sub_region: subRegion,
        bounds: {
          min_lat: bounds.minLat,
          min_lng: bounds.minLng,
          max_lat: bounds.maxLat,
          max_lng: bounds.maxLng
        }
      };
    }
  }
  
  // Fallback: return center of bounds if no valid point found
  console.log(`Could not find random point in ${zoneName} ${subRegion || ''}, using bounds center`);
  return {
    zone_name: feature.properties.name,
    latitude: (bounds.minLat + bounds.maxLat) / 2,
    longitude: (bounds.minLng + bounds.maxLng) / 2,
    sub_region: subRegion,
    bounds: {
      min_lat: bounds.minLat,
      min_lng: bounds.minLng,
      max_lat: bounds.maxLat,
      max_lng: bounds.maxLng
    }
  };
}

/**
 * Get all available zone names
 */
export function getAvailableZones() {
  return zonesData.features.map(f => f.properties.name);
}
