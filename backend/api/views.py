"""
API views for the 2048 game application.

This module handles HTTP requests and responses for user management
and game session operations using Django REST Framework.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import get_user_model
from django.core.cache import cache
from .models import GameSession
from .serializers import UserRegistrationSerializer, UserSerializer, GameSessionSerializer

# Get the custom User model (defined in models.py)
User = get_user_model()


class UserViewSet(viewsets.ModelViewSet):
    """
    ViewSet for User model operations.
    
    Handles user registration, profile retrieval, and leaderboard.
    Uses ModelViewSet to provide standard CRUD operations via REST API.
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_permissions(self):
        """
        Determine permissions based on action.
        
        - Registration (create): AllowAny - anyone can create an account
        - Other actions: IsAuthenticated - requires valid JWT token
        """
        if self.action == 'create':
            return [AllowAny()]  # Public registration
        return [IsAuthenticated()]  # Protected endpoints

    def create(self, request):
        """
        Register a new user.
        
        POST /api/users/
        Body: {username, email, password}
        
        Returns created user data on success, validation errors on failure.
        Passwords are automatically hashed by Django before storage.
        """
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                'message': 'User created successfully',
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'])
    def me(self, request):
        """
        Get current authenticated user's profile.
        
        GET /api/users/me/
        Requires: Valid JWT token in Authorization header
        
        Returns: User profile including username, email, best_score, total_games_played
        """
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def leaderboard(self, request):
        """
        Get top 10 players by best score.
        
        GET /api/users/leaderboard/
        Requires: Valid JWT token
        
        Returns: List of top 10 users ordered by best_score (descending)
        """
        top_users = User.objects.order_by('-best_score')[:10]
        serializer = self.get_serializer(top_users, many=True)
        return Response(serializer.data)


class GameSessionViewSet(viewsets.ModelViewSet):
    """
    ViewSet for GameSession model operations.
    
    Handles game session creation, state updates, and game completion.
    All operations require authentication and are user-scoped (users can only
    access their own game sessions).
    """
    queryset = GameSession.objects.all()
    serializer_class = GameSessionSerializer
    permission_classes = [IsAuthenticated]  # All endpoints require authentication

    def get_queryset(self):
        """
        Filter game sessions to only show current user's sessions.
        
        This ensures users can only see and modify their own game sessions,
        providing data isolation and security.
        """
        return GameSession.objects.filter(user=self.request.user)

    def create(self, request):
        """
        Create a new game session.
        
        POST /api/games/
        Body: {game_state: {board: [...], score: 0}}
        Requires: Valid JWT token
        
        Creates a new game session and stores initial game state in Redis cache
        for fast retrieval. Cache expires after 1 hour.
        """
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Associate game session with the authenticated user
        game_session = serializer.save(user=request.user)
        
        # Cache game state in Redis for faster access
        # Key format: "game_state_{session_id}"
        # Timeout: 3600 seconds (1 hour)
        cache_key = f"game_state_{game_session.id}"
        cache.set(cache_key, game_session.game_state, timeout=3600)
        
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['put'])
    def update_state(self, request, pk=None):
        """
        Update game session state (board and score).
        
        PUT /api/games/{id}/update_state/
        Body: {game_state: {...}, score: number}
        Requires: Valid JWT token
        
        Updates the game board state and score. Also updates user's best_score
        if the current score exceeds their previous best. Updates Redis cache.
        """
        game_session = self.get_object()
        
        # Prevent updates to completed games
        if not game_session.is_active:
            return Response({'error': 'Game session is not active'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        # Get new score and game state from request
        # Use current values as defaults if not provided
        new_score = request.data.get('score', game_session.score)
        new_game_state = request.data.get('game_state', game_session.game_state)
        
        # Update game session
        game_session.score = new_score
        game_session.game_state = new_game_state
        game_session.save()
        
        # Update user's best score if this is a new high score
        if new_score > request.user.best_score:
            request.user.best_score = new_score
            request.user.save()
        
        # Update Redis cache with new game state
        cache_key = f"game_state_{game_session.id}"
        cache.set(cache_key, new_game_state, timeout=3600)
        
        serializer = self.get_serializer(game_session)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def end_game(self, request, pk=None):
        """
        End a game session.
        
        POST /api/games/{id}/end_game/
        Requires: Valid JWT token
        
        Marks the game session as inactive (game over) and increments
        the user's total_games_played counter. Clears the Redis cache.
        """
        game_session = self.get_object()
        
        # Mark game as inactive
        game_session.is_active = False
        game_session.save()
        
        # Increment user's total games played counter
        request.user.total_games_played += 1
        request.user.save()
        
        # Remove game state from cache since game is over
        cache_key = f"game_state_{game_session.id}"
        cache.delete(cache_key)
        
        serializer = self.get_serializer(game_session)
        return Response(serializer.data)

