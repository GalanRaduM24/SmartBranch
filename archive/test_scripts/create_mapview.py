content = '''import React, { useEffect, useRef } from 'react';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { fromLonLat } from 'ol/proj';
import { Fill, Stroke, Style } from 'ol/style';
import GeoJSON from 'ol/format/GeoJSON';
import 'ol/ol.css';

const BUCHAREST_CENTER = [26.1025, 44.4268];

const MapView = () => {
  const mapRef = useRef();
  const mapInstanceRef = useRef();

  const zoneStyle = new Style({
    fill: new Fill({
      color: 'rgba(0, 123, 255, 0.3)'
    }),
    stroke: new Stroke({
      color: '#007bff',
      width: 2
    })
  });

  useEffect(() => {
    if (!mapInstanceRef.current && mapRef.current) {
      const vectorSource = new VectorSource();
      const vectorLayer = new VectorLayer({
        source: vectorSource,
        style: zoneStyle
      });

      const map = new Map({
        target: mapRef.current,
        layers: [
          new TileLayer({
            source: new OSM()
          }),
          vectorLayer
        ],
        view: new View({
          center: fromLonLat(BUCHAREST_CENTER),
          zoom: 12
        })
      });

      mapInstanceRef.current = map;

      fetch('/datasets/neighborghoods/bucharest_neighborhoods_final.geojson')
        .then(response => response.json())
        .then(geojsonData => {
          console.log('Loaded GeoJSON:', geojsonData);
          const format = new GeoJSON();
          const features = format.readFeatures(geojsonData, {
            dataProjection: 'EPSG:4326',
            featureProjection: 'EPSG:3857'
          });
          console.log('Parsed features:', features.length);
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
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setTarget(null);
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="h-full w-full relative">
      <div ref={mapRef} className="w-full h-full" />
    </div>
  );
};

export default MapView;
'''

with open('frontend/src/components/MapView.js', 'w', encoding='utf-8') as f:
    f.write(content)

print("MapView.js created successfully!")
