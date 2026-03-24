import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

function Subscribers() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [error, setError] = useState(null);

  const fetchSubscribers = async () => {
    try {
      const response = await axios.get(`${API_BASE}/subscribers`);
      setSubscribers(response.data);
    } catch (error) {
      console.error("Error fetching subscribers", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await axios.post(`${API_BASE}/subscribers`, formData);
      setFormData({ name: '', email: '' });
      fetchSubscribers();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add subscriber');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/subscribers/${id}`);
      fetchSubscribers();
    } catch (err) {
      console.error('Failed to delete subscriber', err);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-600">
      <h2 className="text-2xl font-bold mb-4 text-green-900 border-b pb-2">Villager Alert Registry</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="col-span-1 border rounded p-4 bg-gray-50 h-fit">
          <h3 className="text-xl font-semibold mb-4 text-gray-700">Add New Villager</h3>
          {error && <p className="text-red-500 mb-2 text-sm">{error}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-bold mb-1 text-sm">Name</label>
              <input 
                type="text" 
                required 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full border p-2 rounded focus:ring-green-500 focus:border-green-500" 
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-1 text-sm">Email Address</label>
              <input 
                type="email" 
                required 
                value={formData.email} 
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full border p-2 rounded focus:ring-green-500 focus:border-green-500" 
              />
            </div>
            <button 
              type="submit" 
              className="w-full bg-green-600 text-white font-bold py-2 px-4 rounded hover:bg-green-700 transition"
            >
              Register for Alerts
            </button>
          </form>
        </div>

        <div className="col-span-2">
           <h3 className="text-xl font-semibold mb-4 text-gray-700">Registered Villagers</h3>
           {loading ? (
             <p>Loading...</p>
           ) : (
             <div className="overflow-x-auto border rounded shadow-sm">
                <table className="min-w-full bg-white">
                  <thead className="bg-green-100 text-green-900">
                    <tr>
                      <th className="py-2 px-4 border text-left">Name</th>
                      <th className="py-2 px-4 border text-left">Email</th>
                      <th className="py-2 px-4 border text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subscribers.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="py-4 text-center text-gray-500">No villagers registered yet</td>
                      </tr>
                    ) : (
                      subscribers.map((sub) => (
                        <tr key={sub.id} className="border-b hover:bg-gray-50">
                          <td className="py-2 px-4 font-medium text-gray-800">{sub.name}</td>
                          <td className="py-2 px-4 text-gray-600">{sub.email}</td>
                          <td className="py-2 px-4 text-center">
                            <button 
                              onClick={() => handleDelete(sub.id)}
                              className="text-red-500 hover:text-red-700 font-bold text-sm px-2 py-1 bg-red-50 rounded"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

export default Subscribers;
