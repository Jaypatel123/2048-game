# PostgreSQL Setup Guide

This guide will help you switch from SQLite to PostgreSQL for the 2048 game application.

## Prerequisites

1. **PostgreSQL installed locally** OR **Docker Desktop running** (for Docker-based setup)

## Option 1: Using Docker (Recommended)

This is the easiest way to set up PostgreSQL.

### Step 1: Start PostgreSQL and Redis containers

```bash
cd backend
docker-compose up -d
```

This will start:
- PostgreSQL on port 5432
- Redis on port 6379

### Step 2: Create `.env` file in `backend/` directory

Create a file named `.env` in the `backend/` directory with the following content:

```env
# Django Configuration
SECRET_KEY=django-insecure-change-this-in-production-key
DEBUG=True

# PostgreSQL Database Configuration (matches docker-compose.yml)
DB_NAME=game2048
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432

# Redis Cache Configuration
REDIS_URL=redis://localhost:6379/1
```

### Step 3: Install/Verify Dependencies

```bash
cd backend
pip install -r requirements.txt
```

Make sure `psycopg2-binary==2.9.9` is installed (it's already in requirements.txt).

### Step 4: Run Migrations

```bash
python manage.py migrate
```

This will create all necessary tables in PostgreSQL.

### Step 5: Create Superuser (Optional)

```bash
python manage.py createsuperuser
```

## Option 2: Using Local PostgreSQL

If you have PostgreSQL installed locally:

### Step 1: Create Database

```bash
createdb game2048
```

Or using PostgreSQL client:
```sql
CREATE DATABASE game2048;
```

### Step 2: Create `.env` file in `backend/` directory

```env
# Django Configuration
SECRET_KEY=django-insecure-change-this-in-production-key
DEBUG=True

# PostgreSQL Database Configuration
# Update these with your local PostgreSQL credentials
DB_NAME=game2048
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432

# Redis Cache Configuration
REDIS_URL=redis://localhost:6379/1
```

**Important**: Replace `your_postgres_username` and `your_postgres_password` with your actual PostgreSQL credentials.

### Step 3: Install/Verify Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 4: Run Migrations

```bash
python manage.py migrate
```

### Step 5: Create Superuser (Optional)

```bash
python manage.py createsuperuser
```

## Verifying the Setup

### Check Database Connection

Run this command to test the connection:

```bash
python manage.py dbshell
```

If it connects successfully, you should see a PostgreSQL prompt.

### Check Tables

You can verify tables were created:

```bash
python manage.py showmigrations
```

All migrations should show `[X]` indicating they've been applied.

## Troubleshooting

### Error: "password authentication failed"

This usually means:
1. Wrong password in `.env` file
2. PostgreSQL user doesn't exist
3. `pg_hba.conf` needs to be configured

**Solution**: 
- Verify credentials in `.env` match your PostgreSQL setup
- For Docker: Credentials should be `postgres/postgres` (as in docker-compose.yml)

### Error: "could not connect to server"

This usually means:
1. PostgreSQL is not running
2. Wrong host/port in `.env`
3. Database doesn't exist

**Solution**:
- For Docker: Run `docker-compose up -d` in the `backend/` directory
- For Local: Start PostgreSQL service (`brew services start postgresql` on macOS)

### Error: "relation does not exist"

This means migrations haven't been run:

**Solution**: Run `python manage.py migrate`

## Migrating Existing Data (Optional)

If you have existing SQLite data you want to migrate:

1. **Dump SQLite data**:
```bash
python manage.py dumpdata > data.json
```

2. **Switch to PostgreSQL** (follow setup above)

3. **Load data into PostgreSQL**itoneal:
```bash
python manage.py loaddata data.json
```

## Notes

- The old `db.sqlite3` file can be deleted after confirming PostgreSQL works
- Docker volumes persist data between container restarts
- Environment variables in `.env` keep credentials secure
- The database configuration supports both Docker and local PostgreSQL setups

