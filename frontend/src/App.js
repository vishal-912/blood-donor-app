import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

import LandingPage from './components/LandingPage';
import Home from './components/Home';
import AddDonor from './components/AddDonor';
import AdminDashboard from './components/AdminDashboard';

function App() {
  return (
    <Router>

     <nav className="navbar">
  <Link to="/">🏠 Landing</Link>
  <Link to="/home">🩸 Need Blood</Link>
  <Link to="/add-donor">➕ Add Donor</Link>
  <Link to="/admin">👨‍💼 Admin</Link>
      </nav>

      <div style={{ padding: '2rem' }}>
        <Routes>

          <Route path="/" element={<LandingPage />} />
          <Route path="/home" element={<Home />} />
          <Route path="/add-donor" element={<AddDonor />} />
          <Route path="/admin" element={<AdminDashboard />} />

        </Routes>
      </div>

    </Router>
  );
}

const linkStyle = {
  marginRight: "1rem",
  color: "white",
  textDecoration: "none"
};

export default App;