from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, GameSession


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'best_score', 'total_games_played', 'date_joined')
    list_filter = ('date_joined', 'best_score')


@admin.register(GameSession)
class GameSessionAdmin(admin.ModelAdmin):
    list_display = ('user', 'score', 'is_active', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('user__username',)

