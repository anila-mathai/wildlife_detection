import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import axios from 'axios';
import L from 'leaflet';

// Fix for default Leaflet markers in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const API_BASE = 'http://localhost:8000/api';

function MapRecenter({ detections }) {
  const map = useMap();
  useEffect(() => {
    // Top detection is the most recent
    if (detections.length > 0) {
      const topDet = detections[0];
      if (topDet.location_lat != null && topDet.location_lng != null) {
         map.flyTo([topDet.location_lat, topDet.location_lng], 13, {
            duration: 1.5
         });
      }
    }
  }, [detections, map]);
  return null;
}

function MapView() {
  const [detections, setDetections] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Default center 
  const defaultCenter = [10.1632, 77.0160]; 

  useEffect(() => {
    const fetchDetections = async () => {
      try {
        const response = await axios.get(`${API_BASE}/detections`);
        const validDetections = response.data.filter(d => d.location_lat != null && d.location_lng != null);
        
        // Only update if something changed (to avoid unnecessary re-renders)
        setDetections(prev => {
           if (prev.length !== validDetections.length) return validDetections;
           if (prev.length > 0 && validDetections.length > 0 && prev[0].id !== validDetections[0].id) return validDetections;
           return prev;
        });
      } catch (error) {
        console.error("Error fetching map detections data", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDetections();
    
    // Auto-refresh map every 5 seconds to get new detections from webcam or other users
    const interval = setInterval(fetchDetections, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-600 h-[80vh] flex flex-col">
      <h2 className="text-2xl font-bold mb-4 text-green-900 border-b pb-2">Geographic Detection Map</h2>
      
      {loading ? (
        <p>Loading map data...</p>
      ) : (
        <div className="flex-1 w-full rounded overflow-hidden shadow-inner border border-gray-300">
          <MapContainer center={defaultCenter} zoom={7} scrollWheelZoom={true} style={{ height: "100%", width: "100%" }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapRecenter detections={detections} />
            {detections.map(det => (
              <React.Fragment key={det.id}>
                <Marker position={[det.location_lat, det.location_lng]}>
                  <Popup>
                    <div>
                      <strong className="text-red-600 capitalize">{det.animal_type}</strong> detected!<br/>
                      <span className="text-xs text-gray-500">{(det.confidence * 100).toFixed(1)}% Confidence</span><br/>
                      <span className="text-xs text-gray-500">{new Date(det.timestamp).toLocaleString()}</span>
                      {det.image_path && (
                        <div className="mt-2 text-center">
                          <img 
                            src={`http://localhost:8000/${det.image_path}?t=${Date.now()}`} 
                            alt={det.animal_type} 
                            style={{ maxWidth: '100px', maxHeight: '100px', objectFit: 'cover' }} 
                            className="rounded mx-auto border"
                          />
                        </div>
                      )}
                    </div>
                  </Popup>
                </Marker>
                {/* Visual danger zone around the detection */}
                <Circle 
                  center={[det.location_lat, det.location_lng]} 
                  pathOptions={{ color: 'red', fillColor: '#fca5a5', fillOpacity: 0.3 }} 
                  radius={5000} // 5km radius
                />
              </React.Fragment>
            ))}
          </MapContainer>
        </div>
      )}
    </div>
  );
}

export default MapView;
