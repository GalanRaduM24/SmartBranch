import React, { useState, useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Bar, Line, Pie, Radar } from 'react-chartjs-2';
import Dashboard from '../components/Dashboard';
import MapView from '../components/MapView';
import Chatbox from '../components/Chatbox';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

function BranchAnalysis() {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [chatResponse, setChatResponse] = useState(null);
  const [isMapFullscreen, setIsMapFullscreen] = useState(false);

  // Handle ESC key to close fullscreen map
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && isMapFullscreen) {
        setIsMapFullscreen(false);
      }
    };

    if (isMapFullscreen) {
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMapFullscreen]);

  const handleChatResponse = (response) => {
    console.log('🎯 BranchAnalysis received chat response:', response);
    console.log('Response type:', typeof response);
    console.log('Response.response type:', typeof response?.response);
    console.log('Has chartData?:', !!response?.chartData);
    console.log('Has metrics?:', !!response?.metrics);
    console.log('Has coordinates?:', !!response?.coordinates);
    console.log('Coordinates data:', response?.coordinates);
    setChatResponse(response);
  };

  const renderChart = (chartData) => {
    if (!chartData || !chartData.type) return null;

    const chartOptions = {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'top',
        },
        title: {
          display: true,
          text: chartData.title || 'Analysis Chart',
        },
      },
    };

    const data = {
      labels: chartData.labels || [],
      datasets: chartData.datasets || [],
    };

    switch (chartData.type.toLowerCase()) {
      case 'bar':
        return <Bar data={data} options={chartOptions} />;
      case 'line':
        return <Line data={data} options={chartOptions} />;
      case 'pie':
        return <Pie data={data} options={chartOptions} />;
      case 'radar':
        return <Radar data={data} options={chartOptions} />;
      default:
        return <Bar data={data} options={chartOptions} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-raiffeisen-gray-50 to-raiffeisen-gray-100">
      <main className="container mx-auto px-4 py-8">
        <Dashboard 
          onLocationSelect={setSelectedLocation}
          onAnalysisUpdate={setAnalysisData}
        />
        
        <div className="grid grid-cols-1 gap-6 mt-8">
          {/* Map Section - Full Width with Focus Button */}
          <div className="relative">
            {/* Map Preview (scrolling disabled) */}
            <div className="relative rounded-2xl overflow-hidden border-2 border-gray-300 shadow-lg" style={{ pointerEvents: 'none', height: '400px' }}>
              <MapView 
                selectedLocation={selectedLocation}
                analysisData={analysisData}
              />
              
              {/* Overlay with Focus Button */}
              <div className="absolute inset-0 bg-black/10 flex items-center justify-center pointer-events-none">
                <button
                  onClick={() => setIsMapFullscreen(true)}
                  className="pointer-events-auto px-8 py-4 bg-gradient-to-r from-raiffeisen-yellow to-yellow-300 hover:from-yellow-300 hover:to-raiffeisen-yellow text-raiffeisen-black font-bold rounded-xl shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center gap-3 text-lg"
                  style={{ pointerEvents: 'auto' }}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                  </svg>
                  Focus Map (Full Interaction)
                </button>
              </div>
            </div>
            
            {/* Fullscreen Map Modal */}
            {isMapFullscreen && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
                <div className="relative w-full h-full max-w-7xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden">
                  {/* Close Button - Left side below zoom controls */}
                  <button
                    onClick={() => setIsMapFullscreen(false)}
                    className="absolute top-20 left-4 z-10 w-12 h-12 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg flex items-center justify-center transition-colors duration-200"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  
                  {/* Full Interactive Map */}
                  <div className="w-full h-full">
                    <MapView 
                      selectedLocation={selectedLocation}
                      analysisData={analysisData}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Chat Input Below Map */}
          <div>
            <Chatbox onResponse={handleChatResponse} selectedZone={selectedLocation} />
          </div>

          {/* Analysis Results Right Under Chat */}
          {chatResponse ? (
            <div className="animate-fadeIn">
              <div className="card relative overflow-hidden">
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-raiffeisen-yellow/10 to-transparent rounded-full blur-3xl -z-10"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-blue-500/5 to-transparent rounded-full blur-3xl -z-10"></div>
                
                <div className="flex items-center justify-between mb-8 pb-4 border-b-2 border-raiffeisen-gray-200">
                    <h2 className="text-3xl font-bold text-raiffeisen-black flex items-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-raiffeisen-yellow to-yellow-300 rounded-xl flex items-center justify-center mr-4 shadow-lg">
                        <svg className="w-7 h-7 text-raiffeisen-black" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                          <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                        </svg>
                      </div>
                      AI Analysis Results
                    </h2>
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                        Analysis Complete
                      </span>
                    </div>
                  </div>
                  
                  {/* Location Coordinates - Enhanced with Map Preview */}
                  {chatResponse.coordinates && chatResponse.coordinates.latitude && (
                    <div className="mb-8 animate-fadeIn">
                      {/* Coordinate Card */}
                      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl mb-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                              <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <div>
                              <h3 className="text-xl font-bold">
                                📍 {chatResponse.coordinates.zone_name || 'Location Extracted'}
                                {chatResponse.coordinates.sub_region && (
                                  <span className="ml-2 text-blue-200 text-base">({chatResponse.coordinates.sub_region})</span>
                                )}
                              </h3>
                              <p className="text-blue-100 text-sm mt-1">
                                {chatResponse.coordinates.sub_region 
                                  ? `Specific location in ${chatResponse.coordinates.sub_region} part of zone`
                                  : 'Geographic coordinates identified'}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-mono text-2xl font-bold">
                              {chatResponse.coordinates.latitude.toFixed(6)}°N
                            </div>
                            <div className="font-mono text-2xl font-bold">
                              {chatResponse.coordinates.longitude.toFixed(6)}°E
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Static Map Preview */}
                      <div className="bg-white rounded-2xl p-6 border-2 border-blue-200 shadow-xl">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-bold text-gray-800 flex items-center">
                            <svg className="w-5 h-5 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M12 1.586l-4 4v12.828l4-4V1.586zM3.707 3.293A1 1 0 002 4v10a1 1 0 00.293.707L6 18.414V5.586L3.707 3.293zM17.707 5.293L14 1.586v12.828l2.293 2.293A1 1 0 0018 16V6a1 1 0 00-.293-.707z" clipRule="evenodd" />
                            </svg>
                            Location Preview
                          </h4>
                          <a
                            href={`https://www.google.com/maps?q=${chatResponse.coordinates.latitude},${chatResponse.coordinates.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors duration-200 flex items-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            Open in Google Maps
                          </a>
                        </div>
                        
                        {/* Static Map Image from OpenStreetMap */}
                        <div className="relative rounded-lg overflow-hidden border-2 border-gray-200">
                          <img
                            src={`https://static-maps.yandex.ru/1.x/?lang=en-US&ll=${chatResponse.coordinates.longitude},${chatResponse.coordinates.latitude}&z=15&l=map&size=650,400&pt=${chatResponse.coordinates.longitude},${chatResponse.coordinates.latitude},pm2rdm`}
                            alt={`Map of ${chatResponse.coordinates.zone_name}${chatResponse.coordinates.sub_region ? ` (${chatResponse.coordinates.sub_region})` : ''}`}
                            className="w-full h-96 object-cover"
                            onError={(e) => {
                              // Fallback to OpenStreetMap static image if Yandex fails
                              e.target.src = `https://www.openstreetmap.org/export/embed.html?bbox=${chatResponse.coordinates.longitude-0.01},${chatResponse.coordinates.latitude-0.01},${chatResponse.coordinates.longitude+0.01},${chatResponse.coordinates.latitude+0.01}&layer=mapnik&marker=${chatResponse.coordinates.latitude},${chatResponse.coordinates.longitude}`;
                            }}
                          />
                          
                          {/* Marker overlay */}
                          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-full">
                            <svg className="w-10 h-10 text-red-600 drop-shadow-lg" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>

                        {/* Coordinate Info */}
                        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <p className="text-gray-600 font-semibold mb-1">Bounds (North)</p>
                            <p className="font-mono text-gray-800">{chatResponse.coordinates.bounds?.max_lat?.toFixed(6)}°N</p>
                          </div>
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <p className="text-gray-600 font-semibold mb-1">Bounds (East)</p>
                            <p className="font-mono text-gray-800">{chatResponse.coordinates.bounds?.max_lng?.toFixed(6)}°E</p>
                          </div>
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <p className="text-gray-600 font-semibold mb-1">Bounds (South)</p>
                            <p className="font-mono text-gray-800">{chatResponse.coordinates.bounds?.min_lat?.toFixed(6)}°N</p>
                          </div>
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <p className="text-gray-600 font-semibold mb-1">Bounds (West)</p>
                            <p className="font-mono text-gray-800">{chatResponse.coordinates.bounds?.min_lng?.toFixed(6)}°E</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Response Text - Enhanced formatting */}
                  <div className="mb-8">
                    <div className="bg-gradient-to-br from-white via-raiffeisen-gray-50 to-white p-8 rounded-2xl border-2 border-raiffeisen-gray-200 shadow-lg hover:shadow-xl transition-shadow duration-300">
                      <div className="flex items-start mb-4">
                        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-sm font-semibold text-raiffeisen-gray-600 uppercase tracking-wide mb-3">Strategic Insights</h3>
                          <div className="prose prose-lg max-w-none text-raiffeisen-gray-800">
                            {typeof chatResponse.response === 'string' && chatResponse.response.split('\n\n').map((paragraph, idx) => (
                              <p key={idx} className="mb-4 leading-relaxed text-base">
                                {paragraph.split('**').map((part, i) => 
                                  i % 2 === 1 ? <strong key={i} className="text-raiffeisen-black font-bold bg-raiffeisen-yellow/20 px-1 rounded">{part}</strong> : part
                                )}
                              </p>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Chart Section - Enhanced */}
                  {chatResponse.chartData && (
                    <div className="mb-8">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-2xl font-bold text-raiffeisen-black flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mr-3 shadow-md">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                          </div>
                          Visual Analysis
                        </h3>
                      </div>
                      <div className="bg-white p-8 rounded-2xl border-2 border-raiffeisen-gray-200 shadow-xl hover:shadow-2xl transition-shadow duration-300">
                        <div style={{ maxHeight: '500px' }}>
                          {renderChart(chatResponse.chartData)}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Metrics and Recommendations - Side by Side */}
                  {(chatResponse.metrics && Object.keys(chatResponse.metrics).length > 0) || 
                   (chatResponse.recommendations && chatResponse.recommendations.length > 0) ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                      {/* Metrics Section */}
                      {chatResponse.metrics && Object.keys(chatResponse.metrics).length > 0 && (
                        <div>
                          <h3 className="text-2xl font-bold text-raiffeisen-black mb-6 flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center mr-3 shadow-md">
                              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                              </svg>
                            </div>
                            Key Performance Metrics
                          </h3>
                          <div className="grid grid-cols-2 gap-4">
                            {Object.entries(chatResponse.metrics).map(([key, value], index) => (
                              <div 
                                key={key} 
                                className="bg-gradient-to-br from-raiffeisen-yellow via-yellow-300 to-raiffeisen-yellow p-5 rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
                                style={{ animationDelay: `${index * 100}ms` }}
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <p className="text-xs text-raiffeisen-black/70 font-bold uppercase tracking-wider">
                                    {key.replace(/_/g, ' ')}
                                  </p>
                                  <svg className="w-4 h-4 text-raiffeisen-black/40 group-hover:text-raiffeisen-black/60 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                  </svg>
                                </div>
                                <p className="text-2xl font-black text-raiffeisen-black group-hover:scale-110 transition-transform origin-left">
                                  {typeof value === 'number' ? value.toLocaleString() : value}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Recommendations Section */}
                      {chatResponse.recommendations && chatResponse.recommendations.length > 0 && (
                        <div>
                          <h3 className="text-2xl font-bold text-raiffeisen-black mb-6 flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-br from-raiffeisen-yellow to-yellow-300 rounded-lg flex items-center justify-center mr-3 shadow-md">
                              <svg className="w-6 h-6 text-raiffeisen-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                              </svg>
                            </div>
                            Strategic Recommendations
                          </h3>
                          <div className="bg-gradient-to-br from-raiffeisen-black via-raiffeisen-gray-900 to-raiffeisen-black p-6 rounded-2xl shadow-2xl border border-raiffeisen-gray-800">
                            <ul className="space-y-3">
                              {chatResponse.recommendations.map((rec, index) => (
                                <li 
                                  key={index} 
                                  className="flex items-start group hover:bg-white/5 p-3 rounded-xl transition-all duration-300"
                                  style={{ animationDelay: `${index * 100}ms` }}
                                >
                                  <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-raiffeisen-yellow to-yellow-300 rounded-lg flex items-center justify-center mr-3 shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-transform">
                                    <span className="text-raiffeisen-black font-black text-sm">{index + 1}</span>
                                  </div>
                                  <div className="flex-1">
                                    <span className="text-white text-sm leading-relaxed block group-hover:text-raiffeisen-yellow transition-colors">{rec}</span>
                                  </div>
                                  <svg className="w-4 h-4 text-raiffeisen-yellow/50 group-hover:text-raiffeisen-yellow opacity-0 group-hover:opacity-100 transition-opacity ml-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                  </svg>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
        </div>
      </main>
    </div>
  );
}

export default BranchAnalysis;
