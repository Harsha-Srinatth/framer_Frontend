import React from 'react';
import { FaMapMarkerAlt, FaThermometerHalf, FaTint, FaWind, FaCloud, FaSyncAlt, FaTimes } from 'react-icons/fa';
import { clearStoredLocation } from '../utils/locationUtils';

const WeatherWidget = ({ weather, loading, error, onRetry, onDeleteLocation }) => {
  const handleDeleteLocation = () => {
    clearStoredLocation();
    if (onDeleteLocation) {
      onDeleteLocation();
    }
  };
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-5 border border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FaCloud className="text-xl text-blue-500" />
            <div>
              <p className="text-sm font-semibold text-gray-800">Loading weather...</p>
              <p className="text-xs text-gray-500">Fetching location</p>
            </div>
          </div>
          <svg className="animate-spin h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      </div>
    );
  }

  if (error || !weather) {
    const storedRegion = localStorage.getItem('region');
    const storedLocationName = localStorage.getItem('locationName');
    const hasStoredLocation = storedLocationName || storedRegion;
    
    return (
      <div className="bg-white rounded-xl shadow-lg p-5 border border-gray-100">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <FaMapMarkerAlt className="text-xl text-gray-600 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-sm text-gray-800 mb-1">
                {hasStoredLocation ? `${storedLocationName || storedRegion}` : 'Location Not Available'}
              </p>
              <p className="text-xs text-gray-500 mb-2">
                {error || 'Enable location access for weather updates'}
              </p>
              {storedRegion && (
                <p className="text-xs text-gray-600 bg-gray-50 inline-block px-2 py-1 rounded-md border border-gray-200">
                  Stored: {storedRegion}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 ml-3">
            {hasStoredLocation && (
              <button
                onClick={handleDeleteLocation}
                className="bg-red-500 hover:bg-red-600 p-2 rounded-lg transition-colors shadow-sm"
                title="Delete stored location"
              >
                <FaTimes className="text-xs text-white" />
              </button>
            )}
            {onRetry && (
              <button
                onClick={onRetry}
                className="bg-gray-100 hover:bg-gray-200 p-2 rounded-lg transition-colors"
                title="Retry location"
              >
                <FaSyncAlt className="text-xs text-gray-700" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-5 border border-gray-100">
      {/* Header with location, weather icon and delete button */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3 flex-1">
          <FaMapMarkerAlt className="text-lg text-blue-600" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-base text-gray-800 truncate">{weather.location.name}</p>
            <p className="text-xs text-gray-500">{weather.location.region}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {weather.current.icon && (
            <div className="flex items-center justify-center">
              <img 
                src={weather.current.icon.startsWith('http') ? weather.current.icon : `https:${weather.current.icon}`} 
                alt={weather.current.condition}
                className="w-12 h-12 object-contain"
              />
            </div>
          )}
          <button
            onClick={handleDeleteLocation}
            className="bg-red-500 hover:bg-red-600 p-2 rounded-lg transition-colors shadow-sm"
            title="Delete stored location"
          >
            <FaTimes className="text-xs text-white" />
          </button>
        </div>
      </div>
      
      {/* Main temperature and condition */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
        <div>
          <p className="text-4xl font-bold text-gray-800 mb-1">{weather.current.temp}°C</p>
          <p className="text-sm text-gray-600 flex items-center gap-2">
            <FaCloud className="text-base text-gray-500" />
            {weather.current.condition}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500 mb-1">Feels like</p>
          <p className="text-xl font-semibold text-gray-800">{weather.current.feelsLike}°C</p>
        </div>
      </div>
      
      {/* Weather details grid - clean and simple */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <FaThermometerHalf className="text-base text-orange-500" />
            <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Temp</p>
          </div>
          <p className="text-lg font-bold text-gray-800">{weather.current.temp}°C</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <FaTint className="text-base text-blue-500" />
            <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Humidity</p>
          </div>
          <p className="text-lg font-bold text-gray-800">{weather.current.humidity}%</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <FaWind className="text-base text-purple-500" />
            <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">Wind</p>
          </div>
          <p className="text-lg font-bold text-gray-800">{weather.current.windSpeed} km/h</p>
        </div>
      </div>
    </div>
  );
};

export default WeatherWidget;

