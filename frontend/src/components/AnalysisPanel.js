import React from 'react';

const AnalysisPanel = ({ location, data }) => {
  const metrics = [
    {
      title: 'Total Locations Analyzed',
      value: '247',
      trend: '+12%',
      trendUp: true,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      )
    },
    {
      title: 'High Potential Zones',
      value: '23',
      trend: '+5',
      trendUp: true,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      )
    }
  ];

  const scores = [
    { label: 'Population Density', value: 85, color: 'bg-gradient-to-r from-green-400 to-green-600', icon: '👥' },
    { label: 'Avg. Income', value: 72, color: 'bg-gradient-to-r from-blue-400 to-blue-600', icon: '💰' },
    { label: 'Competition Level', value: 45, color: 'bg-gradient-to-r from-yellow-400 to-yellow-600', icon: '🏢' },
    { label: 'Foot Traffic', value: 68, color: 'bg-gradient-to-r from-purple-400 to-purple-600', icon: '🚶' },
    { label: 'Accessibility', value: 90, color: 'bg-gradient-to-r from-indigo-400 to-indigo-600', icon: '🚗' },
  ];

  const competitors = [
    { name: 'BT - AFI Cotroceni', distance: '0.5 km', rating: 3.04, threat: 'high' },
    { name: 'BCR - Plaza Mall', distance: '0.8 km', rating: 4.2, threat: 'medium' },
    { name: 'ING - Office Cotroceni', distance: '1.2 km', rating: 4.0, threat: 'low' },
  ];

  return (
    <div className="space-y-6 animate-slideInRight">
      {/* Key Metrics - Enhanced */}
      <div className="space-y-4">
        {metrics.map((metric, index) => (
          <div 
            key={index} 
            className="card group hover:scale-105 transition-transform duration-300 cursor-pointer relative overflow-hidden"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-r from-raiffeisen-yellow/0 via-raiffeisen-yellow/10 to-raiffeisen-yellow/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-shimmer"></div>
            
            <div className="relative flex items-center justify-between">
              <div className="flex-1">
                <p className="text-raiffeisen-gray-600 text-xs font-semibold mb-2 uppercase tracking-wide">
                  {metric.title}
                </p>
                <div className="flex items-baseline space-x-2">
                  <p className="text-3xl font-black text-raiffeisen-black">
                    {metric.value}
                  </p>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${metric.trendUp ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {metric.trend}
                  </span>
                </div>
              </div>
              <div className="bg-gradient-to-br from-raiffeisen-yellow to-yellow-300 p-3 rounded-xl text-raiffeisen-black shadow-md group-hover:scale-110 transition-transform">
                {metric.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Profit Potential Score - Enhanced */}
      <div className="card bg-gradient-to-br from-raiffeisen-yellow via-yellow-300 to-raiffeisen-yellow text-raiffeisen-black relative overflow-hidden group hover:scale-105 transition-transform duration-300">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-black/10 rounded-full blur-2xl"></div>
        
        <div className="relative text-center">
          <div className="inline-flex items-center justify-center mb-3">
            <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <p className="text-sm font-bold uppercase tracking-wide">Profit Potential Score</p>
          </div>
          <div className="text-7xl font-black mb-2 group-hover:scale-110 transition-transform">8.4</div>
          <p className="text-sm font-semibold opacity-80 mb-4">Out of 10 - Excellent</p>
          <div className="flex justify-center space-x-1">
            {[...Array(10)].map((_, i) => (
              <div
                key={i}
                className={`h-3 w-10 rounded-full transition-all duration-500 ${
                  i < 8 ? 'bg-raiffeisen-black shadow-md' : 'bg-raiffeisen-black/20'
                }`}
                style={{ transitionDelay: `${i * 50}ms` }}
              ></div>
            ))}
          </div>
        </div>
      </div>

      {/* Analysis Scores - Enhanced */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-raiffeisen-black">Key Indicators</h3>
          <svg className="w-5 h-5 text-raiffeisen-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div className="space-y-5">
          {scores.map((score, index) => (
            <div key={index} className="group">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">{score.icon}</span>
                  <span className="text-sm font-semibold text-raiffeisen-gray-700 group-hover:text-raiffeisen-black transition-colors">
                    {score.label}
                  </span>
                </div>
                <span className="text-lg font-black text-raiffeisen-black">
                  {score.value}%
                </span>
              </div>
              <div className="w-full bg-raiffeisen-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className={`${score.color} h-3 rounded-full transition-all duration-700 shadow-lg group-hover:shadow-xl`}
                  style={{ 
                    width: `${score.value}%`,
                    transitionDelay: `${index * 100}ms`
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Nearby Competitors - Enhanced */}
      <div className="card">
        <h3 className="text-xl font-bold text-raiffeisen-black mb-5 flex items-center">
          <svg className="w-6 h-6 mr-2 text-raiffeisen-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Nearby Competitors
        </h3>
        <div className="space-y-3">
          {competitors.map((competitor, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 bg-gradient-to-r from-raiffeisen-gray-50 to-white rounded-xl hover:shadow-lg transition-all duration-300 border border-raiffeisen-gray-200 hover:border-raiffeisen-yellow cursor-pointer group"
            >
              <div className="flex-1">
                <p className="text-sm font-bold text-raiffeisen-black group-hover:text-raiffeisen-yellow transition-colors">
                  {competitor.name}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-xs text-raiffeisen-gray-500">📍 {competitor.distance}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    competitor.threat === 'high' ? 'bg-red-100 text-red-700' :
                    competitor.threat === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {competitor.threat} threat
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-1 bg-gradient-to-r from-raiffeisen-yellow to-yellow-300 px-3 py-2 rounded-lg shadow-md">
                <svg className="w-4 h-4 text-raiffeisen-black" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="text-sm font-black text-raiffeisen-black">
                  {competitor.rating}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Recommendations - Enhanced */}
      <div className="card bg-gradient-to-br from-raiffeisen-black via-raiffeisen-gray-900 to-raiffeisen-black text-white relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-raiffeisen-yellow/10 rounded-full blur-3xl"></div>
        
        <div className="relative">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <svg className="w-6 h-6 mr-2 text-raiffeisen-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            AI Recommendations
          </h3>
          <ul className="space-y-3 text-sm mb-5">
            <li className="flex items-start group/item hover:bg-white/5 p-2 rounded-lg transition-colors">
              <div className="w-6 h-6 bg-raiffeisen-yellow rounded-lg flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                <svg className="w-4 h-4 text-raiffeisen-black" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="text-raiffeisen-gray-200 group-hover/item:text-white transition-colors">
                High-income area with growing population
              </span>
            </li>
            <li className="flex items-start group/item hover:bg-white/5 p-2 rounded-lg transition-colors">
              <div className="w-6 h-6 bg-raiffeisen-yellow rounded-lg flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                <svg className="w-4 h-4 text-raiffeisen-black" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="text-raiffeisen-gray-200 group-hover/item:text-white transition-colors">
                Moderate competition, good differentiation opportunity
              </span>
            </li>
            <li className="flex items-start group/item hover:bg-white/5 p-2 rounded-lg transition-colors">
              <div className="w-6 h-6 bg-raiffeisen-yellow rounded-lg flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                <svg className="w-4 h-4 text-raiffeisen-black" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="text-raiffeisen-gray-200 group-hover/item:text-white transition-colors">
                Extended hours recommended (10:00-22:00)
              </span>
            </li>
          </ul>
          <button className="w-full bg-gradient-to-r from-raiffeisen-yellow to-yellow-300 text-raiffeisen-black font-bold py-3 px-4 rounded-xl hover:from-yellow-300 hover:to-raiffeisen-yellow transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:-translate-y-0.5 flex items-center justify-center space-x-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Generate Full Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnalysisPanel;
