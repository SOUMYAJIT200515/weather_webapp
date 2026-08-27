import { useState, useEffect } from 'react';
import { Search, MapPin, Play, AlertTriangle, Heart, Trash2, SplitSquareHorizontal, X, Volume2, VolumeX } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import WeatherBackground from './WeatherBackground';
import WeatherMap from './WeatherMap';
import { ambientEngine } from './audio';

type WeatherData = {
  curr: any;
  fore: any;
  aqiData: any;
};

type FavoriteCity = {
  name: string;
  temp: number;
  icon: string;
  lat: number;
  lon: number;
};

// Extracted Helper Logic
const calculateAQI = (pm25: number) => {
  if (pm25 <= 12) return Math.round((50 / 12) * pm25);
  else if (pm25 <= 35.4) return Math.round(51 + (49 / 23.3) * (pm25 - 12.1));
  return Math.round(101 + (pm25 - 35.5));
};

const estimateUV = (cloudCover: number, hour: number) => {
  if (hour < 7 || hour > 17) return 0;
  let baseUV = 2;
  if (hour >= 10 && hour <= 14) baseUV = 8;
  else if ((hour >= 9 && hour < 10) || (hour > 14 && hour <= 16)) baseUV = 5;

  let factor = 1.0;
  if (cloudCover < 20) factor = 1.0;
  else if (cloudCover < 50) factor = 0.8;
  else if (cloudCover < 80) factor = 0.5;
  else factor = 0.3;

  return +(baseUV * factor).toFixed(1);
};

const calculateMusicMood = (weatherId: number, temp: number, cloudCover: number, isDay: boolean) => {
  if (weatherId >= 200 && weatherId <= 531) {
    return !isDay ? { text: "🌧️ Rainy Night Vibe", query: "lofi beats rain" } : { text: "☔ Rainy Day Blues", query: "acoustic pop" };
  }
  if (weatherId >= 600 && weatherId <= 622) return { text: "❄️ Snowy & Cozy", query: "classical study" };
  if (weatherId >= 701 && weatherId <= 781) return { text: "🌫️ Foggy Mystery", query: "ambient electronic" };
  
  if (weatherId === 800) {
    if (isDay) return temp > 28 ? { text: "☀️ Hot Summer Hype", query: "summer hits 2024" } : { text: "☀️ Sunny & Happy", query: "upbeat pop" };
    return { text: "🌙 Clear Night", query: "deep house chill" };
  }
  
  if (weatherId >= 801 && weatherId <= 804) {
    if (cloudCover > 80) return { text: "☁️ Overcast & Chill", query: "indie folk" };
    return { text: "🌥️ Partly Cloudy", query: "soft rock" };
  }
  return { text: "🎵 Weather Mix", query: "top hits" };
};

const getAdvice = (data: WeatherData | null) => {
  if (!data) return null;
  const { curr, fore, aqiData } = data;
  const temp = curr.main.temp;
  const weatherId = curr.weather[0].id;
  const rainProb = Math.round(fore.list[0].pop * 100);
  const cloudCover = curr.clouds.all;
  
  const pm25 = aqiData.list[0].components.pm2_5;
  const aqiVal = calculateAQI(pm25);
  const uvVal = estimateUV(cloudCover, new Date().getHours());
  
  const nowTs = Date.now() / 1000;
  const isDay = nowTs >= curr.sys.sunrise && nowTs <= curr.sys.sunset;

  let outfit = '';
  if (temp < 10) outfit = "🥶 Freeze Alert! Heavy coat & gloves required.";
  else if (temp < 18) outfit = "🧥 Chilly. Light jacket recommended.";
  else if (temp < 25) outfit = "👕 Pleasant. T-shirt is perfect.";
  else if (temp < 30) outfit = "😎 Warm. Short sleeves.";
  else outfit = "🔥 Hot! Stay cool.";

  if ((weatherId >= 200 && weatherId <= 599) || rainProb > 40) outfit += " | ☔ Umbrella!";
  if (uvVal > 6) outfit += " | 🧢 Hat & sunglasses.";

  let health = '';
  let healthColor = 'text-green-700';
  let healthBg = 'bg-green-50 border-green-500';

  if (aqiVal <= 50) {
    health = "✅ Air is clean. Enjoy outdoors!";
  } else if (aqiVal <= 100) {
    health = "⚠️ Moderate air quality.";
    healthColor = 'text-yellow-600';
    healthBg = 'bg-yellow-50 border-yellow-400';
  } else if (aqiVal <= 150) {
    health = "😷 Unhealthy for Sensitive Groups.";
    healthColor = 'text-orange-600';
    healthBg = 'bg-orange-50 border-orange-400';
  } else if (aqiVal <= 200) {
    health = "⛔ Unhealthy! Wear a mask.";
    healthColor = 'text-red-700';
    healthBg = 'bg-red-50 border-red-500';
  } else {
    health = "☠️ HAZARDOUS! STAY INDOORS.";
    healthColor = 'text-purple-900';
    healthBg = 'bg-purple-100 border-purple-800';
  }

  const mood = calculateMusicMood(weatherId, temp, cloudCover, isDay);
  return { outfit, health, healthColor, healthBg, mood, uvVal, aqiVal, rainProb, cloudCover, isDay, pm25 };
};

const getAlerts = (data: WeatherData | null) => {
  if (!data) return [];
  const alerts = [];
  const temp = data.curr.main.temp;
  const weatherId = data.curr.weather[0].id;
  const wind = data.curr.wind.speed;
  
  if (weatherId >= 200 && weatherId < 300) alerts.push("THUNDERSTORM WARNING: Severe thunderstorms.");
  if (weatherId === 781 || weatherId === 771) alerts.push("SEVERE WEATHER: Tornado or squalls reported.");
  if (temp > 35) alerts.push("EXTREME HEAT ADVISORY: Temperatures dangerously high.");
  if (temp < -10) alerts.push("EXTREME COLD WARNING: Risk of frostbite.");
  if (wind > 20) alerts.push("HIGH WIND ADVISORY: Damaging winds expected.");
  
  return alerts;
};

// City Dashboard Skeleton Component
function CityDashboardSkeleton({ isSplitView, theme }: { isSplitView: boolean, theme: any }) {
  return (
    <div className="space-y-6 animate-pulse w-full">
      {/* Main Info */}
      <div className="text-center py-4 flex flex-col items-center relative">
        <div className={`absolute top-0 right-0 p-5 rounded-full ${theme.graphBg} opacity-50`}></div>
        <div className="w-28 h-28 rounded-full bg-black/10 dark:bg-white/10 mb-2 -mt-4"></div>
        <div className="h-14 w-32 bg-black/10 dark:bg-white/10 rounded mb-2"></div>
        <div className="h-6 w-24 bg-black/10 dark:bg-white/10 rounded mb-2"></div>
        <div className="h-7 w-48 bg-black/10 dark:bg-white/10 rounded"></div>
      </div>

      {/* Smart Advice Skeleton */}
      <div className={`p-4 rounded-lg border ${theme.graphBg} bg-opacity-50`}>
        <div className="h-4 w-3/4 bg-black/10 dark:bg-white/10 rounded mb-2"></div>
        <div className="h-4 w-1/2 bg-black/10 dark:bg-white/10 rounded"></div>
      </div>

      {/* Spotify Matcher Skeleton */}
      <div className="bg-[#1DB954]/50 p-4 rounded-lg flex flex-col xl:flex-row items-center justify-between gap-3 shadow-lg">
        <div className="w-full xl:w-auto flex flex-col gap-2">
          <div className="h-3 w-24 bg-white/30 rounded"></div>
          <div className="h-6 w-32 bg-white/30 rounded"></div>
        </div>
        <div className="w-24 h-9 bg-white/30 rounded-full"></div>
      </div>

      {/* Details Grid Skeleton */}
      <div className={`grid gap-3 ${isSplitView ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-4'}`}>
        {Array.from({ length: isSplitView ? 4 : 8 }).map((_, i) => (
          <div key={i} className={`${theme.graphBg} p-4 rounded-lg text-center flex flex-col items-center justify-center border border-white/10 dark:border-white/5 h-24`}>
             <div className="h-3 w-16 bg-black/10 dark:bg-white/10 rounded mb-2"></div>
             <div className="h-6 w-20 bg-black/10 dark:bg-white/10 rounded"></div>
          </div>
        ))}
      </div>
      
      {/* Graph Tabs Skeleton */}
      <div className="flex gap-2">
         <div className="h-8 w-24 bg-black/10 dark:bg-white/10 rounded-full"></div>
         <div className="h-8 w-24 bg-black/10 dark:bg-white/10 rounded-full"></div>
      </div>
      
      {/* Graph Area Skeleton */}
      <div className={`h-[250px] ${theme.graphBg} rounded-xl p-4`}>
         <div className="h-full w-full bg-black/10 dark:bg-white/10 rounded animate-pulse"></div>
      </div>
    </div>
  );
}

// City Dashboard Component
function CityDashboard({ 
  data, 
  theme,
  isFavorited,
  onToggleFavorite,
  isSplitView
}: { 
  data: WeatherData; 
  theme: any;
  isFavorited: boolean;
  onToggleFavorite: () => void;
  isSplitView: boolean;
}) {
  const [graphView, setGraphView] = useState('Next 24 Hours');
  const advice = getAdvice(data);
  const activeAlerts = getAlerts(data);
  if (!advice) return null;

  const renderGraphData = () => {
    if (graphView === 'Next 24 Hours') {
      return data.fore.list.slice(0, 8).map((item: any) => ({
        time: new Date(item.dt * 1000).toLocaleTimeString([], { hour: '2-digit', hour12: true }),
        temp: Math.round(item.main.temp * 10) / 10
      }));
    }
    if (graphView === 'Next 5 Days') {
      const map = new Map();
      data.fore.list.forEach((item: any) => {
        const date = item.dt_txt.split(' ')[0];
        if (!map.has(date)) map.set(date, []);
        map.get(date).push(item.main.temp);
      });
      const res: any[] = [];
      map.forEach((temps, date) => {
        const avg = temps.reduce((a: number, b: number) => a + b, 0) / temps.length;
        res.push({
          time: new Date(date).toLocaleDateString([], { weekday: 'short', day: 'numeric' }),
          temp: Math.round(avg * 10) / 10
        });
      });
      return res.slice(0, 5);
    }
    return [];
  };

  const graphData = renderGraphData();
  const isDayTheme = advice.isDay;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 w-full">
      {/* Weather Alerts */}
      {activeAlerts.length > 0 && (
        <div className="flex flex-col gap-3">
          {activeAlerts.map((alert, idx) => (
            <div key={idx} className="bg-red-500/10 border border-red-500/50 text-red-600 dark:text-red-400 rounded-lg p-3 flex items-start gap-2 shadow-sm backdrop-blur-sm">
              <AlertTriangle className="shrink-0 mt-0.5" size={18} />
              <p className="font-bold text-xs leading-relaxed">{alert}</p>
            </div>
          ))}
        </div>
      )}

      {/* Main Info */}
      <div className="text-center py-4 flex flex-col items-center relative">
        <button 
          onClick={onToggleFavorite}
          className={`absolute top-0 right-0 p-3 rounded-full flex items-center justify-center transition-colors ${isFavorited ? 'bg-red-50 text-red-500' : `${theme.graphBg} ${theme.subText} hover:text-red-400`}`}
          title={isFavorited ? "Remove from Favorites" : "Save to Favorites"}
        >
          <Heart size={20} fill={isFavorited ? "currentColor" : "none"} />
        </button>

        <img 
          src={`https://openweathermap.org/img/wn/${data.curr.weather[0].icon}@4x.png`} 
          alt={data.curr.weather[0].description} 
          className="w-28 h-28 object-contain drop-shadow-lg"
          title={data.curr.weather[0].description}
        />
        <h2 className="text-6xl font-bold mb-2 -mt-4">{Math.round(data.curr.main.temp * 10)/10}°C</h2>
        <p className={`${theme.subText} text-lg mb-2 transition-colors`}>Feels like {Math.round(data.curr.main.feels_like * 10)/10}°C</p>
        <p className={`${theme.headerAcc} text-xl capitalize transition-colors`}>{data.curr.weather[0].description} in {data.curr.name}</p>
      </div>

      {/* Smart Advice */}
      <div className={`p-4 rounded-lg border ${advice.healthBg} bg-opacity-90 backdrop-blur-md`}>
        <p className="text-blue-700 font-bold text-sm mb-1">👕 OUTFIT: <span className="font-medium text-blue-900">{advice.outfit}</span></p>
        <p className={`${advice.healthColor} font-bold text-sm`}>🏥 HEALTH: <span className="font-medium opacity-90">{advice.health}</span></p>
      </div>

      {/* Spotify Matcher */}
      <div className="bg-[#1DB954]/90 backdrop-blur-md text-white p-4 rounded-lg flex flex-col xl:flex-row items-center justify-between gap-3 shadow-lg">
        <div>
          <p className="font-bold text-xs opacity-90 mb-1">🎧 MOOD MATCHER</p>
          <p className="text-lg font-bold">{advice.mood.text}</p>
        </div>
        <a 
          href={`https://open.spotify.com/search/${encodeURIComponent(advice.mood.query)}/playlists`}
          target="_blank" rel="noreferrer"
          className="bg-white text-[#1DB954] px-4 py-2 text-sm rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform whitespace-nowrap"
        >
          <Play size={14} fill="currentColor" /> PLAY
        </a>
      </div>

      {/* Details Grid */}
      <div className={`grid gap-3 ${isSplitView ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-4'}`}>
        <DetailBox isDay={isDayTheme} label="HUMIDITY" value={`${data.curr.main.humidity}%`} />
        <DetailBox isDay={isDayTheme} label="WIND" value={`${data.curr.wind.speed} m/s`} />
        <DetailBox isDay={isDayTheme} label="UV INDEX" value={`${advice.uvVal}`} />
        <DetailBox isDay={isDayTheme} label="AQI" value={`${advice.aqiVal}`} />
        {!isSplitView && (
          <>
            <DetailBox isDay={isDayTheme} label="SUNRISE" value={new Date(data.curr.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} />
            <DetailBox isDay={isDayTheme} label="SUNSET" value={new Date(data.curr.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} />
            <DetailBox isDay={isDayTheme} label="PM2.5" value={`${advice.pm25}`} />
            <DetailBox isDay={isDayTheme} label="RAIN PROB" value={`${advice.rainProb}%`} />
          </>
        )}
      </div>

      {/* Map & Graph Grid */}
      <div className={`grid gap-6 mt-6 ${isSplitView ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
        {/* Graph Section */}
        <div className={`${theme.graphBg} rounded-xl p-4 border shadow-sm transition-colors bg-opacity-90 backdrop-blur-md`}>
          <div className="flex justify-between items-center mb-6">
            <h3 className={`font-bold ${theme.graphText} text-xs uppercase tracking-wider transition-colors`}>{graphView}</h3>
            <select 
              value={graphView} 
              onChange={(e) => setGraphView(e.target.value)}
              className={`${theme.inputBg} rounded px-2 py-1 focus:ring-1 focus:ring-blue-400 outline-none cursor-pointer transition-colors shadow-sm text-xs`}
            >
              <option value="Next 24 Hours">Next 24 Hours</option>
              <option value="Next 5 Days">Next 5 Days</option>
            </select>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={graphData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id={`colorTemp-${data.curr.name}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isDayTheme ? "#3b82f6" : "#54d6ff"} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={isDayTheme ? "#3b82f6" : "#54d6ff"} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDayTheme ? "#cbd5e1" : "#29425f"} opacity={isDayTheme ? 0.8 : 0.4} />
                <XAxis 
                  dataKey="time" 
                  stroke={isDayTheme ? "#64748b" : "#91a4bc"} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: isDayTheme ? '#64748b' : '#91a4bc', fontSize: 10 }} 
                  dy={10} 
                />
                <YAxis 
                  stroke={isDayTheme ? "#64748b" : "#91a4bc"} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: isDayTheme ? '#64748b' : '#91a4bc', fontSize: 10 }} 
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: theme.tooltipBg, border: theme.tooltipBorder, borderRadius: '8px', color: theme.tooltipText, fontSize: '12px' }}
                  itemStyle={{ color: isDayTheme ? '#3b82f6' : '#54d6ff', fontWeight: 'bold' }}
                  labelStyle={{ color: isDayTheme ? '#64748b' : '#91a4bc', marginBottom: '4px' }}
                  formatter={(value: any) => [`${value}°C`, 'Temp']}
                />
                <Area 
                  type="monotone" 
                  dataKey="temp" 
                  stroke={isDayTheme ? "#3b82f6" : "#54d6ff"} 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill={`url(#colorTemp-${data.curr.name})`}
                  activeDot={{ r: 4, fill: isDayTheme ? '#ffffff' : '#101d30', stroke: isDayTheme ? '#3b82f6' : '#54d6ff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weather Map Section */}
        <div className={`${theme.graphBg} rounded-xl p-4 border shadow-sm transition-colors bg-opacity-90 backdrop-blur-md`}>
          <WeatherMap lat={data.curr.coord.lat} lon={data.curr.coord.lon} />
        </div>
      </div>
    </div>
  );
}

function DetailBox({ label, value, isDay }: { label: string; value: string; isDay: boolean }) {
  const bg = isDay ? "bg-white border border-blue-100 shadow-sm" : "bg-[#14263d] border-none";
  const labelColor = isDay ? "text-slate-500" : "text-[#888]";
  const valColor = isDay ? "text-slate-900" : "text-gray-100";
  
  return (
    <div className={`${bg} rounded-lg p-4 text-center flex flex-col justify-center transition-colors duration-700`}>
      <span className={`${labelColor} text-[10px] font-bold tracking-widest mb-1 uppercase transition-colors`}>{label}</span>
      <span className={`${valColor} text-lg font-bold transition-colors truncate`}>{value}</span>
    </div>
  );
}

export default function App() {
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<WeatherData | null>(null);
  const [compareData, setCompareData] = useState<WeatherData | null>(null);
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);

  const [favorites, setFavorites] = useState<FavoriteCity[]>(() => {
    const saved = localStorage.getItem('weather_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('weather_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Audio effect
  useEffect(() => {
    if (isAudioEnabled && data) {
      const weatherId = data.curr.weather[0].id;
      ambientEngine.play(weatherId);
    } else {
      ambientEngine.stop();
    }
    return () => ambientEngine.stop();
  }, [isAudioEnabled, data]);

  const toggleAudio = () => {
    setIsAudioEnabled(!isAudioEnabled);
  };

  const fetchWeather = async (params: Record<string, string>, asCompare: boolean = false) => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams(params).toString();
      const res = await fetch(`/api/weather?${qs}`);
      if (!res.ok) {
        let errorData;
        try {
          errorData = await res.json();
        } catch (e) {
          throw new Error('Backend server is unavailable or returned an invalid response.');
        }
        throw new Error(errorData?.error || 'Failed to fetch');
      }
      
      let json;
      try {
        json = await res.json();
      } catch (e) {
        throw new Error('Invalid JSON response from server.');
      }
      
      if (asCompare) {
        setCompareData(json);
      } else {
        setData(json);
        // Clear compare data if we fetch a new primary city while not in compare mode
        if (!isCompareMode) setCompareData(null);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const searchCity = () => {
    if (!city.trim()) return;
    fetchWeather({ city: city.trim() });
  };

  const useMyLocation = () => {
    setLoading(true);
    fetch('/api/location')
      .then(async (res) => {
        if (!res.ok) throw new Error('Location fetch failed');
        try {
          return await res.json();
        } catch (e) {
          throw new Error('Invalid JSON from location API');
        }
      })
      .then(json => {
        const [lat, lon] = json.loc.split(',');
        fetchWeather({ lat, lon });
      })
      .catch(() => {
        setError('Could not fetch location data');
        setLoading(false);
      });
  };

  const advice = getAdvice(data);
  const isDayTheme = advice ? advice.isDay : true;

  // Theme configuration
  const theme = isDayTheme 
    ? {
        bg: "bg-gradient-to-br from-blue-50 to-sky-100",
        text: "text-slate-800",
        headerAcc: "text-blue-600",
        subText: "text-slate-600",
        inputBg: "bg-white border border-blue-200 text-slate-800 placeholder-slate-400",
        graphBg: "bg-white border-blue-100",
        graphText: "text-slate-800",
        tooltipBg: "#ffffff",
        tooltipText: "#1e293b",
        tooltipBorder: "1px solid #e2e8f0"
      }
    : {
        bg: "bg-[#08111f]",
        text: "text-[#f4f8ff]",
        headerAcc: "text-[#54d6ff]",
        subText: "text-[#91a4bc]",
        inputBg: "bg-[#14263d] border-none text-white placeholder-slate-500",
        graphBg: "bg-[#101d30] border-[#14263d]",
        graphText: "text-[#f4f8ff]",
        tooltipBg: "#14263d",
        tooltipText: "#fff",
        tooltipBorder: "none"
      };

  const handleFavoriteClick = (fav: FavoriteCity) => {
    if (isCompareMode && data && data.curr.name !== fav.name) {
      fetchWeather({ lat: fav.lat.toString(), lon: fav.lon.toString() }, true);
    } else {
      fetchWeather({ lat: fav.lat.toString(), lon: fav.lon.toString() }, false);
    }
  };

  return (
    <div className={`min-h-screen ${theme.bg} ${theme.text} font-sans pb-20 transition-colors duration-700 ease-in-out relative overflow-hidden`}>
      <WeatherBackground weatherId={data?.curr.weather[0].id} isDay={isDayTheme} />
      
      <div className="relative z-10">
        {/* Top Header Section */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
            <div className="flex items-center gap-4">
              <div>
                <h2 className={`${theme.headerAcc} font-bold text-sm tracking-widest mb-1 transition-colors flex items-center gap-2`}>
                  ATMOSPHERE
                </h2>
                <h1 className="text-3xl font-bold mb-1">Weather, health & mood</h1>
                <p className={`${theme.subText} text-sm transition-colors`}>A calmer way to read the sky.</p>
              </div>
            </div>
            
            <div className="flex flex-col gap-2 w-full xl:w-auto">
              <span className={`${theme.subText} text-xs font-bold tracking-wider transition-colors`}>CONTROLS & SEARCH</span>
              <div className="flex flex-wrap gap-2 items-center">
                <button
                  onClick={toggleAudio}
                  className={`${theme.graphBg} hover:opacity-80 p-2.5 rounded border transition-colors shadow-sm`}
                  title={isAudioEnabled ? "Mute Ambient Sound" : "Play Ambient Sound"}
                >
                  {isAudioEnabled ? <Volume2 size={18} className="text-blue-500" /> : <VolumeX size={18} className={theme.subText} />}
                </button>

                <button
                  onClick={() => {
                    setIsCompareMode(!isCompareMode);
                    if (isCompareMode) setCompareData(null);
                  }}
                  className={`${theme.graphBg} hover:opacity-80 p-2.5 rounded border transition-colors shadow-sm flex items-center gap-2 ${isCompareMode ? 'ring-2 ring-blue-500' : ''}`}
                  title="Split View / Compare"
                >
                  <SplitSquareHorizontal size={18} className={isCompareMode ? "text-blue-500" : theme.subText} />
                </button>

                <input 
                  type="text" 
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && searchCity()}
                  className={`${theme.inputBg} rounded px-4 py-2 focus:outline-none focus:ring-1 focus:ring-blue-400 w-full sm:w-48 transition-colors shadow-sm`}
                  placeholder="Enter city..."
                />
                <button 
                  onClick={searchCity}
                  disabled={loading}
                  className="bg-[#3578ff] hover:bg-[#5b93ff] text-white px-4 py-2 rounded font-bold transition-colors flex items-center gap-2 shadow-sm"
                >
                  <Search size={16} /> <span className="hidden sm:inline">{loading ? '...' : 'Search'}</span>
                </button>
                <button 
                  onClick={useMyLocation}
                  disabled={loading}
                  className="bg-[#1eaa82] hover:bg-[#39c99e] text-white px-4 py-2 rounded font-bold transition-colors flex items-center gap-2 shadow-sm"
                  title="My Location"
                >
                  <MapPin size={16} /> <span className="hidden sm:inline">Location</span>
                </button>
              </div>
              {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
            </div>
          </div>
        </div>

        {/* Favorites Row */}
        {favorites.length > 0 && (
          <div className="max-w-7xl mx-auto px-6 mb-6">
            <h3 className={`${theme.subText} text-xs font-bold tracking-wider mb-3 flex items-center gap-2`}>
              FAVORITE CITIES
              {isCompareMode && <span className="text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded text-[10px]">Select a city to compare</span>}
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-4 hide-scrollbar">
              {favorites.map(fav => (
                <div 
                  key={fav.name} 
                  className={`${theme.graphBg} min-w-[140px] p-4 rounded-xl shadow-sm border flex flex-col items-center cursor-pointer hover:-translate-y-1 transition-transform group`}
                  onClick={() => handleFavoriteClick(fav)}
                >
                  <div className="flex justify-between w-full items-start mb-2">
                    <span className="font-bold text-sm truncate w-full text-center">{fav.name}</span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setFavorites(favorites.filter(f => f.name !== fav.name)); }}
                      className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 absolute top-2 right-2 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <img 
                    src={`https://openweathermap.org/img/wn/${fav.icon}@2x.png`} 
                    alt={fav.name} 
                    className="w-10 h-10 object-contain"
                  />
                  <span className={`${theme.headerAcc} font-bold text-lg`}>{fav.temp}°C</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dashboards Area */}
        {loading ? (
          <div className={`max-w-7xl mx-auto px-6 pb-12 grid gap-8 ${isCompareMode ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-5xl'}`}>
            <div className={`relative ${isCompareMode ? 'bg-white/5 dark:bg-black/10 rounded-2xl p-4 md:p-6 border border-white/10 dark:border-white/5' : ''}`}>
              {isCompareMode && <h3 className={`${theme.headerAcc} font-bold text-xs tracking-wider mb-4 uppercase`}>Primary Location</h3>}
              <CityDashboardSkeleton isSplitView={isCompareMode} theme={theme} />
            </div>
            {isCompareMode && (
              <div className="relative bg-white/5 dark:bg-black/10 rounded-2xl p-4 md:p-6 border border-white/10 dark:border-white/5">
                <h3 className={`${theme.headerAcc} font-bold text-xs tracking-wider mb-4 uppercase`}>Comparison Location</h3>
                <CityDashboardSkeleton isSplitView={true} theme={theme} />
              </div>
            )}
          </div>
        ) : data && (
          <div className={`max-w-7xl mx-auto px-6 pb-12 grid gap-8 ${isCompareMode ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-5xl'}`}>
            
            {/* Primary City */}
            <div className={`relative ${isCompareMode ? 'bg-white/5 dark:bg-black/10 rounded-2xl p-4 md:p-6 border border-white/10 dark:border-white/5' : ''}`}>
              {isCompareMode && <h3 className={`${theme.headerAcc} font-bold text-xs tracking-wider mb-4 uppercase`}>Primary Location</h3>}
              <CityDashboard 
                data={data} 
                theme={theme} 
                isSplitView={isCompareMode}
                isFavorited={favorites.some(f => f.name === data.curr.name)}
                onToggleFavorite={() => {
                  if (favorites.some(f => f.name === data.curr.name)) {
                    setFavorites(favorites.filter(f => f.name !== data.curr.name));
                  } else {
                    setFavorites([...favorites, {
                      name: data.curr.name,
                      temp: Math.round(data.curr.main.temp * 10) / 10,
                      icon: data.curr.weather[0].icon,
                      lat: data.curr.coord.lat,
                      lon: data.curr.coord.lon
                    }]);
                  }
                }}
              />
            </div>

            {/* Compare City */}
            {isCompareMode && (
              <div className="relative bg-white/5 dark:bg-black/10 rounded-2xl p-4 md:p-6 border border-white/10 dark:border-white/5">
                <div className="flex justify-between items-center mb-4">
                  <h3 className={`${theme.headerAcc} font-bold text-xs tracking-wider uppercase`}>Comparison Location</h3>
                  {compareData && (
                    <button 
                      onClick={() => setCompareData(null)}
                      className={`${theme.subText} hover:text-red-400 transition-colors`}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
                
                {compareData ? (
                  <CityDashboard 
                    data={compareData} 
                    theme={theme} 
                    isSplitView={true}
                    isFavorited={favorites.some(f => f.name === compareData.curr.name)}
                    onToggleFavorite={() => {
                      if (favorites.some(f => f.name === compareData.curr.name)) {
                        setFavorites(favorites.filter(f => f.name !== compareData.curr.name));
                      } else {
                        setFavorites([...favorites, {
                          name: compareData.curr.name,
                          temp: Math.round(compareData.curr.main.temp * 10) / 10,
                          icon: compareData.curr.weather[0].icon,
                          lat: compareData.curr.coord.lat,
                          lon: compareData.curr.coord.lon
                        }]);
                      }
                    }}
                  />
                ) : (
                  <div className={`h-full min-h-[400px] flex flex-col items-center justify-center border-2 border-dashed ${theme.graphBg} rounded-xl p-8 text-center`}>
                    <SplitSquareHorizontal size={48} className={`${theme.subText} opacity-30 mb-4`} />
                    <h4 className={`${theme.text} font-bold mb-2`}>Select a city to compare</h4>
                    <p className={`${theme.subText} text-sm max-w-[250px]`}>
                      Search for another city or click on one of your favorites to view side-by-side weather data.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
