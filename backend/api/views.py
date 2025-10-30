from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import get_user_model
from django.core.cache import cache
from .models import GameSession
from .serializers import UserRegistrationSerializer, UserSerializer, GameSessionSerializer

User = get_user_model()


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [AllowAny()]
        return [IsAuthenticated()]

    def create(self, request):
        """Register a new user"""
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
        """Get current user profile"""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def leaderboard(self, request):
        """Get top 10 users by best score"""
        top_users = User.objects.order_by('-best_score')[:10]
        serializer = self.get_serializer(top_users, many=True)
        return Response(serializer.data)


class GameSessionViewSet(viewsets.ModelViewSet):
    queryset = GameSession.objects.all()
    serializer_class = GameSessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Return only game sessions for the current user"""
        return GameSession.objects.filter(user=self.request.user)

    def create(self, request):
        """Create a new game session"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Cache the game state for fast access
        game_session = serializer.save(user=request.user)
        cache_key = f"game_state_{game_session.id}"
        cache.set(cache_key, game_session.game_state, timeout=3600)  # 1 hour
        
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['put'])
    def update_state(self, request, pk=None):
        """Update game state and score"""
        game_session = self.get_object()
        
        if not game_session.is_active:
            return Response({'error': 'Game session is not active'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        # Update game state
        new_score = request.data.get('score', game_session.score)
        new_game_state = request.data.get('game_state', game_session.game_state)
        
        game_session.score = new_score
        game_session.game_state = new_game_state
        game_session.save()
        
        # Update user's best score if needed
        if new_score > request.user.best_score:
            request.user.best_score = new_score
            request.user.save()
        
        # Update cache
        cache_key = f"game_state_{game_session.id}"
        cache.set(cache_key, new_game_state, timeout=3600)
        
        serializer = self.get_serializer(game_session)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def end_game(self, request, pk=None):
        """End the game session and update user stats"""
        game_session = self.get_object()
        
        game_session.is_active = False
        game_session.save()
        
        # Increment total games played
        request.user.total_games_played += 1
        request.user.save()
        
        # Clear cache
        cache_key = f"game_state_{game_session.id}"
        cache.delete(cache_key)
        
        serializer = self.get_serializer(game_session)
        return Response(serializer.data)

