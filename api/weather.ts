import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const apiKey = process.env.OPENWEATHERMAP_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "OPENWEATHERMAP_API_KEY is not configured on the server." });
    }

    const { city, lat, lon } = req.query;
    const base = "https://api.openweathermap.org/data/2.5/";
    
    let currUrl = "";
    let foreUrl = "";
    
    if (city) {
      currUrl = `${base}weather?q=${encodeURIComponent(city as string)}&appid=${apiKey}&units=metric`;
      foreUrl = `${base}forecast?q=${encodeURIComponent(city as string)}&appid=${apiKey}&units=metric`;
    } else if (lat && lon) {
      currUrl = `${base}weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
      foreUrl = `${base}forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    } else {
      return res.status(400).json({ error: "Please provide city or lat/lon." });
    }

    const currResp = await fetch(currUrl);
    const curr = await currResp.json();
    
    if (curr.cod != 200) {
      return res.status(curr.cod === 401 ? 500 : 404).json({ error: curr.message || "Location not found" });
    }
    
    const foreResp = await fetch(foreUrl);
    const fore = await foreResp.json();

    const { lat: respLat, lon: respLon } = curr.coord;
    const aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${respLat}&lon=${respLon}&appid=${apiKey}`;
    const aqiResp = await fetch(aqiUrl);
    const aqiData = await aqiResp.json();

    return res.status(200).json({ curr, fore, aqiData });
  } catch (err) {
    console.error("API Error:", err);
    return res.status(500).json({ error: "Failed to fetch weather data" });
  }
}
