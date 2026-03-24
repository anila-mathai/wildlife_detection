import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Webcam from 'react-webcam';

const API_BASE = 'http://localhost:8000/api';

function LiveFeed() {
  const [mode, setMode] = useState('upload'); // 'upload' or 'webcam'
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState({ lat: '', lng: '' });
  
  const webcamRef = useRef(null);
  const isUploading = useRef(false);

  // Get user location on mount (for webcam mode or fallback)
  useEffect(() => {
    handleGetLocation();
  }, []);

  // Auto upload when file changes in upload mode
  useEffect(() => {
    if (mode === 'upload' && file && !isUploading.current) {
      handleUpload(file);
    }
  }, [file, mode]);

  // Continuous webcam upload interval
  useEffect(() => {
    let interval;
    if (mode === 'webcam') {
      interval = setInterval(() => {
        if (!isUploading.current && webcamRef.current) {
          const imageSrc = webcamRef.current.getScreenshot();
          if (imageSrc) {
            const webcamFile = dataURLtoFile(imageSrc, 'webcam_capture.jpg');
            if (webcamFile) {
              setPreview(imageSrc);
              handleUpload(webcamFile);
            }
          }
        }
      }, 5000); // Send frame every 5 seconds
    }
    return () => clearInterval(interval);
  }, [mode]);

  const dataURLtoFile = (dataurl, filename) => {
    if (!dataurl) return null;
    let arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1],
        bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
  }

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null);
    }
  };

  const handleUpload = async (fileToUpload) => {
    if (!fileToUpload) return;
    
    isUploading.current = true;
    setLoading(true);
    
    const formData = new FormData();
    formData.append('file', fileToUpload);
    if (location.lat) formData.append('location_lat', location.lat);
    if (location.lng) formData.append('location_lng', location.lng);

    try {
      const response = await axios.post(`${API_BASE}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setResult(response.data);
    } catch (error) {
      console.error('Upload failed', error);
      if (mode === 'upload') {
        alert('Upload and detection failed.');
      }
    } finally {
      setLoading(false);
      isUploading.current = false;
    }
  };

  const handleGetLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
           console.error("Error getting location", error);
        }
      );
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-600">
      <div className="flex justify-between items-center mb-4 border-b pb-2 flex-wrap gap-2">
        <h2 className="text-2xl font-bold text-green-900">Live Camera & Uploads</h2>
        <div className="flex space-x-2">
           <button 
             onClick={() => { setMode('upload'); setResult(null); setPreview(null); }} 
             className={`px-4 py-2 rounded text-sm font-bold transition-colors ${mode === 'upload' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
           >
             Upload Image
           </button>
           <button 
             onClick={() => { setMode('webcam'); setResult(null); setPreview(null); }} 
             className={`px-4 py-2 rounded text-sm font-bold transition-colors ${mode === 'webcam' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
           >
             Live Webcam
           </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          {mode === 'upload' ? (
              <div className="mb-4">
                <label className="block text-gray-700 font-bold mb-2">Select Image (Auto-detects)</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-green-50 file:text-green-700
                    hover:file:bg-green-100 cursor-pointer"
                />
              </div>
          ) : (
             <div className="mb-4 rounded overflow-hidden shadow">
                 <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="w-full"
                 />
                 <p className="text-sm text-center p-2 bg-yellow-50 text-yellow-800 animate-pulse">
                    Continuously capturing and detecting frames...
                 </p>
             </div>
          )}

          <div className="mb-4 p-4 border rounded bg-gray-50">
            <label className="block text-gray-700 font-bold mb-2">Fallback Location Coordinates</label>
            <p className="text-xs text-gray-500 mb-2">If EXIF GPS is missing from photo, these coordinates will be used.</p>
            <div className="flex space-x-2 mb-2">
              <input 
                type="number" 
                placeholder="Lat" 
                value={location.lat} 
                onChange={(e) => setLocation({...location, lat: e.target.value})}
                className="border p-2 w-full rounded"
              />
              <input 
                type="number" 
                placeholder="Lng" 
                value={location.lng} 
                onChange={(e) => setLocation({...location, lng: e.target.value})}
                className="border p-2 w-full rounded"
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-xl font-bold text-gray-700 mb-2 flex flex-row items-center">
             Detection Result 
             {loading && <span className="text-sm text-blue-500 font-normal ml-2 animate-bounce">(Processing...)</span>}
          </h3>
          
          {result && (
            <div className={`mb-4 p-4 rounded ${result.detections.length > 0 ? 'bg-red-100 border border-red-400' : 'bg-green-100 border border-green-400'}`}>
              <p className={`font-bold ${result.detections.length > 0 ? 'text-red-800' : 'text-green-800'}`}>
                {result.detections.length > 0 
                  ? `ALERT! Found ${result.detections.length} animal(s)! Alerts triggered.` 
                  : 'Safe. No wild animals detected.'}
              </p>
              {result.detections.map((d, i) => (
                <div key={i} className="text-sm mt-1">
                  - <span className="font-semibold capitalize text-red-600">{d.type}</span> ({(d.confidence * 100).toFixed(1)}%)
                </div>
              ))}
            </div>
          )}

          {result && result.file_path ? (
               <div className="border rounded bg-gray-50 p-2 text-center h-64 flex flex-col justify-center overflow-hidden">
                <img src={`http://localhost:8000/${result.file_path}?t=${Date.now()}`} alt="Analysis" className="max-h-full mx-auto object-contain" />
              </div>
          ) : preview ? (
            <div className="border rounded bg-gray-50 p-2 text-center h-64 flex flex-col justify-center overflow-hidden">
              <img src={preview} alt="Preview" className="max-h-full mx-auto object-contain opacity-70" />
            </div>
          ) : (
            <div className="border rounded bg-gray-100 h-64 flex items-center justify-center text-gray-400">
              No feed
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default LiveFeed;
