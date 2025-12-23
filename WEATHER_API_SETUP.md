# Weather API Setup Guide

## Getting Your Free Weather API Key

1. Visit [WeatherAPI.com](https://www.weatherapi.com/)
2. Sign up for a free account
3. Get your API key from the dashboard
4. Create a `.env` file in the `Frontend` directory
5. Add your API key:

```
VITE_WEATHER_API_KEY=your_actual_api_key_here
```

## Features Enabled

- ✅ Automatic location detection using browser Geolocation API
- ✅ Weather data fetched based on your location
- ✅ Location stored in localStorage (no repeated permission requests)
- ✅ Auto-fill region in form fields
- ✅ Auto-fill temperature and humidity from weather data
- ✅ Smart alerts based on location and weather conditions

## Alerts

The system automatically shows alerts for:
- 🌧️ Monsoon season (India, June-September)
- 🌾 Wheat season (Punjab, October-March)
- 🔥 High temperature warnings (>35°C)
- 💧 Low humidity warnings (<30%)

