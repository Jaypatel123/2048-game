/**
 * Game Service API
 * 
 * Provides functions for interacting with game-related backend endpoints.
 * Handles JWT token refresh automatically when access tokens expire.
 */

import axios from 'axios';

// API base URL - uses proxy in development, can be overridden with env variable
const API_URL = process.env.REACT_APP_API_URL || '/api';

/**
 * Axios response interceptor for automatic token refresh.
 * 
 * Intercepts 401 (Unauthorized) responses and attempts to refresh the access token
 * using the refresh token. If refresh succeeds, retries the original request.
 * If refresh fails, redirects to login page.
 * 
 * This ensures seamless user experience without manual re-login when tokens expire.
 */
axios.interceptors.response.use(
  (response) => response,  // Success case - pass through response
  async (error) => {
    const originalRequest = error.config;

    // If we got a 401 and haven't already tried to refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;  // Mark as retried to prevent infinite loops

      try {
        // Get refresh token from localStorage
        const refreshToken = localStorage.getItem('refresh_token');
        const apiUrl = process.env.REACT_APP_API_URL || '/api';
        
        // Request new access token using refresh token
        const response = await axios.post(`${apiUrl}/auth/refresh/`, {
          refresh: refreshToken,
        });

        // Update stored access token and axios headers
        const { access } = response.data;
        localStorage.setItem('access_token', access);
        axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;

        // Retry the original request with new token
        return axios(originalRequest);
      } catch (err) {
        // Refresh failed - clear tokens and redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(err);
      }
    }

    // If not a 401 or already retried, reject with original error
    return Promise.reject(error);
  }
);

/**
 * Game Service API functions
 * 
 * Provides methods for creating, updating, and ending game sessions,
 * as well as fetching leaderboard data.
 */
export const gameService = {
  /**
   * Create a new game session.
   * 
   * @param {Object} gameState - Initial game state {board: Array, score: number}
   * @returns {Promise<Object>} Created game session data with ID
   */
  createGame: async (gameState) => {
    const response = await axios.post(`${API_URL}/games/`, {
      game_state: gameState,
      score: 0,
    });
    return response.data;
  },

  /**
   * Update game session state (board and score).
   * 
   * Called after each move to save progress to backend.
   * 
   * @param {number} gameId - ID of the game session
   * @param {Object} gameState - Current game state {board: Array, score: number}
   * @param {number} score - Current game score
   * @returns {Promise<Object>} Updated game session data
   */
  updateGame: async (gameId, gameState, score) => {
    const response = await axios.put(`${API_URL}/games/${gameId}/update_state/`, {
      game_state: gameState,
      score: score,
    });
    return response.data;
  },

  /**
   * End a game session.
   * 
   * Marks the game as complete and updates user statistics.
   * 
   * @param {number} gameId - ID of the game session
   * @returns {Promise<Object>} Final game session data
   */
  endGame: async (gameId) => {
    const response = await axios.post(`${API_URL}/games/${gameId}/end_game/`);
    return response.data;
  },

  /**
   * Get top 10 players from leaderboard.
   * 
   * @returns {Promise<Array>} Array of user objects with best scores
   */
  getLeaderboard: async () => {
    const response = await axios.get(`${API_URL}/users/leaderboard/`);
    return response.data;
  },
};

