"""
Serializers for API request/response data conversion.

Serializers convert between Python objects (Django models) and JSON data,
handling validation and data transformation.
"""

from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import GameSession

User = get_user_model()


class UserRegistrationSerializer(serializers.ModelSerializer):
    """
    Serializer for user registration.
    
    Handles user account creation with password validation.
    Password field is write-only (never returned in API responses).
    """
    # Password field: write_only means it's only used for input, never in output
    # min_length=6 ensures passwords are at least 6 characters
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        # Fields that can be provided during registration
        fields = ('username', 'email', 'password', 'total_games_played', 'best_score')

    def create(self, validated_data):
        """
        Create a new user with hashed password.
        
        Uses Django's create_user() method which automatically:
        - Hashes the password (never stored in plain text)
        - Sets proper user permissions
        - Validates the username
        """
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']  # Will be hashed automatically
        )
        return user


class UserSerializer(serializers.ModelSerializer):
    """
    Serializer for user profile data.
    
    Used for returning user information in API responses.
    Note: password is NOT included - it's never sent back to the client.
    """
    class Meta:
        model = User
        # Public fields that can be returned to clients
        # Password is excluded for security
        fields = ('id', 'username', 'email', 'total_games_played', 'best_score', 'created_at')


class GameSessionSerializer(serializers.ModelSerializer):
    """
    Serializer for game session data.
    
    Handles serialization of game sessions including board state and score.
    Some fields are read-only (automatically set by the system).
    """
    class Meta:
        model = GameSession
        fields = ('id', 'user', 'score', 'game_state', 'is_active', 'created_at', 'updated_at')
        # Read-only fields cannot be set by client - managed by server
        read_only_fields = ('id', 'user', 'created_at', 'updated_at')

