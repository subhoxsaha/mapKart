# Global Natural Events Map

A Next.js web application that displays natural disaster events from around the world on an interactive map using NASA's EONET (Earth Observatory Natural Event Tracker) API.

![Global Natural Events Map](https://img.shields.io/badge/Next.js-14.2.3-blue) ![React-18-blue](https://img.shields.io/badge/React-18-blue) ![Tailwind-3.4-green)

## Features

- **Interactive Map** - Leaflet.js map with markers for all natural disaster events
- **Category Filtering** - Filter events by category (wildfires, severe storms, volcanoes, landslides, floods, earthquakes, etc.)
- **Event Details** - Click any marker to view full event information
- **Navigation** - Previous/Next buttons to browse through events
- **Responsive Design** - Works on desktop and mobile devices
- **Auto-refresh** - Fetches latest events from NASA API

## Tech Stack

- **Framework**: Next.js 14.2.3
- **UI Library**: React 18
- **Styling**: Tailwind CSS 3.4
- **Map**: Leaflet.js with React-Leaflet
- **API**: NASA EONET v3

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
cd global-news

# Install dependencies
npm install

# Start development server
npm run dev
```

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
global-news/
├── app/
│   ├── api.ts            # NASA EONET API functions
│   ├── globals.css      # Tailwind CSS styles
│   ├── layout.tsx      # Root layout
│   ├── MapClient.tsx   # Main map component
│   ├── page.tsx       # Home page
│   └── types.ts       # TypeScript interfaces
├── public/
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

## API Endpoints

The app uses NASA's EONET API:

- **Events**: `https://eonet.gsfc.nasa.gov/api/v3/events/geojson`
- **Categories**: `https://eonet.gsfc.nasa.gov/api/v3/categories`

### Query Parameters

- `status` - open | closed | all
- `limit` - Number of events to fetch
- `days` - Number of days to look back

## Available Categories

- Wildfires
- Severe Storms
- Volcanoes
- Landslides
- Floods
- Earthquakes
- Drought
- Snow
- Temperature Extremes
- Fog
- Manmade Events

## Usage

1. **View Events** - The map loads 500 events from the past year by default
2. **Filter** - Click category checkboxes to filter displayed events
3. **Select All/Clear** - Quick buttons to select or clear all categories
4. **Navigate** - Use Previous/Next buttons or click markers to view details
5. **Zoom** - Use the zoom slider or map controls to zoom in/out

## Environment Variables

No environment variables required. The app uses NASA's public EONET API.

## License

MIT License - See LICENSE file for details.

## Acknowledgments

- [NASA EONET](https://eonet.gsfc.nasa.gov/) - Earth Observatory Natural Event Tracker
- [OpenStreetMap](https://www.openstreetmap.org/) - Map tiles provider
- [Leaflet](https://leafletjs.com/) - JavaScript library for mobile-friendly maps