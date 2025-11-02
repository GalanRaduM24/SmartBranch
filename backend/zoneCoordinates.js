// Bucharest zone coordinates (approximate centroids)
// Extracted from zones table for quick reference

export const ZONE_COORDINATES = {
  'Rahova': { lat: 44.4097, lng: 26.0437, bounds: { min_lat: 44.4050, min_lng: 26.0380, max_lat: 44.4145, max_lng: 26.0495 } },
  'Carol': { lat: 44.4053, lng: 26.1050, bounds: { min_lat: 44.4000, min_lng: 26.0990, max_lat: 44.4105, max_lng: 26.1110 } },
  'Titan': { lat: 44.4350, lng: 26.1700, bounds: { min_lat: 44.4280, min_lng: 26.1620, max_lat: 44.4420, max_lng: 26.1780 } },
  'Floreasca': { lat: 44.4775, lng: 26.1000, bounds: { min_lat: 44.4720, min_lng: 26.0940, max_lat: 44.4830, max_lng: 26.1060 } },
  'Cotroceni': { lat: 44.4343, lng: 26.0625, bounds: { min_lat: 44.4280, min_lng: 26.0560, max_lat: 44.4405, max_lng: 26.0690 } },
  'Aviatorilor': { lat: 44.4700, lng: 26.0850, bounds: { min_lat: 44.4650, min_lng: 26.0790, max_lat: 44.4750, max_lng: 26.0910 } },
  'Primaverii': { lat: 44.4650, lng: 26.0950, bounds: { min_lat: 44.4600, min_lng: 26.0890, max_lat: 44.4700, max_lng: 26.1010 } },
  'Dorobanti': { lat: 44.4500, lng: 26.1050, bounds: { min_lat: 44.4450, min_lng: 26.0990, max_lat: 44.4550, max_lng: 26.1110 } },
  'Victoriei': { lat: 44.4520, lng: 26.0870, bounds: { min_lat: 44.4470, min_lng: 26.0810, max_lat: 44.4570, max_lng: 26.0930 } },
  'Baneasa': { lat: 44.5200, lng: 26.0800, bounds: { min_lat: 44.5140, min_lng: 26.0740, max_lat: 44.5260, max_lng: 26.0860 } },
  'Pipera': { lat: 44.4950, lng: 26.1350, bounds: { min_lat: 44.4890, min_lng: 26.1290, max_lat: 44.5010, max_lng: 26.1410 } },
  'Vitan': { lat: 44.4100, lng: 26.1350, bounds: { min_lat: 44.4040, min_lng: 26.1290, max_lat: 44.4160, max_lng: 26.1410 } },
  'Tineretului': { lat: 44.4000, lng: 26.1000, bounds: { min_lat: 44.3950, min_lng: 26.0940, max_lat: 44.4050, max_lng: 26.1060 } },
  'Unirii': { lat: 44.4270, lng: 26.1030, bounds: { min_lat: 44.4220, min_lng: 26.0970, max_lat: 44.4320, max_lng: 26.1090 } },
  'Dristor': { lat: 44.4180, lng: 26.1380, bounds: { min_lat: 44.4130, min_lng: 26.1320, max_lat: 44.4230, max_lng: 26.1440 } },
  'Colentina': { lat: 44.4550, lng: 26.1550, bounds: { min_lat: 44.4490, min_lng: 26.1490, max_lat: 44.4610, max_lng: 26.1610 } },
  'Pantelimon': { lat: 44.4480, lng: 26.2050, bounds: { min_lat: 44.4420, min_lng: 26.1990, max_lat: 44.4540, max_lng: 26.2110 } },
  'Militari': { lat: 44.4350, lng: 25.9850, bounds: { min_lat: 44.4290, min_lng: 25.9790, max_lat: 44.4410, max_lng: 25.9910 } },
  'Drumul Taberei': { lat: 44.4200, lng: 26.0200, bounds: { min_lat: 44.4140, min_lng: 26.0140, max_lat: 44.4260, max_lng: 26.0260 } },
  'Ghencea': { lat: 44.3950, lng: 26.0300, bounds: { min_lat: 44.3890, min_lng: 26.0240, max_lat: 44.4010, max_lng: 26.0360 } }
};

// Get coordinates for a zone (case-insensitive, partial match)
export function getZoneCoordinates(zoneName, subRegion = null) {
  if (!zoneName) return null;
  
  const normalizedInput = zoneName.toLowerCase().trim();
  
  let zoneData = null;
  let matchedZoneName = null;
  
  // Exact match
  for (const [zone, coords] of Object.entries(ZONE_COORDINATES)) {
    if (zone.toLowerCase() === normalizedInput) {
      zoneData = coords;
      matchedZoneName = zone;
      break;
    }
  }
  
  // Partial match if no exact match
  if (!zoneData) {
    for (const [zone, coords] of Object.entries(ZONE_COORDINATES)) {
      if (zone.toLowerCase().includes(normalizedInput) || normalizedInput.includes(zone.toLowerCase())) {
        zoneData = coords;
        matchedZoneName = zone;
        break;
      }
    }
  }
  
  if (!zoneData) return null;
  
  // Calculate sub-region coordinates if specified
  let finalLat = zoneData.lat;
  let finalLng = zoneData.lng;
  
  if (subRegion) {
    const bounds = zoneData.bounds;
    const centerLat = (bounds.min_lat + bounds.max_lat) / 2;
    const centerLng = (bounds.min_lng + bounds.max_lng) / 2;
    
    switch (subRegion.toLowerCase()) {
      case 'north':
        finalLat = bounds.max_lat - (bounds.max_lat - centerLat) * 0.3; // 70% toward north edge
        finalLng = centerLng;
        break;
      case 'south':
        finalLat = bounds.min_lat + (centerLat - bounds.min_lat) * 0.3; // 70% toward south edge
        finalLng = centerLng;
        break;
      case 'east':
        finalLat = centerLat;
        finalLng = bounds.max_lng - (bounds.max_lng - centerLng) * 0.3; // 70% toward east edge
        break;
      case 'west':
        finalLat = centerLat;
        finalLng = bounds.min_lng + (centerLng - bounds.min_lng) * 0.3; // 70% toward west edge
        break;
      case 'northeast':
      case 'north-east':
        finalLat = bounds.max_lat - (bounds.max_lat - centerLat) * 0.3;
        finalLng = bounds.max_lng - (bounds.max_lng - centerLng) * 0.3;
        break;
      case 'northwest':
      case 'north-west':
        finalLat = bounds.max_lat - (bounds.max_lat - centerLat) * 0.3;
        finalLng = bounds.min_lng + (centerLng - bounds.min_lng) * 0.3;
        break;
      case 'southeast':
      case 'south-east':
        finalLat = bounds.min_lat + (centerLat - bounds.min_lat) * 0.3;
        finalLng = bounds.max_lng - (bounds.max_lng - centerLng) * 0.3;
        break;
      case 'southwest':
      case 'south-west':
        finalLat = bounds.min_lat + (centerLat - bounds.min_lat) * 0.3;
        finalLng = bounds.min_lng + (centerLng - bounds.min_lng) * 0.3;
        break;
      case 'center':
      default:
        finalLat = centerLat;
        finalLng = centerLng;
    }
  }
  
  return { 
    zone_name: matchedZoneName, 
    lat: finalLat, 
    lng: finalLng, 
    bounds: zoneData.bounds,
    sub_region: subRegion || null
  };
}
