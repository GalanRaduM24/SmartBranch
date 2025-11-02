import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import BranchAnalysis from './pages/BranchAnalysis';

function App() {
  return (
    <Router>
      <div className="min-h-screen">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/branch-analysis" element={<BranchAnalysis />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
