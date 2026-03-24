import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

function Dashboard() {
  const [detections, setDetections] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDetections = async () => {
    try {
      const response = await axios.get(`${API_BASE}/detections`);
      setDetections(response.data);
    } catch (error) {
      console.error("Error fetching detections data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearLogs = async () => {
    if (!window.confirm("Are you sure you want to clear all detection logs? This cannot be undone.")) return;
    try {
      await axios.delete(`${API_BASE}/detections`);
      setDetections([]);
    } catch (error) {
      console.error("Error clearing logs", error);
      alert("Failed to clear logs.");
    }
  };

  useEffect(() => {
    fetchDetections();
    const interval = setInterval(fetchDetections, 5000); 
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4 border-b pb-2">
        <h2 className="text-2xl font-bold text-green-900">Detection Logs</h2>
        <button 
          onClick={handleClearLogs}
          className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded text-sm transition-colors"
        >
          Clear Logs
        </button>
      </div>
      {loading ? (
        <p>Loading detections...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white">
            <thead className="bg-green-100 text-green-900">
              <tr>
                <th className="py-2 px-4 border">ID</th>
                <th className="py-2 px-4 border">Animal Type</th>
                <th className="py-2 px-4 border">Confidence</th>
                <th className="py-2 px-4 border">Time Detected</th>
                <th className="py-2 px-4 border">Location (Lat, Lng)</th>
                <th className="py-2 px-4 border">Snapshot</th>
              </tr>
            </thead>
            <tbody>
              {detections.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-4 text-center text-gray-500">No detections found</td>
                </tr>
              ) : (
                detections.map((det) => (
                  <tr key={det.id} className="text-center hover:bg-gray-50 border-b">
                    <td className="py-2 px-4">{det.id}</td>
                    <td className="py-2 px-4 font-semibold capitalize text-red-600">{det.animal_type}</td>
                    <td className="py-2 px-4">{(det.confidence * 100).toFixed(1)}%</td>
                    <td className="py-2 px-4">{new Date(det.timestamp).toLocaleString()}</td>
                    <td className="py-2 px-4">
                      {det.location_lat}, {det.location_lng}
                    </td>
                    <td className="py-2 px-4">
                      {det.image_path && <span className="text-blue-500 cursor-pointer" onClick={() => window.open(`http://localhost:8000/${det.image_path}`, "_blank")}>View img</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
