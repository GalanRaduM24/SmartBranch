import React, { useEffect, useRef, useState } from 'react';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import XYZ from 'ol/source/XYZ';
import VectorLayer from 'ol/layer/Vector';
import Heatmap from 'ol/layer/Heatmap';
import VectorSource from 'ol/source/Vector';
import { fromLonLat, toLonLat } from 'ol/proj';
import { Fill, Stroke, Style, Text, Circle as CircleStyle, Icon } from 'ol/style';
import GeoJSON from 'ol/format/GeoJSON';
import Point from 'ol/geom/Point';
import Polygon from 'ol/geom/Polygon';
import Feature from 'ol/Feature';
import { latLngToCell, cellToBoundary } from 'h3-js';
import raiffeisenIcon from './raiffisen.png';
import brdIcon from './brd.png';
import btIcon from './bt.png';
import bcrIcon from './bcr.png';
import ingIcon from './ing.png';
import 'ol/ol.css';

const BUCHAREST_CENTER = [26.1025, 44.4268];

const MapView = () => {
  const mapRef = useRef();
  const mapInstanceRef = useRef();
  const vectorLayerRef = useRef();
  const densityLayerRef = useRef();
  const trafficLayerRef = useRef();
  const raiffeisenLayerRef = useRef();
  const competitionLayerRef = useRef();
  const [zonesVisible, setZonesVisible] = useState(true);
  const [densityVisible, setDensityVisible] = useState(false);
  const [trafficVisible, setTrafficVisible] = useState(false);
  const [raiffeisenVisible, setRaiffeisenVisible] = useState(true);
  const [competitionVisible, setCompetitionVisible] = useState(true);

  // Function to create style for each zone using its color and name
  const createZoneStyle = (feature) => {
    const properties = feature.getProperties();
    const color = properties.color || '#007bff';
    const name = properties.name || '';
    
    return new Style({
      fill: new Fill({
        color: color + '4D' // Add transparency (30% = 4D in hex)
      }),
      stroke: new Stroke({
        color: color,
        width: 2
      }),
      text: new Text({
        text: name,
        font: 'bold 14px sans-serif',
        fill: new Fill({
          color: '#000000'
        }),
        stroke: new Stroke({
          color: '#ffffff',
          width: 3
        })
      })
    });
  };

  // Style function for Raiffeisen locations
  const createRaiffeisenStyle = (feature) => {
    const name = feature.get('name') || '';
    const isBranch = name.includes('AGENTIA');
    
    if (isBranch) {
      // Use icon for branches
      return new Style({
        image: new Icon({
          src: raiffeisenIcon,
          scale: 0.05, // Adjust size as needed
          anchor: [0.5, 0.5],
          anchorXUnits: 'fraction',
          anchorYUnits: 'fraction'
        })
      });
    } else {
      // Use yellow circle for ATMs
      return new Style({
        image: new CircleStyle({
          radius: 5,
          fill: new Fill({
            color: '#FFA500' // Orange for ATMs
          }),
          stroke: new Stroke({
            color: '#FFFFFF',
            width: 2
          })
        })
      });
    }
  };

  // Style function for competition locations
  const createCompetitionStyle = (feature) => {
    const type = feature.get('type') || 'branch';
    const isBranch = type === 'branch';
    const bankName = feature.get('bank_name') || '';
    
    if (isBranch) {
      // Determine which icon to use based on bank name
      let iconSrc = null;
      
      if (bankName.toLowerCase().includes('brd')) {
        iconSrc = brdIcon;
      } else if (bankName.toLowerCase().includes('transil') || bankName.toLowerCase().includes('bt') || bankName.toLowerCase().includes('transilvania')) {
        iconSrc = btIcon;
      } else if (bankName.toLowerCase().includes('bcr') || bankName.toLowerCase().includes('romana')) {
        iconSrc = bcrIcon;
      } else if (bankName.toLowerCase().includes('ing')) {
        iconSrc = ingIcon;
      }
      
      if (iconSrc) {
        // Use bank logo for branches
        return new Style({
          image: new Icon({
            src: iconSrc,
            scale: 0.05, // Adjust size as needed
            anchor: [0.5, 0.5],
            anchorXUnits: 'fraction',
            anchorYUnits: 'fraction'
          })
        });
      } else {
        // Fallback for unknown branches
        return new Style({
          image: new CircleStyle({
            radius: 7,
            fill: new Fill({
              color: '#DC2626' // Dark red for unknown branches
            }),
            stroke: new Stroke({
              color: '#FFFFFF',
              width: 2
            })
          })
        });
      }
    }
    
    // Style for ATMs (small red circles)
    return new Style({
      image: new CircleStyle({
        radius: 4,
        fill: new Fill({
          color: '#EF4444' // Lighter red for ATMs
        }),
        stroke: new Stroke({
          color: '#FFFFFF',
          width: 2
        })
      })
    });
  };

  useEffect(() => {
    if (!mapInstanceRef.current && mapRef.current) {
      const vectorSource = new VectorSource();
      const vectorLayer = new VectorLayer({
        source: vectorSource,
        style: createZoneStyle,
        zIndex: 1
      });
      
      vectorLayerRef.current = vectorLayer;

      // Create H3 hexagon layer for population density
      const densitySource = new VectorSource();
      const densityLayer = new VectorLayer({
        source: densitySource,
        style: (feature) => {
          const density = feature.get('density') || 0;
          // Normalize density to 0-1 range for color gradient
          const normalized = Math.min(density / 2000, 1);
          
          // More diverse color gradient with multiple red/orange shades
          let color;
          if (normalized < 0.15) {
            color = `rgba(0, 80, 200, 0.6)`; // Deep Blue (0-300)
          } else if (normalized < 0.3) {
            color = `rgba(0, 150, 255, 0.6)`; // Sky Blue (300-600)
          } else if (normalized < 0.45) {
            color = `rgba(0, 255, 200, 0.6)`; // Turquoise (600-900)
          } else if (normalized < 0.6) {
            color = `rgba(100, 255, 100, 0.6)`; // Light Green (900-1200)
          } else if (normalized < 0.7) {
            color = `rgba(200, 255, 0, 0.6)`; // Yellow-Green (1200-1400)
          } else if (normalized < 0.78) {
            color = `rgba(255, 220, 0, 0.6)`; // Yellow (1400-1560)
          } else if (normalized < 0.85) {
            color = `rgba(255, 170, 0, 0.6)`; // Orange (1560-1700)
          } else if (normalized < 0.92) {
            color = `rgba(255, 100, 0, 0.6)`; // Dark Orange (1700-1840)
          } else if (normalized < 0.96) {
            color = `rgba(255, 50, 0, 0.6)`; // Red-Orange (1840-1920)
          } else {
            color = `rgba(200, 0, 0, 0.6)`; // Deep Red (1920-2000)
          }
          
          return new Style({
            fill: new Fill({
              color: color
            }),
            stroke: new Stroke({
              color: 'rgba(255, 255, 255, 0.3)',
              width: 1
            })
          });
        },
        zIndex: 2,
        visible: false,
        opacity: 0.8
      });
      
      densityLayerRef.current = densityLayer;

      // Create heatmap layer for foot traffic (separate from density)
      const trafficSource = new VectorSource();
      const trafficLayer = new Heatmap({
        source: trafficSource,
        blur: 35,
        radius: 30,
        weight: function(feature) {
          // Use foot_traffic value
          const traffic = feature.get('foot_traffic') || 0;
          return traffic; // Already normalized 0-1
        },
        gradient: ['#fff5e6', '#ffcc80', '#ff9933', '#ff6600', '#cc0000'], // Light orange to dark red
        zIndex: 3,
        visible: false,
        opacity: 0.7
      });
      
      trafficLayerRef.current = trafficLayer;

      // Create Raiffeisen locations layer
      const raiffeisenSource = new VectorSource();
      const raiffeisenLayer = new VectorLayer({
        source: raiffeisenSource,
        style: createRaiffeisenStyle,
        zIndex: 4,
        visible: true
      });
      
      raiffeisenLayerRef.current = raiffeisenLayer;

      // Create competition locations layer
      const competitionSource = new VectorSource();
      const competitionLayer = new VectorLayer({
        source: competitionSource,
        style: createCompetitionStyle,
        zIndex: 5,
        visible: true
      });
      
      competitionLayerRef.current = competitionLayer;

      const map = new Map({
        target: mapRef.current,
        layers: [
          // Clean modern basemap - CartoDB Voyager (light with subtle colors)
          new TileLayer({
            source: new XYZ({
              url: 'https://{a-d}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
              attributions: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors © <a href="https://carto.com/attributions">CARTO</a>',
              maxZoom: 19
            })
          }),
          vectorLayer,
          densityLayer,
          trafficLayer,
          raiffeisenLayer,
          competitionLayer
        ],
        view: new View({
          center: fromLonLat(BUCHAREST_CENTER),
          zoom: 12
        })
      });

      mapInstanceRef.current = map;

      // Load zones
      fetch('/datasets/neighborghoods/bucharest_neighborhoods_final.geojson')
        .then(response => response.json())
        .then(geojsonData => {
          console.log('Loaded zones:', geojsonData);
          const format = new GeoJSON();
          const features = format.readFeatures(geojsonData, {
            dataProjection: 'EPSG:4326',
            featureProjection: 'EPSG:3857'
          });
          console.log('Parsed zone features:', features.length);
          vectorSource.addFeatures(features);
          if (features.length > 0) {
            map.getView().fit(vectorSource.getExtent(), {
              padding: [50, 50, 50, 50]
            });
          }
        })
        .catch(error => {
          console.error('Error loading zones:', error);
        });

      // Load foot traffic data - use same data for both layers
      fetch('/datasets/foot_traffic/bucharest_foot_traffic.json')
        .then(response => response.json())
        .then(geojsonData => {
          console.log('Loaded foot traffic data:', geojsonData);
          const format = new GeoJSON();
          const features = format.readFeatures(geojsonData, {
            dataProjection: 'EPSG:4326',
            featureProjection: 'EPSG:3857'
          });
          console.log('Parsed points:', features.length);
          
          // Convert points to H3 hexagons for density layer
          const h3Features = [];
          const processedCells = new Set(); // Avoid duplicate hexagons
          
          features.forEach(feature => {
            const coords = feature.getGeometry().getCoordinates();
            const [lon, lat] = toLonLat(coords); // Convert back to lat/lon for H3
            
            // Convert to H3 cell at resolution 8 (good for city-level visualization)
            const h3Index = latLngToCell(lat, lon, 8);
            
            // Skip if we already processed this hexagon
            if (processedCells.has(h3Index)) return;
            processedCells.add(h3Index);
            
            // Get hexagon boundary coordinates
            const boundary = cellToBoundary(h3Index);
            
            // Convert H3 boundary to OpenLayers polygon (H3 returns [lat, lon], we need [lon, lat])
            const polygonCoords = boundary.map(([lat, lon]) => fromLonLat([lon, lat]));
            polygonCoords.push(polygonCoords[0]); // Close the polygon
            
            // Create polygon feature
            const hexFeature = new Feature({
              geometry: new Polygon([polygonCoords]),
              density: feature.get('z') || 0, // Population density value
              h3Index: h3Index
            });
            
            h3Features.push(hexFeature);
          });
          
          console.log(`Created ${h3Features.length} H3 hexagons from ${features.length} points`);
          
          // Add H3 hexagons to density layer
          densitySource.addFeatures(h3Features);
          
          // Add all points to traffic heatmap (uses foot_traffic value)
          trafficSource.addFeatures(features);
        })
        .catch(error => {
          console.error('Error loading foot traffic:', error);
        });

      // Load Raiffeisen branches
      fetch('/datasets/raiffeisen/branch.csv')
        .then(response => response.text())
        .then(csvText => {
          const lines = csvText.split('\n').slice(1); // Skip header
          const features = lines
            .filter(line => line.trim())
            .map(line => {
              const [id, name, lat, lng] = line.split(',');
              if (!lat || !lng) return null;
              
              const feature = new Feature({
                geometry: new Point(fromLonLat([parseFloat(lng), parseFloat(lat)])),
                name: name,
                type: 'branch'
              });
              return feature;
            })
            .filter(f => f !== null);
          
          console.log('Loaded Raiffeisen branches:', features.length);
          raiffeisenSource.addFeatures(features);
        })
        .catch(error => {
          console.error('Error loading Raiffeisen branches:', error);
        });

      // Load Raiffeisen ATMs
      fetch('/datasets/raiffeisen/atm.csv')
        .then(response => response.text())
        .then(csvText => {
          const lines = csvText.split('\n').slice(1); // Skip header
          const features = lines
            .filter(line => line.trim())
            .map(line => {
              const [id, name, lat, lng] = line.split(',');
              if (!lat || !lng) return null;
              
              const feature = new Feature({
                geometry: new Point(fromLonLat([parseFloat(lng), parseFloat(lat)])),
                name: name,
                type: 'atm'
              });
              return feature;
            })
            .filter(f => f !== null);
          
          console.log('Loaded Raiffeisen ATMs:', features.length);
          raiffeisenSource.addFeatures(features);
        })
        .catch(error => {
          console.error('Error loading Raiffeisen ATMs:', error);
        });

      // Load competition branches
      fetch('/datasets/competition/competition_flat.json')
        .then(response => response.json())
        .then(data => {
          const features = data
            .filter(item => item.latitude && item.longitude && item.latitude !== 0 && item.longitude !== 0)
            .map(item => {
              const feature = new Feature({
                geometry: new Point(fromLonLat([item.longitude, item.latitude])),
                name: item.name || '',
                bank_name: item.bank_name || '',
                address: item.address || '',
                type: 'branch'
              });
              return feature;
            });
          
          console.log(`✅ Loaded ${features.length} competition branches`);
          competitionSource.addFeatures(features);
        })
        .catch(error => {
          console.error('❌ Error loading competition branches:', error);
        });

      // Load competition ATMs (all banks: BT, BCR, ING)
      fetch('/datasets/competition/competition_atms_flat.json')
        .then(response => response.json())
        .then(data => {
          const features = data
            .filter(item => item.latitude && item.longitude && item.latitude !== 0 && item.longitude !== 0)
            .map(item => {
              const feature = new Feature({
                geometry: new Point(fromLonLat([item.longitude, item.latitude])),
                name: item.name || '',
                bank_name: item.bank_name || '',
                address: item.address || '',
                type: 'atm'
              });
              return feature;
            });
          
          console.log(`✅ Loaded ${features.length} competition ATMs`);
          competitionSource.addFeatures(features);
        })
        .catch(error => {
          console.error('❌ Error loading competition ATMs:', error);
        });
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setTarget(null);
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Toggle zones visibility
  useEffect(() => {
    if (vectorLayerRef.current) {
      vectorLayerRef.current.setVisible(zonesVisible);
    }
  }, [zonesVisible]);

  // Toggle density visibility
  useEffect(() => {
    if (densityLayerRef.current) {
      densityLayerRef.current.setVisible(densityVisible);
    }
  }, [densityVisible]);

  // Toggle traffic visibility
  useEffect(() => {
    if (trafficLayerRef.current) {
      trafficLayerRef.current.setVisible(trafficVisible);
    }
  }, [trafficVisible]);

  // Toggle Raiffeisen visibility
  useEffect(() => {
    if (raiffeisenLayerRef.current) {
      raiffeisenLayerRef.current.setVisible(raiffeisenVisible);
    }
  }, [raiffeisenVisible]);

  // Toggle competition visibility
  useEffect(() => {
    if (competitionLayerRef.current) {
      competitionLayerRef.current.setVisible(competitionVisible);
    }
  }, [competitionVisible]);

  return (
    <div className="w-full relative" style={{ height: '600px' }}>
      {/* Toggle buttons */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <button
          onClick={() => setZonesVisible(!zonesVisible)}
          className={`px-4 py-2 rounded-lg shadow-lg font-semibold transition-all ${
            zonesVisible 
              ? 'bg-blue-600 text-white hover:bg-blue-700' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {zonesVisible ? '🗺️ Hide Zones' : '🗺️ Show Zones'}
        </button>
        
        <button
          onClick={() => setDensityVisible(!densityVisible)}
          className={`px-4 py-2 rounded-lg shadow-lg font-semibold transition-all ${
            densityVisible 
              ? 'bg-purple-600 text-white hover:bg-purple-700' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {densityVisible ? '� Hide Density' : '� Show Density'}
        </button>

        <button
          onClick={() => setTrafficVisible(!trafficVisible)}
          className={`px-4 py-2 rounded-lg shadow-lg font-semibold transition-all ${
            trafficVisible 
              ? 'bg-orange-600 text-white hover:bg-orange-700' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {trafficVisible ? '🚶 Hide Traffic' : '🚶 Show Traffic'}
        </button>

        <button
          onClick={() => setRaiffeisenVisible(!raiffeisenVisible)}
          className={`px-4 py-2 rounded-lg shadow-lg font-semibold transition-all ${
            raiffeisenVisible 
              ? 'bg-yellow-500 text-white hover:bg-yellow-600' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {raiffeisenVisible ? '🏦 Hide Raiffeisen' : '🏦 Show Raiffeisen'}
        </button>

        <button
          onClick={() => setCompetitionVisible(!competitionVisible)}
          className={`px-4 py-2 rounded-lg shadow-lg font-semibold transition-all ${
            competitionVisible 
              ? 'bg-red-600 text-white hover:bg-red-700' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {competitionVisible ? '🏛️ Hide Competition' : '🏛️ Show Competition'}
        </button>
      </div>
      
      <div ref={mapRef} className="w-full h-full rounded-lg shadow-lg" />
    </div>
  );
};

export default MapView;
