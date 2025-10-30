import axios from 'axios';

// Use proxy in development, fallback to explicit URL
const API_URL = process.env.REACT_APP_API_URL || '/api';

// Set up axios interceptor to handle token refresh
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const apiUrl = process.env.REACT_APP_API_URL || '/api';
        const response = await axios.post(`${apiUrl}/auth/refresh/`, {
          refresh: refreshToken,
        });

        const { access } = response.data;
        localStorage.setItem('access_token', access);
        axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;

        return axios(originalRequest);
      } catch (err) {
        // Refresh failed, redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export const gameService = {
  createGame: async (gameState) => {
    const response = await axios.post(`${API_URL}/games/`, {
      game_state: gameState,
      score: 0,
    });
    return response.data;
  },

  updateGame: async (gameId, gameState, score) => {
    const response = await axios.put(`${API_URL}/games/${gameId}/update_state/`, {
      game_state: gameState,
      score: score,
    });
    return response.data;
  },

  endGame: async (gameId) => {
    const response = await axios.post(`${API_URL}/games/${gameId}/end_game/`);
    return response.data;
  },

  getLeaderboard: async () => {
    const response = await axios.get(`${API_URL}/users/leaderboard/`);
    return response.data;
  },
};

