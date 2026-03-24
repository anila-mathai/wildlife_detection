import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import LiveFeed from './components/LiveFeed';
import MapView from './components/MapView';
import Subscribers from './components/Subscribers';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100 font-sans">
        <nav className="bg-green-800 p-4 text-white shadow-md">
          <div className="container mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold tracking-wider">ARIKOMBAN</h1>
            <div className="space-x-6">
              <Link to="/" className="hover:text-green-300 transition-colors">Dashboard</Link>
              <Link to="/live" className="hover:text-green-300 transition-colors">Live Feed</Link>
              <Link to="/map" className="hover:text-green-300 transition-colors">Map View</Link>
              <Link to="/subscribers" className="hover:text-green-300 transition-colors">Alert Registry</Link>
            </div>
          </div>
        </nav>
        <main className="container mx-auto p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/live" element={<LiveFeed />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/subscribers" element={<Subscribers />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
