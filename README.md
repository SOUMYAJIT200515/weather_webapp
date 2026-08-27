🌦️ Weather Web App

A modern, responsive weather application that provides real-time weather information, forecasts, air quality data, location-based weather, and interactive weather maps.

🔗 Live Demo: https://weather-webapp-anqp.vercel.app/
🔗 GitHub: https://github.com/SOUMYAJIT200515/weather_webapp

---

✨ Features

🌤️ Real-Time Weather

- Current temperature
- Feels-like temperature
- Weather condition
- Humidity
- Wind speed
- Atmospheric pressure
- Visibility
- Cloud coverage

📅 Weather Forecast

- Hourly weather information
- 5-day forecast
- Temperature trends
- Weather condition predictions
- Sunrise and sunset information

📍 Location Support

- Search weather by city
- Automatic location detection
- Latitude/longitude based weather lookup

🌫️ Air Quality

- Air Quality Index (AQI)
- PM2.5 information
- Health-related air quality insights
- Air pollution data

🗺️ Interactive Weather Map

- Interactive map interface
- Weather map layers
- OpenWeatherMap tile integration
- Server-side API key protection

👕 Smart Weather Advice

Weather-based suggestions including:

- Clothing recommendations
- Rain-related advice
- Health and safety information
- UV-related suggestions

🎧 Weather Mood

Weather conditions are used to determine a suitable mood/vibe and provide music recommendations.

---

🛠️ Tech Stack

Frontend

- React
- TypeScript
- Vite
- HTML5
- CSS3
- JavaScript/TypeScript

Backend

- Node.js
- Express.js
- REST API

APIs

- OpenWeatherMap API
- IPinfo API
- Spotify/Web music links

Deployment

- Vercel

---

🏗️ Architecture

                    ┌─────────────────────┐
                    │      User / Browser │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   React + Vite UI   │
                    └──────────┬──────────┘
                               │
                         REST API Calls
                               │
                               ▼
                    ┌─────────────────────┐
                    │   Backend API Layer │
                    │     /api/weather    │
                    │    /api/location    │
                    │     /api/tiles      │
                    └──────────┬──────────┘
                               │
                 ┌─────────────┼─────────────┐
                 ▼             ▼             ▼
          OpenWeatherMap     IPinfo       Map Tiles

The application keeps the OpenWeatherMap API key on the server side instead of exposing it directly in the frontend.

---

📂 Project Structure

weather_webapp/
│
├── api/
│   ├── weather.ts
│   ├── location.ts
│   └── tiles/
│       └── [layer]/
│           └── [z]/
│               └── [x]/
│                   └── [y].ts
│
├── src/
│   ├── components/
│   ├── services/
│   ├── App.tsx
│   └── ...
│
├── public/
│
├── .env.example
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md

---

🔑 Environment Variables

Create a ".env" file for local development.

OPENWEATHERMAP_API_KEY=your_openweathermap_api_key

Vercel

For production deployment, add the following variable in:

Vercel → Project → Settings → Environment Variables

OPENWEATHERMAP_API_KEY

⚠️ Never commit your real API key to GitHub.

Use ".env.example" for documenting required variables:

OPENWEATHERMAP_API_KEY=

---

🚀 Getting Started

1. Clone the repository

git clone https://github.com/SOUMYAJIT200515/weather_webapp.git

cd weather_webapp

2. Install dependencies

npm install

3. Configure environment variables

Create:

.env

and add:

OPENWEATHERMAP_API_KEY=your_api_key

4. Start development server

npm run dev

The application will be available at:

http://localhost:5173

5. Build for production

npm run build

---

🌐 API Endpoints

Weather

GET /api/weather?city=London

or:

GET /api/weather?lat=51.5072&lon=-0.1276

Returns:

{
  "curr": {},
  "fore": {},
  "aqiData": {}
}

Location

GET /api/location

Returns IP-based location information.

Weather Map Tiles

GET /api/tiles/{layer}/{z}/{x}/{y}

The backend acts as a proxy so that the OpenWeatherMap API key is not exposed to the browser.

---

📊 Data Sources

Weather data is provided by:

OpenWeatherMap API

Location information is provided by:

IPinfo

Music recommendations use external music/Spotify links where applicable.

---

🔐 Security

The application follows basic API security practices:

- API keys are stored as environment variables.
- Secrets are not included in frontend source code.
- OpenWeatherMap requests are handled through backend/serverless API routes.
- User input is encoded before being sent to external APIs.
- Production secrets should be configured through Vercel environment variables.

---

📱 Responsive Design

The application is designed to work across:

- 💻 Desktop
- 💻 Laptop
- 📱 Mobile
- 📱 Tablet

---

🔮 Future Improvements

- [ ] 7-day weather forecast
- [ ] Weather history
- [ ] Saved locations
- [ ] User accounts
- [ ] Personalized weather preferences
- [ ] Push notifications
- [ ] Advanced weather radar
- [ ] More detailed weather analytics
- [ ] PWA support
- [ ] Improved accessibility

---

🤝 Contributing

Contributions, bug reports, feature requests, and suggestions are welcome.

Contribution workflow

git fork
git clone
git checkout -b feature/your-feature

Make your changes, test them, and create a pull request.

---

📄 License

This project is open-source and available under the MIT License.

---

👨‍💻 Author

Soumyajit Saha

B.Tech Information Technology student focused on Java backend development, Data Structures & Algorithms, databases, cybersecurity, and blockchain/Web3.

Connect

- GitHub: https://github.com/SOUMYAJIT200515
- LinkedIn: https://www.linkedin.com/in/soumyajit-saha-958639338/
- LeetCode: https://leetcode.com/u/soumyajit_saha
