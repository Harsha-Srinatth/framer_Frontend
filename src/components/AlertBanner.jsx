import React, { useState } from 'react';
import { FaExclamationTriangle, FaCheckCircle, FaTimes, FaCloudRain, FaSeedling, FaFire } from 'react-icons/fa'
// import {clearStoredLocation} from '../utils/locationUtils';

// Dummy weather data for demo mode
const dummyWeatherData = {
  location: {
    country: 'India',
    region: 'Punjab',
    name: 'Ludhiana'
  },
  current: {
    temp: 38, // High temperature for heat alert
    humidity: 25 // Low humidity for humidity alert
  }
};

const AlertBanner = ({ weather, demoMode = false }) => {
  const [alerts, setAlerts] = useState([]);
  const [dismissed, setDismissed] = useState(new Set());
  const [visibleAlertsCount, setVisibleAlertsCount] = useState(0);
  const [isDemoRunning, setIsDemoRunning] = useState(false);

  // Generate all possible alerts (for demo)
  const generateAllAlerts = () => {
    return [
      {
        id: 'monsoon',
        type: 'info',
        icon: FaCloudRain,
        title: 'Monsoon Season Active',
        message: 'Monsoon season is here. Plan your crops accordingly and ensure proper drainage.',
        color: 'blue'
      },
      {
        id: 'wheat',
        type: 'info',
        icon: FaSeedling,
        title: 'Wheat Season',
        message: 'Perfect time for wheat cultivation in Punjab. Ensure proper irrigation and soil preparation.',
        color: 'green'
      },
      {
        id: 'heat',
        type: 'warning',
        icon: FaFire,
        title: 'High Temperature Alert',
        message: 'Temperature is 38°C. Provide shade and extra water to crops.',
        color: 'red'
      },
      {
        id: 'humidity',
        type: 'warning',
        icon: FaExclamationTriangle,
        title: 'Low Humidity Warning',
        message: 'Humidity is very low (25%). Increase irrigation frequency to prevent crop stress.',
        color: 'yellow'
      }
    ];
  };

  // Generate alerts based on weather data
  const generateAlertsFromWeather = (weatherData) => {
    if (!weatherData || !weatherData.location) return [];

    const newAlerts = [];
    const loc = weatherData.location;
    const current = weatherData.current;

    // India Monsoon Alert
    if (loc.country === 'India') {
      const currentMonth = new Date().getMonth() + 1; // 1-12
      if (currentMonth >= 6 && currentMonth <= 9) {
        newAlerts.push({
          id: 'monsoon',
          type: 'info',
          icon: FaCloudRain,
          title: 'Monsoon Season Active',
          message: 'Monsoon season is here. Plan your crops accordingly and ensure proper drainage.',
          color: 'blue'
        });
      }
    }

    // Punjab Wheat Advice
    if (loc.region === 'Punjab' || loc.region === 'Punjab State') {
      const currentMonth = new Date().getMonth() + 1;
      if (currentMonth >= 10 || currentMonth <= 3) {
        newAlerts.push({
          id: 'wheat',
          type: 'info',
          icon: FaSeedling,
          title: 'Wheat Season',
          message: 'Perfect time for wheat cultivation in Punjab. Ensure proper irrigation and soil preparation.',
          color: 'green'
        });
      }
    }

    // Heat Stress Alert
    if (current && current.temp > 35) {
      newAlerts.push({
        id: 'heat',
        type: 'warning',
        icon: FaFire,
        title: 'High Temperature Alert',
        message: `Temperature is ${current.temp}°C. Provide shade and extra water to crops.`,
        color: 'red'
      });
    }

    // Low Humidity Alert
    if (current && current.humidity < 30) {
      newAlerts.push({
        id: 'humidity',
        type: 'warning',
        icon: FaExclamationTriangle,
        title: 'Low Humidity Warning',
        message: 'Humidity is very low. Increase irrigation frequency to prevent crop stress.',
        color: 'yellow'
      });
    }

    return newAlerts;
  };

  // Demo mode: show alerts sequentially
  React.useEffect(() => {
    if (demoMode) {
      setIsDemoRunning(true);
      setDismissed(new Set());
      setVisibleAlertsCount(0);
      const allAlerts = generateAllAlerts();
      setAlerts(allAlerts);

      // Show alerts one by one
      const timeouts = [];
      allAlerts.forEach((alert, index) => {
        const timeout = setTimeout(() => {
          setVisibleAlertsCount(prev => Math.max(prev, index + 1));
        }, index * 1500); // 1.5 seconds between each alert
        timeouts.push(timeout);
      });

      return () => {
        timeouts.forEach(timeout => clearTimeout(timeout));
        setIsDemoRunning(false);
      };
    } else {
      // Normal mode: use real weather data
      setIsDemoRunning(false);
      if (weather) {
        const newAlerts = generateAlertsFromWeather(weather);
        setAlerts(newAlerts);
        setVisibleAlertsCount(newAlerts.length);
      } else {
        setAlerts([]);
        setVisibleAlertsCount(0);
      }
    }
  }, [demoMode, weather]);

  const handleDismiss = (id) => {
    setDismissed(prev => new Set([...prev, id]));
  };

  const visibleAlerts = alerts
    .filter(alert => !dismissed.has(alert.id))
    .slice(0, demoMode ? visibleAlertsCount : undefined);

  if (visibleAlerts.length === 0) return null;

  const getAlertStyles = (color) => {
    const styles = {
      blue: 'bg-blue-50 border-blue-500 text-blue-700',
      green: 'bg-green-50 border-green-500 text-green-700',
      yellow: 'bg-yellow-50 border-yellow-500 text-yellow-700',
      red: 'bg-red-50 border-red-500 text-red-700'
    };
    return styles[color] || styles.blue;
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-md">
      {visibleAlerts.map((alert) => {
        const IconComponent = alert.icon;
        return (
          <div
            key={alert.id}
            className={`${getAlertStyles(alert.color)} border-l-4 rounded-lg shadow-lg p-4 flex items-start gap-3 animate-slide-in`}
          >
            <IconComponent className="text-2xl shrink-0 mt-1" />
            <div className="flex-1">
              <h4 className="font-bold mb-1">{alert.title}</h4>
              <p className="text-sm">{alert.message}</p>
            </div>
            <button
              onClick={() => {handleDismiss(alert.id)}}
              className="shrink-0 text-gray-500 hover:text-gray-700"
            >
              <FaTimes />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default AlertBanner;
