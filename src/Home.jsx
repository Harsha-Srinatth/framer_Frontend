import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChartLine, FaSearch, FaExclamationTriangle, FaFlask, FaArrowRight, FaPlay } from 'react-icons/fa';
import { GiWheat } from 'react-icons/gi';
import { useGeolocation } from './hooks/useGeolocation';
import { useWeather } from './hooks/useWeather';
import WeatherWidget from './components/WeatherWidget';
import AlertBanner from './components/AlertBanner';

const Home = () => {
  const navigate = useNavigate();
  const { location, loading: locationLoading, error: locationError, updateLocation } = useGeolocation();
  const { weather, loading: weatherLoading, error: weatherError } = useWeather(
    location?.latitude,
    location?.longitude
  );
  const [demoMode, setDemoMode] = useState(false);

  const handleRetryLocation = () => {
    updateLocation();
  };

  const handleDemoAlerts = () => {
    setDemoMode(true);
    // Reset demo mode after all alerts are shown (4 alerts * 1.5s = 6s + buffer)
    setTimeout(() => {
      setDemoMode(false);
    }, 8000);
  };

  const features = [
    {
      id: 'dashboard',
      title: 'Crop Recommendation',
      description: 'Get intelligent crop recommendations based on your farming conditions with season-aware suggestions',
      icon: FaChartLine,
      color: 'green',
      path: '/dashboard',
      priority: 1
    },
    {
      id: 'disease',
      title: 'Disease Detection',
      description: 'Upload crop images to detect diseases and get expert solutions with audio explanations',
      icon: FaSearch,
      color: 'blue',
      path: '/image-decise',
      priority: 2
    },
    {
      id: 'loss-prevention',
      title: 'Loss Prevention',
      description: 'Analyze crop risks before planting - know what could go wrong and find better alternatives',
      icon: FaExclamationTriangle,
      color: 'yellow',
      path: '/loss-prevention',
      priority: 3
    },
    {
      id: 'fertilizer',
      title: 'Fertilizer Guide',
      description: 'Get personalized fertilizer recommendations based on your crop and soil nutrients',
      icon: FaFlask,
      color: 'purple',
      path: '/fertilizer',
      priority: 4
    }
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-green-50 via-blue-50 to-yellow-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Alert Banner - Top Right */}
      <AlertBanner weather={weather} demoMode={demoMode} />
      
      {/* Demo Button - Top Left */}
      <button
        onClick={handleDemoAlerts}
        className="fixed top-4 left-4 z-50 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 transition-colors text-sm font-semibold"
        title="Click to see all alert types in action"
      >
        <FaPlay className="text-xs" />
        Demo Alerts
      </button>

      <div className="max-w-7xl mx-auto">
        {/* Hero Section - Top */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="bg-white rounded-full p-4 shadow-lg">
              <GiWheat className="text-5xl text-green-600" />
            </div>
            <h1 className="text-5xl sm:text-6xl font-bold text-gray-800">
              🌾 Farmer Assistant
            </h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your intelligent farming companion - Get expert crop recommendations, disease detection, 
            risk analysis, and fertilizer guidance all in one place
          </p>
        </div>

        {/* Weather Widget - Below Heading */}
        <div className="mb-12">
          <WeatherWidget 
            weather={weather}
            loading={locationLoading || weatherLoading}
            error={locationError || weatherError}
            onRetry={handleRetryLocation}
            onDeleteLocation={handleRetryLocation}
          />
        </div>

        {/* Features Grid - Ordered by Priority */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {features
            .sort((a, b) => a.priority - b.priority)
            .map((feature) => {
              const IconComponent = feature.icon;
              const colorClasses = {
                green: 'bg-green-500 hover:bg-green-600 border-green-600',
                blue: 'bg-blue-500 hover:bg-blue-600 border-blue-600',
                yellow: 'bg-yellow-500 hover:bg-yellow-600 border-yellow-600',
                purple: 'bg-purple-500 hover:bg-purple-600 border-purple-600'
              };

              return (
                <div
                  key={feature.id}
                  onClick={() => navigate(feature.path)}
                  className="bg-white rounded-xl shadow-lg p-6 cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl border-2 border-transparent hover:border-gray-200"
                >
                  <div className="flex items-start gap-4">
                    <div className={`${colorClasses[feature.color]} text-white p-4 rounded-lg`}>
                      <IconComponent className="text-2xl" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-800 mb-2">{feature.title}</h3>
                      <p className="text-gray-600 mb-4">{feature.description}</p>
                      <button
                        className={`inline-flex items-center gap-2 px-4 py-2 ${colorClasses[feature.color]} text-white rounded-lg font-semibold transition-colors`}
                      >
                        Get Started
                        <FaArrowRight />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Quick Stats or Info */}
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Why Choose Farmer Assistant?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="text-4xl mb-2">🎯</div>
              <h3 className="font-bold text-gray-800 mb-2">Smart Recommendations</h3>
              <p className="text-gray-600">AI-powered crop suggestions based on your specific conditions</p>
            </div>
            <div>
              <div className="text-4xl mb-2">🛡️</div>
              <h3 className="font-bold text-gray-800 mb-2">Risk Prevention</h3>
              <p className="text-gray-600">Avoid losses by analyzing risks before planting</p>
            </div>
            <div>
              <div className="text-4xl mb-2">🔊</div>
              <h3 className="font-bold text-gray-800 mb-2">Audio Support</h3>
              <p className="text-gray-600">Hear explanations in simple words for easy understanding</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

