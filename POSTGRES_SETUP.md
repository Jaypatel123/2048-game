# PostgreSQL Setup Instructions

## The Problem
You're getting this error: `password authentication failed for user "postgres"`

## Solution: Choose ONE of these options

### Option 1: Use Docker (Easiest - Recommended) ✅

1. **Install Docker Desktop** if you don't have it:
   - Download from: https://www.docker.com/products/docker-desktop
   - Install and start it

2. **Start database services**:
   ```bash
   cd backend
   docker-compose up -d
   ```

3. **Verify your `.env` file** has these settings:
   ```env
   DB_USER=postgres
   DB_PASSWORD=postgres
   DB_HOST=localhost
   DB_PORT=5432
   ```

4. **Run migrations**:
   ```bash
   python manage.py migrate
   ```

That's it! Docker will handle everything.

---

### Option 2: Configure Local PostgreSQL

You have two sub-options:

#### A. Use your macOS username instead

1. Edit `backend/.env`:
   ```env
   DB_USER=jyptel
   DB_PASSWORD=
   ```

2. Make sure PostgreSQL is running:
   ```bash
   brew services start postgresql@14
   ```

3. Create the database:
   ```bash
   createdb game2048
   ```

4. Run migrations:
   ```bash
   cd backend
   python manage.py migrate
   ```

#### B. Reset the postgres user password

Run these commands:

```bash
# Connect to PostgreSQL
psql postgres

# Inside psql, run:
ALTER USER postgres WITH PASSWORD 'postgres';

# Exit psql
\q

# Verify it worked
psql -U postgres -d postgres
# Enter password: postgres
```

Then update `backend/.env`:
```env
DB_USER=postgres
DB_PASSWORD=postgres
```

Finally:
```bash
cd backend
python manage.py migrate
```

---

## Which option should I choose?

- **First time? Use Docker (Option 1)** - It's the most reliable
- **Already have PostgreSQL configured?** Use Option 2A or 2B
- **Want to learn Docker?** Use Option 1

---

## After successful setup, start the backend:

```bash
cd backend
python manage.py runserver
```

The server will run on `http://localhost:8000`

