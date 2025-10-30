# Migrating from SQLite to PostgreSQL

## Current Status
- ✅ Database configuration updated to use PostgreSQL
- ⚠️ Docker is not running yet
- ⚠️ Need to start PostgreSQL service

## Option 1: Use Docker (Recommended)

### Step 1: Start Docker Desktop
1. Open Docker Desktop application on your Mac
2. Wait until it shows "Docker Desktop is running"

### Step 2: Start PostgreSQL & Redis containers
```bash
cd backend
docker-compose up -d
```

This will start:
- PostgreSQL on port 5432
- Redis on port 6379

### Step 3: Verify containers are running
```bash
docker-compose ps
```

You should see both `db` and `redis` containers running.

### Step 4: Run migrations
```bash
python manage.py migrate
```

### Step 5: Restart Django server
Stop the current server (Ctrl+C) and restart:
```bash
python manage.py runserver
```

## Option 2: Use Local PostgreSQL (Without Docker)

If you prefer not to use Docker, you need to configure your local PostgreSQL.

### Step 1: Start PostgreSQL service
```bash
brew services start postgresql@14
```

### Step 2: Create database
```bash
createdb game2048
```

### Step 3: Update .env file
Edit `backend/.env` and set the database user to your macOS username:
```env
DB_USER=jyptel
DB_PASSWORD=
```

Or, if you know your postgres password:
```env
DB_USER=postgres
DB_PASSWORD=your_password
```

### Step 4: Run migrations
```bash
python manage.py migrate
```

### Step 5: Restart Django server
Stop the current server (Ctrl+C) and restart:
```bash
python manage.py runserver
```

## Verify It's Working

After setup, check that PostgreSQL is being used:
```bash
python manage.py dbshell
```

If you see a PostgreSQL prompt (`psql`), you're using PostgreSQL! Type `\q` to exit.

## Troubleshooting

### "Connection refused" error
- Make sure Docker is running (Option 1) or PostgreSQL service is started (Option 2)
- Check ports aren't already in use: `lsof -i :5432`

### "Authentication failed" error
- Try Option 1 (Docker) - it's easier to configure
- Or update the `.env` file with correct credentials (Option 2)

### Want to go back to SQLite?
Edit `backend/game2048/settings.py` and comment/uncomment the database configurations.

