import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Weather API Routes
  app.get("/api/weather", async (req, res) => {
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
        currUrl = `${base}weather?q=${city}&appid=${apiKey}&units=metric`;
        foreUrl = `${base}forecast?q=${city}&appid=${apiKey}&units=metric`;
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
      const aqiUrl = `http://api.openweathermap.org/data/2.5/air_pollution?lat=${respLat}&lon=${respLon}&appid=${apiKey}`;
      const aqiResp = await fetch(aqiUrl);
      const aqiData = await aqiResp.json();

      res.json({ curr, fore, aqiData });
    } catch (err) {
      console.error("API Error:", err);
      res.status(500).json({ error: "Failed to fetch weather data" });
    }
  });

  // IP Location route for the 'My Location' button
  app.get("/api/location", async (req, res) => {
    try {
      const resp = await fetch("https://ipinfo.io/json");
      const data = await resp.json();
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: "Could not fetch location" });
    }
  });

  // OWM Tile Proxy to avoid exposing API Key to client map component
  app.get("/api/tiles/:layer/:z/:x/:y", async (req, res) => {
    try {
      const apiKey = process.env.OPENWEATHERMAP_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "API Key missing" });
      }
      const { layer, z, x, y } = req.params;
      const url = `https://tile.openweathermap.org/map/${layer}/${z}/${x}/${y}.png?appid=${apiKey}`;
      const response = await fetch(url);
      if (!response.ok) {
        return res.status(response.status).send("Tile fetch error");
      }
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      res.set("Content-Type", "image/png");
      res.set("Cache-Control", "public, max-age=86400");
      res.send(buffer);
    } catch (err) {
      res.status(500).send("Error fetching tile");
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
