import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Header = () => {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;
  
  return (
    <header className="bg-raiffeisen-black text-white shadow-2xl">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-4 hover:opacity-90 transition-opacity">
            <div className="bg-raiffeisen-yellow w-12 h-12 rounded-lg flex items-center justify-center">
              <svg className="w-8 h-8 text-raiffeisen-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold">
                Smart<span className="text-raiffeisen-yellow">Branch</span>
              </h1>
              <p className="text-raiffeisen-gray-400 text-sm">Raiffeisen Branch Location Intelligence</p>
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center space-x-6">
            <Link 
              to="/" 
              className={`transition-colors duration-200 font-medium ${
                isActive('/') 
                  ? 'text-raiffeisen-yellow' 
                  : 'text-raiffeisen-gray-300 hover:text-raiffeisen-yellow'
              }`}
            >
              Home
            </Link>
            <Link 
              to="/branch-analysis" 
              className={`transition-colors duration-200 font-medium ${
                isActive('/branch-analysis') 
                  ? 'text-raiffeisen-yellow' 
                  : 'text-raiffeisen-gray-300 hover:text-raiffeisen-yellow'
              }`}
            >
              Branch Analysis
            </Link>
            <button className="text-raiffeisen-gray-300 hover:text-raiffeisen-yellow transition-colors duration-200">
              Reports
            </button>
            <button className="btn-primary text-sm">
              Export Data
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
