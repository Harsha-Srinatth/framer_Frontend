import { useState, useEffect } from 'react';
import { WEATHER_API_KEY, WEATHER_API_URL } from '../config/weatherConfig';

export const useWeather = (latitude, longitude) => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!latitude || !longitude) return;
    
    // Check if API key is configured
    if (!WEATHER_API_KEY || WEATHER_API_KEY.trim() === '') {
      setError('Weather API key not configured. Please set VITE_WEATHER_API_KEY in .env file.');
      setLoading(false);
      return;
    }

    const fetchWeather = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `${WEATHER_API_URL}?key=${WEATHER_API_KEY}&q=${latitude},${longitude}&aqi=no`
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error?.message || 'Weather API error');
        }

        const data = await response.json();
        
        setWeather({
          location: {
            name: data.location.name,
            region: data.location.region,
            country: data.location.country
          },
          current: {
            temp: data.current.temp_c,
            condition: data.current.condition.text,
            icon: data.current.condition.icon,
            humidity: data.current.humidity,
            windSpeed: data.current.wind_kph,
            feelsLike: data.current.feelslike_c
          }
        });
      } catch (err) {
        console.error('Weather fetch error:', err);
        setError(err.message || 'Unable to fetch weather data');
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [latitude, longitude]);

  return { weather, loading, error };
};

