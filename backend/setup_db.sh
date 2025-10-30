#!/bin/bash
echo "Setting up PostgreSQL database for 2048 game..."
echo ""

# First, let's try to connect as the jyptel user (your mac username)
PGUSER=jyptel
echo "Attempting to connect to PostgreSQL as user: $PGUSER"

# Create database if it doesn't exist
createdb game2048 2>/dev/null || echo "Database might already exist"

# List databases to verify
echo "Verifying database creation..."
psql -l | grep game2048

echo ""
echo "Database setup complete!"
echo ""
echo "If you got errors, you have two options:"
echo "1. Start Docker and run: docker-compose up -d"
echo "2. Or manually configure PostgreSQL user permissions"
