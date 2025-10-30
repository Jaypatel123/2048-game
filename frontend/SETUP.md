# Frontend Setup Guide

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

The app will open at `http://localhost:3000`

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

## Configuration

The frontend is configured to proxy API requests to `http://localhost:8000` (Django backend).

Make sure the backend is running before starting the frontend!

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, the app will ask to run on a different port.

### Connection Refused
Make sure the Django backend is running on `http://localhost:8000`

### CORS Errors
Verify the CORS settings in the Django backend are configured to allow requests from `http://localhost:3000`

