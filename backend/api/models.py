"""
Database models for the 2048 game application.

This module defines the data structures for users and game sessions.
"""

from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom user model extending Django's AbstractUser.
    
    Adds game-specific fields to track user statistics and performance.
    Stores user authentication credentials and game-related data.
    """
    # Total number of games the user has played
    # Incremented each time a game session ends
    total_games_played = models.IntegerField(default=0)
    
    # Highest score achieved by the user across all games
    # Updated whenever a game session ends with a new high score
    best_score = models.IntegerField(default=0)
    
    # Timestamp when user account was created
    created_at = models.DateTimeField(auto_now_add=True)
    
    # Timestamp when user account was last updated
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        """String representation of User object (used in admin panel)."""
        return self.username


class GameSession(models.Model):
    """
    Represents a single game session for a user.
    
    Stores the current game state (board, score) and tracks whether
    the game is still active. Each user can have multiple game sessions.
    """
    # Foreign key to User - each game session belongs to one user
    # CASCADE delete means if user is deleted, all their game sessions are deleted too
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='game_sessions')
    
    # Current score in this game session
    score = models.IntegerField(default=0)
    
    # Game board state stored as JSON
    # Format: {board: [[4x4 array]], score: number}
    # This allows storing complex nested data structures
    game_state = models.JSONField(default=dict)
    
    # Whether this game session is currently active
    # Set to False when game ends (win or game over)
    is_active = models.BooleanField(default=True)
    
    # Timestamp when game session was created
    created_at = models.DateTimeField(auto_now_add=True)
    
    # Timestamp when game session was last updated
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        """
        Meta options for the GameSession model.
        """
        # Order game sessions by most recent first (descending created_at)
        ordering = ['-created_at']

    def __str__(self):
        """String representation of GameSession object (used in admin panel)."""
        return f"{self.user.username} - Score: {self.score}"

