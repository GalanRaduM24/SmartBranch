// Data loader for frontend - loads from datasets OR ML predictions
import zonesData from '../../datasets/neighborghoods/bucharest_neighborhoods_final.geojson';
import growthData from '../../datasets/neighborghoods/growth_potential_simple.json';

// ML predictions (if available)
let mlPredictions = null;

// Load ML predictions from backend
export const loadMLPredictions = async () => {
  try {
    // Try to load from ml/data/features_with_si.csv (convert to JSON first)
    const response = await fetch('/api/ml-predictions');
    mlPredictions = await response.json();
  } catch (error) {
    console.warn('ML predictions not available via API, will use static data');
  }
};

// Get all zones with geometry
export const getZonesData = () => {
  return zonesData.features.map(feature => ({
    name: feature.properties.name,
    geometry: feature.geometry,
    bbox: feature.properties.bbox,
    growthScore: growthData[feature.properties.name] || 0
  }));
};

// Get Raiffeisen locations
export const getRaiffeisenLocations = async () => {
  // Load from datasets/raiffeisen/
  const [atms, branches] = await Promise.all([
    fetch('/datasets/raiffeisen/atm.csv').then(r => r.text()),
    fetch('/datasets/raiffeisen/branch.csv').then(r => r.text())
  ]);
  
  return {
    atms: parseCSV(atms),
    branches: parseCSV(branches)
  };
};

// Get competitors
export const getCompetitors = async () => {
  const response = await fetch('/datasets/competition/competition_flat.json');
  return await response.json();
};

// Get foot traffic
export const getFootTraffic = async () => {
  const response = await fetch('/datasets/foot_traffic/bucharest_foot_traffic.json');
  const data = await response.json();
  return data.features || data; // Handle GeoJSON format
};

// Get density
export const getDensity = async () => {
  const response = await fetch('/datasets/population_density/bucharest_density_filtered.csv');
  const csv = await response.text();
  return parseCSV(csv);
};

// Parse CSV
const parseCSV = (csv) => {
  const lines = csv.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim());
    const obj = {};
    headers.forEach((header, i) => {
      obj[header] = values[i];
    });
    return obj;
  });
};

// Get all map data combined
export const getAllMapData = async () => {
  const [zones, raiffeisen, competitors, footTraffic, density] = await Promise.all([
    Promise.resolve(getZonesData()),
    getRaiffeisenLocations(),
    getCompetitors(),
    getFootTraffic(),
    getDensity()
  ]);
  
  return {
    zones,
    raiffeisen,
    competitors,
    footTraffic,
    density,
    mlPredictions
  };
};

// Get ML predictions for a specific zone
export const getZonePrediction = (zoneName) => {
  if (!mlPredictions) return null;
  return mlPredictions.find(p => p.zone_name === zoneName);
};

// Get metrics for dashboard
export const getDashboardMetrics = async () => {
  const data = await getAllMapData();
  
  return {
    totalZones: data.zones.length,
    totalRaiffeisen: (data.raiffeisen.atms?.length || 0) + (data.raiffeisen.branches?.length || 0),
    totalCompetitors: data.competitors?.length || 0,
    avgGrowthScore: data.zones.reduce((sum, z) => sum + z.growthScore, 0) / data.zones.length,
    topOpportunities: mlPredictions 
      ? mlPredictions.sort((a, b) => b.suitability_index - a.suitability_index).slice(0, 5)
      : []
  };
};
