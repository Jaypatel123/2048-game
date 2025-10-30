"""
Django settings for 2048 game project.

This file contains all configuration settings for the Django application,
including database, authentication, caching, and API settings.
"""

from pathlib import Path
from datetime import timedelta
import os
from dotenv import load_dotenv

# Load environment variables from .env file
# This allows us to keep sensitive information out of source code
load_dotenv()

# Build paths inside the project - points to the backend directory
BASE_DIR = Path(__file__).resolve().parent.parent

# Security settings
# SECRET_KEY: Used for cryptographic signing in Django
# IMPORTANT: In production, this should be a strong random value stored in .env
SECRET_KEY = os.getenv('SECRET_KEY', 'django-insecure-change-this-in-production')

# DEBUG: Should be False in production for security
# When True, displays detailed error pages
DEBUG = True

# ALLOWED_HOSTS: List of host/domain names this Django site can serve
# In production, replace with your actual domain
ALLOWED_HOSTS = ['localhost', '127.0.0.1']

# Application definition
# INSTALLED_APPS: List of all applications enabled in this Django instance
INSTALLED_APPS = [
    # Django core apps
    'django.contrib.admin',              # Admin interface
    'django.contrib.auth',               # Authentication system
    'django.contrib.contenttypes',       # Content types framework
    'django.contrib.sessions',           # Session framework
    'django.contrib.messages',           # Messaging framework
    'django.contrib.staticfiles',        # Static files management
    
    # Third-party apps
    'rest_framework',                    # Django REST Framework for API
    'rest_framework_simplejwt',          # JWT authentication for DRF
    'corsheaders',                       # CORS (Cross-Origin Resource Sharing) support
    
    # Local apps
    'api',                               # Our custom API app
]

# Middleware configuration
# MIDDLEWARE: List of middleware components (order matters - execute in sequence)
MIDDLEWARE = [
    # Security middleware (order matters - execute in this sequence)
    'django.middleware.security.SecurityMiddleware',           # Security enhancements
    'django.contrib.sessions.middleware.SessionMiddleware',   # Session management
    'corsheaders.middleware.CorsMiddleware',                  # CORS handling (must be before CommonMiddleware)
    'django.middleware.common.CommonMiddleware',              # Common functionality
    'django.middleware.csrf.CsrfViewMiddleware',              # CSRF protection
    'django.contrib.auth.middleware.AuthenticationMiddleware',# User authentication
    'django.contrib.messages.middleware.MessageMiddleware',   # Messaging framework
    'django.middleware.clickjacking.XFrameOptionsMiddleware', # Clickjacking protection
]

ROOT_URLCONF = 'game2048.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'game2048.wsgi.application'

# Database configuration
# PostgreSQL database configuration - uses environment variables for credentials
# Supports both Docker PostgreSQL (via docker-compose.yml) and local PostgreSQL
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',  # PostgreSQL database engine
        'NAME': os.getenv('DB_NAME', 'game2048'),   # Database name
        'USER': os.getenv('DB_USER', 'postgres'),   # Database user
        'PASSWORD': os.getenv('DB_PASSWORD', 'postgres'),  # Database password
        'HOST': os.getenv('DB_HOST', 'localhost'),  # Database host (localhost for Docker or local PG)
        'PORT': os.getenv('DB_PORT', '5432'),       # Database port (default PostgreSQL port)
        'OPTIONS': {
            'connect_timeout': 10,  # Connection timeout in seconds
        },
    }
}

# Cache configuration
# Redis is used for caching game states for faster retrieval
# Falls back to in-memory cache if Redis is not available
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.redis.RedisCache',
        'LOCATION': os.getenv('REDIS_URL', 'redis://localhost:6379/1'),  # Redis server URL
    }
}

# Password validation
# These validators ensure user passwords meet security requirements
AUTH_PASSWORD_VALIDATORS = [
    {
        # Checks if password is too similar to user attributes (username, email, etc.)
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        # Enforces minimum password length (default: 8 characters)
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        # Prevents use of common passwords (from a list of 20,000 common passwords)
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        # Ensures password isn't entirely numeric
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]

# Internationalization settings
LANGUAGE_CODE = 'en-us'    # Default language
TIME_ZONE = 'UTC'          # Timezone for datetime fields
USE_I18N = True            # Enable internationalization
USE_TZ = True              # Enable timezone support

# Static files (CSS, JavaScript, Images)
STATIC_URL = 'static/'

# Use BigAutoField as default primary key (supports very large IDs)
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# Custom user model - points to our custom User model in api app
AUTH_USER_MODEL = 'api.User'

# Django REST Framework configuration
REST_FRAMEWORK = {
    # Default authentication: Use JWT tokens for API authentication
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    # Default permission: Require authentication for all API endpoints
    # Individual views can override this
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
}

# JWT (JSON Web Token) configuration
# JWT tokens are used for stateless authentication - no server-side sessions needed
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),  # Access token expires in 60 minutes
    'REFRESH_TOKEN_LIFETIME': timedelta(days=1),     # Refresh token expires in 1 day
    'ROTATE_REFRESH_TOKENS': True,                   # Issue new refresh token on refresh
    'BLACKLIST_AFTER_ROTATION': True,                # Blacklist old tokens after rotation
    'UPDATE_LAST_LOGIN': False,                      # Don't update last_login field
    'ALGORITHM': 'HS256',                            # HMAC-SHA256 signing algorithm
    'SIGNING_KEY': SECRET_KEY,                       # Key used to sign tokens
    'VERIFYING_KEY': None,                           # None means use SIGNING_KEY for verification
    'AUTH_HEADER_TYPES': ('Bearer',),                # Authorization header format: "Bearer <token>"
    'USER_ID_FIELD': 'id',                           # User model field to use as token claim
    'USER_ID_CLAIM': 'user_id',                      # Token claim name for user ID
    'AUTH_TOKEN_CLASSES': ('rest_framework_simplejwt.tokens.AccessToken',),
    'TOKEN_TYPE_CLAIM': 'token_type',                # Token claim name for token type
}

# CORS (Cross-Origin Resource Sharing) Configuration
# Allows the React frontend (running on port 3000) to make requests to this API
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",      # React dev server on localhost
    "http://127.0.0.1:3000",      # React dev server on 127.0.0.1
]

# Allow cookies and authentication headers in CORS requests
# Required for JWT token-based authentication
CORS_ALLOW_CREDENTIALS = True

