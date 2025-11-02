import React, { useState } from 'react';
import { processUserInput } from '../services/agentService';

const Chatbox = ({ onResponse, selectedZone }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);

    try {
      // Process with Claude via AWS Bedrock
      const response = await processUserInput(userMessage, selectedZone);
      
      console.log('✅ Received response from Claude:', response);
      
      // Pass response to parent component
      if (onResponse) {
        console.log('📤 Calling onResponse callback...');
        onResponse(response);
      } else {
        console.warn('⚠️ onResponse callback not provided!');
      }
    } catch (error) {
      console.error('Chat error:', error);
      if (onResponse) {
        onResponse({
          response: 'Sorry, I encountered an error. Please try again.',
          metrics: {},
          recommendations: [],
          chartData: null
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="card relative overflow-hidden group hover:shadow-2xl transition-all duration-300">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-raiffeisen-yellow/5 via-transparent to-raiffeisen-yellow/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      <div className="relative">
        <div className="flex items-center mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-raiffeisen-yellow to-yellow-300 rounded-xl flex items-center justify-center mr-3 shadow-md">
            <svg className="w-6 h-6 text-raiffeisen-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-raiffeisen-black">
              AI Strategic Advisor
            </h3>
            <p className="text-xs text-raiffeisen-gray-600">Powered by AWS Bedrock Claude</p>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about zones, profitability, demographics, competition..."
              className="w-full px-5 py-4 pr-12 border-2 border-raiffeisen-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-raiffeisen-yellow focus:border-raiffeisen-yellow transition-all duration-200 text-sm placeholder-raiffeisen-gray-400"
              disabled={isLoading}
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <svg className="w-5 h-5 text-raiffeisen-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="w-full bg-gradient-to-r from-raiffeisen-yellow to-yellow-300 hover:from-yellow-300 hover:to-raiffeisen-yellow text-raiffeisen-black font-bold py-4 px-6 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span>Analyze with AI</span>
              </>
            )}
          </button>
        </form>
        
        {/* Quick suggestion chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => setInput('What are the top 3 zones for expansion?')}
            disabled={isLoading}
            className="text-xs px-3 py-1.5 bg-raiffeisen-gray-100 hover:bg-raiffeisen-gray-200 text-raiffeisen-gray-700 rounded-full transition-colors duration-200 disabled:opacity-50"
          >
            💡 Top zones
          </button>
          <button
            onClick={() => setInput('Compare competition levels across zones')}
            disabled={isLoading}
            className="text-xs px-3 py-1.5 bg-raiffeisen-gray-100 hover:bg-raiffeisen-gray-200 text-raiffeisen-gray-700 rounded-full transition-colors duration-200 disabled:opacity-50"
          >
            📊 Competition
          </button>
          <button
            onClick={() => setInput('Show demographics of high-income areas')}
            disabled={isLoading}
            className="text-xs px-3 py-1.5 bg-raiffeisen-gray-100 hover:bg-raiffeisen-gray-200 text-raiffeisen-gray-700 rounded-full transition-colors duration-200 disabled:opacity-50"
          >
            👥 Demographics
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbox;
