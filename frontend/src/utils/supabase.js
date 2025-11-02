import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ljetrhxwcklhwivtmwmu.supabase.co';
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const supabase = supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

// Fallback: Load from JSON files if Supabase is not configured
const loadFromJSON = async () => {
  try {
    const [branchesData, competitorsData] = await Promise.all([
      fetch('/data/branches.json').then(r => r.json()),
      fetch('/data/competitors.json').then(r => r.json())
    ]);

    return {
      zones: [],
      branches: branchesData,
      competitors: competitorsData,
      footTraffic: [],
      density: []
    };
  } catch (error) {
    console.error('Error loading JSON files:', error);
    return {
      zones: [],
      branches: [],
      competitors: [],
      footTraffic: [],
      density: []
    };
  }
};

// Fetch all map data layers
export const fetchMapData = async () => {
  // If no Supabase key, use JSON fallback
  if (!supabase) {
    console.warn('Supabase not configured, loading from JSON files...');
    return loadFromJSON();
  }

  try {
    const [zonesResponse, branchesResponse, competitorsResponse, trafficResponse, densityResponse] = await Promise.all([
      supabase.from('zones').select('*'),
      supabase.from('branches').select('*'),
      supabase.from('competitors').select('*'),
      supabase.from('foot_traffic').select('*'),
      supabase.from('density').select('*')
    ]);

    console.log('Loaded from Supabase:', {
      zones: zonesResponse.data?.length || 0,
      branches: branchesResponse.data?.length || 0,
      competitors: competitorsResponse.data?.length || 0,
      footTraffic: trafficResponse.data?.length || 0,
      density: densityResponse.data?.length || 0
    });

    return {
      zones: zonesResponse.data || [],
      branches: branchesResponse.data || [],
      competitors: competitorsResponse.data || [],
      footTraffic: trafficResponse.data || [],
      density: densityResponse.data || []
    };
  } catch (error) {
    console.error('Error fetching from Supabase, falling back to JSON:', error);
    return loadFromJSON();
  }
};

// Fetch dashboard metrics from database
export const fetchDashboardMetrics = async () => {
  try {
    const [zones, branches, competitors] = await Promise.all([
      supabase.from('zones').select('*', { count: 'exact' }),
      supabase.from('branches').select('*', { count: 'exact' }),
      supabase.from('competitors').select('*', { count: 'exact' })
    ]);

    // Count zones by presence
    const zonesData = zones.data || [];
    const branchesData = branches.data || [];
    const competitorsData = competitors.data || [];

    // Group branches by zone
    const branchesByZone = {};
    branchesData.forEach(b => {
      if (b.zone_id) {
        branchesByZone[b.zone_id] = (branchesByZone[b.zone_id] || 0) + 1;
      }
    });

    // Count high potential zones (zones with growth > 0.4 and < 3 Raiffeisen locations)
    const highPotentialZones = zonesData.filter(z => {
      const branchCount = branchesByZone[z.id] || 0;
      return z.growth_score > 0.4 && branchCount < 3;
    }).length;

    // Average growth score
    const avgGrowth = zonesData.reduce((sum, z) => sum + (z.growth_score || 0), 0) / (zonesData.length || 1);

    // Competition intensity
    const competitionIndex = competitorsData.length / (zonesData.length || 1);

    return {
      totalZones: zonesData.length,
      totalBranches: branchesData.length,
      totalCompetitors: competitorsData.length,
      highPotentialZones: highPotentialZones,
      avgGrowthScore: avgGrowth.toFixed(2),
      competitionIndex: competitionIndex.toFixed(1)
    };
  } catch (error) {
    console.error('Error fetching metrics:', error);
    return {
      totalZones: 0,
      totalBranches: 0,
      totalCompetitors: 0,
      highPotentialZones: 0,
      avgGrowthScore: '0.0',
      competitionIndex: '0.0'
    };
  }
};