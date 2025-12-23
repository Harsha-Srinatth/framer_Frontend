import { useState, useEffect } from 'react';

export const useGeolocation = () => {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if location is stored in localStorage first
    const storedLat = localStorage.getItem('lat');
    const storedLon = localStorage.getItem('lon');
    
    if (storedLat && storedLon && !isNaN(parseFloat(storedLat)) && !isNaN(parseFloat(storedLon))) {
      const lat = parseFloat(storedLat);
      const lon = parseFloat(storedLon);
      
      // Validate coordinates are reasonable
      if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
        setLocation({
          latitude: lat,
          longitude: lon
        });
        setLoading(false);
        // Still try to update location in background
        updateLocation();
        return;
      } else {
        // Invalid stored coordinates, clear them
        localStorage.removeItem('lat');
        localStorage.removeItem('lon');
      }
    }

    // Get location from browser
    updateLocation();
  }, []);

  const updateLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          
          // Store in localStorage
          localStorage.setItem('lat', lat.toString());
          localStorage.setItem('lon', lon.toString());
          
          setLocation({
            latitude: lat,
            longitude: lon
          });
          setLoading(false);
          setError(null);
        },
        (error) => {
          console.log('Geolocation error:', error);
          
          // If we have stored location, use it
          const storedLat = localStorage.getItem('lat');
          const storedLon = localStorage.getItem('lon');
          
          if (storedLat && storedLon) {
            setLocation({
              latitude: parseFloat(storedLat),
              longitude: parseFloat(storedLon)
            });
            setError('Using stored location. Enable location access for real-time updates.');
          } else {
            setError('Location access denied. Please enable location in browser settings or use stored location.');
          }
          setLoading(false);
        },
        {
          enableHighAccuracy: false, // Changed to false for faster response
          timeout: 5000, // Reduced timeout
          maximumAge: 3600000 // Cache for 1 hour
        }
      );
    } else {
      // Check if we have stored location
      const storedLat = localStorage.getItem('lat');
      const storedLon = localStorage.getItem('lon');
      
      if (storedLat && storedLon) {
        setLocation({
          latitude: parseFloat(storedLat),
          longitude: parseFloat(storedLon)
        });
        setError('Geolocation not supported. Using stored location.');
      } else {
        setError('Geolocation is not supported by your browser.');
      }
      setLoading(false);
    }
  };

  return { location, loading, error, updateLocation };
};

