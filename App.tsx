
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  Wind, 
  Droplets, 
  Thermometer, 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudLightning, 
  CloudSnow, 
  CloudFog,
  MapPin,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { LocationData, WeatherData } from './types';

// WMO Weather interpretation mapping
const getWeatherConfig = (code: number) => {
  if (code === 0) return { label: 'Clear Sky', Icon: Sun, color: 'text-yellow-400' };
  if ([1, 2, 3].includes(code)) return { label: 'Partly Cloudy', Icon: Cloud, color: 'text-blue-300' };
  if ([45, 48].includes(code)) return { label: 'Foggy', Icon: CloudFog, color: 'text-gray-400' };
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return { label: 'Raining', Icon: CloudRain, color: 'text-blue-500' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: 'Snowing', Icon: CloudSnow, color: 'text-white' };
  if ([95, 96, 99].includes(code)) return { label: 'Thunderstorm', Icon: CloudLightning, color: 'text-purple-500' };
  return { label: 'Unknown', Icon: Cloud, color: 'text-gray-400' };
};

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);

  const fetchWeatherByCity = useCallback(async (cityName: string) => {
    if (!cityName.trim()) {
      setError('Please enter a city name');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Geocoding step
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('City not found. Please check spelling.');
      }

      const location: LocationData = geoData.results[0];

      // 2. Weather fetching step
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&timezone=auto`;
      const weatherRes = await fetch(weatherUrl);
      const weatherData = await weatherRes.json();

      const combinedData: WeatherData = {
        current: weatherData.current,
        location: location,
      };

      setWeather(combinedData);
      localStorage.setItem('lastCity', cityName);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const lastCity = localStorage.getItem('lastCity') || 'London';
    fetchWeatherByCity(lastCity);
  }, [fetchWeatherByCity]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchWeatherByCity(query);
  };

  const weatherConfig = weather ? getWeatherConfig(weather.current.weather_code) : null;
  const WeatherIcon = weatherConfig?.Icon || Cloud;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 blur-[120px] rounded-full"></div>

      <div className="w-full max-w-lg z-10 transition-all duration-700 ease-out translate-y-0 opacity-100">
        
        {/* Header/Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            SkyGlass Weather
          </h1>
          <p className="text-slate-400 mt-2 font-light">Real-time hyper-local forecasts</p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative group mb-8">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for a city..."
            className="w-full h-14 pl-12 pr-16 rounded-2xl glass border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all duration-300"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5 group-focus-within:text-blue-400 transition-colors" />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-10 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl font-medium transition-all duration-300 glow-btn flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
          </button>
        </form>

        {/* Error State */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400 animate-in fade-in slide-in-from-top-4 duration-300">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Main Weather Card */}
        {weather && !loading && (
          <div className="glass-card rounded-[2rem] p-8 shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-500">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <WeatherIcon size={180} />
            </div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10">
              <div className="mb-6 md:mb-0">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <MapPin size={16} />
                  <span className="text-sm font-medium tracking-wide uppercase">
                    {weather.location.country || 'Unknown Location'}
                  </span>
                </div>
                <h2 className="text-4xl font-bold">{weather.location.name}</h2>
                {weather.location.admin1 && (
                  <p className="text-slate-500 text-sm mt-1">{weather.location.admin1}</p>
                )}
              </div>

              <div className="flex flex-col items-center md:items-end">
                <div className={`p-4 rounded-3xl bg-white/5 mb-3 animate-float ${weatherConfig?.color}`}>
                  <WeatherIcon size={64} />
                </div>
                <span className="text-xl font-medium text-slate-300">
                  {weatherConfig?.label}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-4">
              <div className="flex items-center gap-4">
                <span className="text-7xl font-light tracking-tighter">
                  {Math.round(weather.current.temperature_2m)}°
                </span>
                <div className="flex flex-col text-slate-400 font-medium">
                  <span className="text-2xl">C</span>
                  <div className="flex items-center gap-1 mt-1 text-sm">
                    <Thermometer size={14} className="text-blue-400" />
                    Feels {Math.round(weather.current.apparent_temperature)}°
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-center">
                  <div className="flex items-center gap-2 text-blue-400 mb-1">
                    <Droplets size={16} />
                    <span className="text-xs uppercase font-bold opacity-70">Humidity</span>
                  </div>
                  <span className="text-xl font-semibold">{weather.current.relative_humidity_2m}%</span>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-center">
                  <div className="flex items-center gap-2 text-indigo-400 mb-1">
                    <Wind size={16} />
                    <span className="text-xs uppercase font-bold opacity-70">Wind</span>
                  </div>
                  <span className="text-xl font-semibold">{Math.round(weather.current.wind_speed_10m)} <span className="text-xs opacity-60">km/h</span></span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading State Skeleton */}
        {loading && (
          <div className="glass-card rounded-[2rem] p-8 shadow-2xl animate-pulse">
            <div className="h-8 bg-white/5 w-1/2 rounded-lg mb-4"></div>
            <div className="h-4 bg-white/5 w-1/4 rounded-lg mb-10"></div>
            <div className="flex justify-between items-end">
              <div className="h-24 bg-white/5 w-1/3 rounded-2xl"></div>
              <div className="h-32 bg-white/5 w-1/3 rounded-3xl"></div>
            </div>
          </div>
        )}

        <footer className="mt-12 text-center text-slate-600 text-xs font-medium tracking-widest uppercase">
          Powered by Open-Meteo &copy; {new Date().getFullYear()}
        </footer>
      </div>
    </div>
  );
};

export default App;
