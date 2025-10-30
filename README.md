# 2048 Game with Django & React

A full-stack implementation of the classic 2048 game with user authentication, leaderboards, and real-time game state management.

## Features

- 🎮 Classic 2048 game logic with smooth animations
- 🔐 JWT-based authentication (Register/Login)
- 🏆 Global leaderboard showing top players
- 💾 PostgreSQL database for persistent storage
- ⚡ Redis caching for fast game state retrieval
- 📱 Responsive design for mobile and desktop
- 🎨 Modern, beautiful UI with gradient backgrounds

## Tech Stack

### Backend
- **Django 4.2** - Web framework
- **Django REST Framework** - API development
- **PostgreSQL** - Relational database
- **Redis** - Caching layer
- **JWT** - Secure authentication tokens
- **django-cors-headers** - CORS handling

### Frontend
- **React 18** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **CSS3** - Styling with modern features

## Project Structure

```
.
├── backend/
│   ├── game2048/          # Django project settings
│   ├── api/               # API app with models, views, serializers
│   ├── requirements.txt   # Python dependencies
│   ├── manage.py          # Django management script
│   └── .env              # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── context/       # Auth context
│   │   ├── api/           # API service layer
│   │   ├── App.js         # Main app component
│   │   └── index.js       # Entry point
│   ├── public/            # Static files
│   └── package.json       # Node dependencies
└── README.md
```

## Prerequisites

- Python 3.9 or higher
- Node.js 16 or higher
- PostgreSQL 12 or higher
- Redis 6 or higher

## Installation & Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd "2048 game with cursor"
```

### 2. Set up Backend (Django)

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (optional but recommended)
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your database and Redis credentials

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Start development server
python manage.py runserver
```

The backend will run on `http://localhost:8000`

### 3. Set up Frontend (React)

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

The frontend will run on `http://localhost:3000`

### 4. Set up Database

Make sure PostgreSQL is running:

```bash
# On macOS (if using Homebrew)
brew services start postgresql

# Create database
createdb game2048
```

### 5. Set up Redis

```bash
# On macOS (if using Homebrew)
brew install redis
brew services start redis

# Verify Redis is running
redis-cli ping  # Should return "PONG"
```

## Configuration

Update the following in `backend/.env`:

```env
SECRET_KEY=your-secret-key-here
DEBUG=True

DB_NAME=game2048
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_HOST=localhost
DB_PORT=5432

REDIS_URL=redis://localhost:6379/1
```

## API Endpoints

### Authentication
- `POST /api/auth/login/` - Login
- `POST /api/auth/refresh/` - Refresh JWT token

### Users
- `POST /api/users/` - Register new user
- `GET /api/users/me/` - Get current user profile
- `GET /api/users/leaderboard/` - Get top 10 players

### Game Sessions
- `POST /api/games/` - Create new game session
- `PUT /api/games/{id}/update_state/` - Update game state and score
- `POST /api/games/{id}/end_game/` - End game session

## How to Play

1. Register a new account or login
2. Use arrow keys (or on-screen buttons on mobile) to move tiles
3. Combine tiles with the same numbers to make 2048
4. Reach the highest score possible!
5. Check the leaderboard to see top players

## Key Features Explained

### JWT Authentication
- Secure token-based authentication
- Access tokens expire after 60 minutes
- Refresh tokens expire after 24 hours
- Automatic token refresh on expiry

### Redis Caching
- Game state cached for 1 hour for fast retrieval
- Reduces database load for active games
- Automatic cache invalidation on game end

### PostgreSQL Storage
- User profiles and statistics
- Game session history
- Leaderboard data

## Development

### Backend Development
```bash
cd backend
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
```

### Frontend Development
```bash
cd frontend
npm start
```

### Running Tests
```bash
# Backend tests
cd backend
python manage.py test

# Frontend tests
cd frontend
npm test
```

## Production Deployment

### Environment Variables
- Set `DEBUG=False` in production
- Use a secure `SECRET_KEY`
- Configure proper database credentials
- Set up SSL/HTTPS

### Database
- Use managed PostgreSQL service (AWS RDS, Heroku Postgres, etc.)
- Run migrations in production
- Set up database backups

### Redis
- Use managed Redis service (Redis Cloud, AWS ElastiCache, etc.)
- Configure persistence settings

### Static Files
```bash
python manage.py collectstatic
```

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check database credentials in `.env`
- Ensure database exists

### Redis Connection Issues
- Verify Redis is running: `redis-cli ping`
- Check Redis URL in `.env`

### CORS Issues
- Verify CORS settings in `settings.py`
- Check frontend proxy configuration

## License

This project is for educational purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## API Endpoints Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/login/` | Login user | No |
| POST | `/api/auth/refresh/` | Refresh JWT token | No |
| POST | `/api/users/` | Register new user | No |
| GET | `/api/users/me/` | Get current user | Yes |
| GET | `/api/users/leaderboard/` | Get top 10 players | Yes |
| POST | `/api/games/` | Create new game session | Yes |
| PUT | `/api/games/{id}/update_state/` | Update game state | Yes |
| POST | `/api/games/{id}/end_game/` | End game session | Yes |

## Security Features

- JWT token-based authentication with automatic refresh
- Secure password hashing with Django's default hasher
- CORS protection with allowed origins
- SQL injection prevention through Django ORM
- XSS protection with React's built-in escaping

## Performance Optimizations

- Redis caching for game state (1-hour TTL)
- Database indexing on frequently queried fields
- Lazy loading of game components
- Optimized board rendering

## Credits

- Game logic inspired by the original 2048 game
- Built with Django, React, PostgreSQL, and Redis

