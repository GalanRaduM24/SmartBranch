import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    // Load particles.js
    if (window.particlesJS) {
      window.particlesJS('particles-js', {
        particles: {
          number: {
            value: 80,
            density: {
              enable: true,
              value_area: 800
            }
          },
          color: {
            value: '#000000'
          },
          shape: {
            type: 'circle',
            stroke: {
              width: 0,
              color: '#000000'
            },
            polygon: {
              nb_sides: 5
            }
          },
          opacity: {
            value: 0.5,
            random: false,
            anim: {
              enable: false,
              speed: 1,
              opacity_min: 0.1,
              sync: false
            }
          },
          size: {
            value: 3,
            random: true,
            anim: {
              enable: false,
              speed: 40,
              size_min: 0.1,
              sync: false
            }
          },
          line_linked: {
            enable: true,
            distance: 150,
            color: '#000000',
            opacity: 0.4,
            width: 1
          },
          move: {
            enable: true,
            speed: 2,
            direction: 'none',
            random: false,
            straight: false,
            out_mode: 'out',
            bounce: false,
            attract: {
              enable: false,
              rotateX: 600,
              rotateY: 1200
            }
          }
        },
        interactivity: {
          detect_on: 'canvas',
          events: {
            onhover: {
              enable: true,
              mode: 'repulse'
            },
            onclick: {
              enable: true,
              mode: 'push'
            },
            resize: true
          },
          modes: {
            grab: {
              distance: 400,
              line_linked: {
                opacity: 1
              }
            },
            bubble: {
              distance: 400,
              size: 40,
              duration: 2,
              opacity: 8,
              speed: 3
            },
            repulse: {
              distance: 100,
              duration: 0.4
            },
            push: {
              particles_nb: 4
            },
            remove: {
              particles_nb: 2
            }
          }
        },
        retina_detect: true
      });
    }
  }, []);

  const features = [
    {
      icon: '📊',
      title: 'AI-Powered Analysis',
      description: 'Advanced machine learning algorithms analyze demographics, competition, and market potential to identify optimal branch locations.'
    },
    {
      icon: '🗺️',
      title: 'Interactive Mapping',
      description: 'Visualize all potential locations on an interactive map with color-coded profit scores and competitor insights.'
    },
    {
      icon: '💰',
      title: 'Profit Forecasting',
      description: 'Get accurate profit predictions based on population density, average income, foot traffic, and competitive landscape.'
    },
    {
      icon: '📈',
      title: 'Market Intelligence',
      description: 'Real-time data on competitor branches, their ratings, and market saturation to make informed decisions.'
    },
    {
      icon: '⚡',
      title: 'Instant Recommendations',
      description: 'Receive AI-generated recommendations for each location with actionable insights and risk assessments.'
    },
    {
      icon: '🎯',
      title: 'Strategic Planning',
      description: 'Filter and prioritize locations based on custom criteria to align with your expansion strategy.'
    }
  ];

  const benefits = [
    {
      metric: '85%',
      label: 'Accuracy Rate',
      description: 'in branch performance predictions'
    },
    {
      metric: '3x',
      label: 'Faster Decisions',
      description: 'compared to traditional analysis'
    },
    {
      metric: '247',
      label: 'Locations Analyzed',
      description: 'across Bucharest area'
    },
    {
      metric: '40%',
      label: 'Cost Reduction',
      description: 'in market research expenses'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-raiffeisen-gray-50 via-white to-raiffeisen-yellow/10">
      {/* Hero Section */}
      <div className="relative overflow-hidden min-h-[600px] bg-gradient-to-br from-raiffeisen-gray-50 via-white to-raiffeisen-yellow/10">
        <div 
          id="particles-js"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
          }}
        ></div>
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div>
              <div className="inline-block mb-6">
                <span className="bg-raiffeisen-yellow text-raiffeisen-black text-sm font-bold px-4 py-2 rounded-full">
                  AI-Powered Location Intelligence
                </span>
              </div>
              <h1 
                className="text-5xl lg:text-6xl font-black mb-6 text-raiffeisen-black" 
                style={{ 
                  fontWeight: 900,
                  WebkitTextStroke: '0.5px black',
                  textShadow: '0 0 1px rgba(0,0,0,0.3)'
                }}
              >
                Make Smarter Branch
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-raiffeisen-black to-raiffeisen-gray-600">
                  Expansion Decisions
                </span>
              </h1>
              <p className="text-xl text-raiffeisen-gray-600 mb-10 leading-relaxed">
                SmartBranch uses advanced AI and market data to identify the most profitable
                locations for your next Raiffeisen branch. Save time, reduce risk, and maximize ROI.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => navigate('/branch-analysis')}
                  className="btn-primary text-lg px-8 py-4"
                >
                  Start Analysis
                </button>
                <button className="btn-secondary text-lg px-8 py-4">
                  View Demo
                </button>
              </div>
            </div>
            
            {/* Right Image */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-raiffeisen-yellow/30 to-transparent rounded-2xl transform rotate-3"></div>
              <img 
                src="https://ziarulnews.ro/wp-content/uploads/2023/03/Agentie-Raiffeisen-AFI-Cotroceni.jpg"
                alt="Raiffeisen Branch"
                className="relative rounded-2xl shadow-2xl w-full h-auto transform hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="bg-raiffeisen-black text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <div key={index} className="text-center">
                <div className="text-5xl font-bold text-raiffeisen-yellow mb-2">
                  {benefit.metric}
                </div>
                <div className="text-xl font-semibold mb-1">
                  {benefit.label}
                </div>
                <div className="text-raiffeisen-gray-400 text-sm">
                  {benefit.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-raiffeisen-black mb-4">
            Powerful Features
          </h2>
          <p className="text-xl text-raiffeisen-gray-600 max-w-2xl mx-auto">
            Everything you need to make data-driven decisions about branch expansion
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="card hover:border-raiffeisen-yellow transition-all duration-300"
            >
              <div className="text-5xl mb-4">{feature.icon}</div>
              <h3 className="text-2xl font-bold text-raiffeisen-black mb-3">
                {feature.title}
              </h3>
              <p className="text-raiffeisen-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* How It Works Section */}
      <div className="bg-gradient-to-br from-raiffeisen-gray-50 to-raiffeisen-yellow/5 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-raiffeisen-black mb-4">
              How It Works
            </h2>
            <p className="text-xl text-raiffeisen-gray-600">
              Simple, fast, and accurate - in just 3 steps
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {[1, 2, 3].map((step, index) => (
                <div key={step} className="flex gap-6 mb-12 last:mb-0">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-full bg-raiffeisen-yellow flex items-center justify-center text-2xl font-bold text-raiffeisen-black shadow-lg">
                      {step}
                    </div>
                  </div>
                  <div className="flex-grow pt-2">
                    <h3 className="text-2xl font-bold text-raiffeisen-black mb-2">
                      {step === 1 && 'Select Location Zone'}
                      {step === 2 && 'Analyze Market Data'}
                      {step === 3 && 'Get Recommendations'}
                    </h3>
                    <p className="text-raiffeisen-gray-600 text-lg">
                      {step === 1 && 'Choose an area on the interactive map or search for a specific location in Bucharest.'}
                      {step === 2 && 'Our AI instantly analyzes demographics, competition, foot traffic, and market saturation.'}
                      {step === 3 && 'Review profit scores, risk assessments, and actionable recommendations for each location.'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-raiffeisen-black text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Find Your Next Branch Location?
          </h2>
          <p className="text-xl text-raiffeisen-gray-300 mb-10 max-w-2xl mx-auto">
            Join the future of strategic branch planning with AI-powered insights
          </p>
          <button 
            onClick={() => navigate('/branch-analysis')}
            className="bg-raiffeisen-yellow text-raiffeisen-black font-bold text-lg px-10 py-4 rounded-lg hover:bg-yellow-400 transition-all duration-200 shadow-xl hover:shadow-2xl transform hover:scale-105"
          >
            Launch Branch Analysis Tool
          </button>
        </div>
      </div>
    </div>
  );
}

export default Home;
