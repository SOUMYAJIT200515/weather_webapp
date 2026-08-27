import React, { useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

type WeatherMapProps = {
  lat: number;
  lon: number;
};

function ChangeView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

export default function WeatherMap({ lat, lon }: WeatherMapProps) {
  const [layer, setLayer] = useState<'precipitation_new' | 'clouds_new' | 'temp_new'>('precipitation_new');

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center bg-white/10 p-2 rounded-lg backdrop-blur-sm border border-white/20">
        <h3 className="font-bold tracking-wider text-sm">WEATHER MAP</h3>
        <select 
          value={layer}
          onChange={(e) => setLayer(e.target.value as any)}
          className="bg-transparent border-none outline-none font-semibold text-sm cursor-pointer"
        >
          <option value="precipitation_new" className="text-black">Precipitation</option>
          <option value="clouds_new" className="text-black">Clouds</option>
          <option value="temp_new" className="text-black">Temperature</option>
        </select>
      </div>
      
      <div className="h-[400px] w-full rounded-xl overflow-hidden shadow-inner border border-white/10 relative z-10">
        <MapContainer center={[lat, lon]} zoom={5} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
          <ChangeView center={[lat, lon]} zoom={5} />
          {/* Base Map */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {/* Weather Overlay */}
          <TileLayer
            url={`/api/tiles/${layer}/{z}/{x}/{y}`}
            opacity={0.6}
            zIndex={10}
          />
        </MapContainer>
      </div>
    </div>
  );
}
