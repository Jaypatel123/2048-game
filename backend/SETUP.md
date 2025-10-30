# Backend Setup Guide

## ⚠️ Important: PostgreSQL Setup

Your PostgreSQL installation is configured differently than expected. You have two options:

## Option 1: Use Docker (Easiest - Recommended)

1. Open Docker Desktop on your Mac
2. Once Docker is running, in the backend directory, run:
```bash
docker-compose up -d
```

This will start both PostgreSQL and Redis containers with the correct configuration.

## Option 2: Configure Local PostgreSQL

### Quick Start

1. Start PostgreSQL and Redis containers:
```bash
docker-compose up -d
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Run migrations:
```bash
python manage.py migrate
```

4. Create a superuser (optional):
```bash
python manage.py createsuperuser
```

5. Start the development server:
```bash
python manage.py runserver
```

### Without Docker (if you prefer local PostgreSQL)

Since your local PostgreSQL requires special authentication, you have two choices:

**Choice A**: Edit the `.env` file to use your macOS username:

```env
DB_USER=jyptel
DB_PASSWORD=
```

**Choice B**: Reset the postgres user password in PostgreSQL terminal:
```bash
psql postgres
ALTER USER postgres WITH PASSWORD 'postgres';
\q
```

Then update `.env` to:
```env
DB_USER=postgres
DB_PASSWORD=postgres
```

## Environment Variables

Create a `.env` file in the backend directory:

```env
SECRET_KEY=your-secret-key-here
DEBUG=True

DB_NAME=game2048
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432

REDIS_URL=redis://localhost:6379/1
```

## Make Commands

```bash
make install      # Install dependencies
make migrate      # Run migrations
make run          # Start server
make test         # Run tests
make docker-up    # Start Docker containers
make docker-down  # Stop Docker containers
```

## API Testing

Use the Django admin panel at `http://localhost:8000/admin/` or use tools like Postman/cURL to test the API endpoints.

