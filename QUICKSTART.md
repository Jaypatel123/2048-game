# Quick Start Guide

Get the 2048 game running in 5 minutes!

## Prerequisites

- Python 3.9+
- Node.js 16+
- Docker (optional, for database)

## Step 1: Backend Setup

### Using Docker (Easiest)

```bash
cd backend
docker-compose up -d
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Without Docker

```bash
cd backend
# Install PostgreSQL and Redis on your system
pip install -r requirements.txt
# Update .env with your database credentials
python manage.py migrate
python manage.py runserver
```

Backend runs on `http://localhost:8000`

## Step 2: Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm start
```

Frontend runs on `http://localhost:3000`

## Step 3: Play!

1. Open `http://localhost:3000`
2. Register a new account
3. Start playing!

## Troubleshooting

### Backend won't start
- Check PostgreSQL and Redis are running
- Verify `.env` file exists and has correct credentials
- Try `docker-compose up -d` to use Docker

### Frontend can't connect to backend
- Make sure backend is running on port 8000
- Check browser console for errors

### Database connection error
- Verify PostgreSQL is running: `psql -l`
- Check database exists: `createdb game2048`

## Next Steps

- Check out the [full README](README.md) for detailed documentation
- Explore the API endpoints at `http://localhost:8000/api/`
- View admin panel at `http://localhost:8000/admin/`

Happy Gaming! 🎮

