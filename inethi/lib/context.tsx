import { createContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContextType } from './types';
import { refreshTokenFromApi } from './auth';

// Auth Context
export const AuthContext = createContext<AuthContextType>({
  token: null,
  refreshToken: null,
  expiresIn: null,
  isAuthenticated: false,
  isAuthLoading: true,
  authenticate: () => {},
  logout: () => {},
});

export const AuthContextProvider = ({ children }: { children: React.ReactNode }) => {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [expires, setExpires] = useState<number | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // Initialize tokens from AsyncStorage
  useEffect(() => {
    const loadTokens = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('token');
        const storedRefreshToken = await AsyncStorage.getItem('refreshToken');
        const storedExpires = await AsyncStorage.getItem('expiresIn');

        if (storedToken && storedRefreshToken && storedExpires) {
          const expirationTime = parseInt(storedExpires);
          if (new Date().getTime() < expirationTime) {
            setAuthToken(storedToken);
            setRefreshToken(storedRefreshToken);
            setExpires(expirationTime);
          } else {
            // Token expired, try to refresh
            try {
              await refreshAuthToken(storedRefreshToken);
            } catch (error) {
              console.error('Failed to refresh expired token:', error);
              await logout();
            }
          }
        }
      } catch (error) {
        console.error('Error loading tokens:', error);
      } finally {
        setIsAuthLoading(false);
      }
    };
    loadTokens();
  }, []);

  const authenticate = useCallback((token: string, refreshToken: string, expiresIn: number) => {
    const expirationTime = new Date().getTime() + expiresIn * 1000;
    setAuthToken(token);
    setRefreshToken(refreshToken);
    setExpires(expirationTime);

    AsyncStorage.setItem('token', token);
    AsyncStorage.setItem('refreshToken', refreshToken);
    AsyncStorage.setItem('expiresIn', expirationTime.toString());
  }, []);

  const refreshAuthToken = async (currentRefreshToken: string) => {
    try {
      const { newToken, newRefreshToken, newExpiresIn } =
        await refreshTokenFromApi(currentRefreshToken);

      authenticate(newToken, newRefreshToken, newExpiresIn);
    } catch (error) {
      console.error('Failed to refresh token', error);
      throw error;
    }
  };

  const logout = useCallback(async () => {
    setAuthToken(null);
    setRefreshToken(null);
    setExpires(null);
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('refreshToken');
    await AsyncStorage.removeItem('expiresIn');
  }, []);

  // Automatic refresh timer
  useEffect(() => {
    if (!expires || !refreshToken) return;

    const currentTime = new Date().getTime();
    const timeToRefresh = expires - currentTime - 2 * 60 * 1000; // 2 minutes before expiry

    if (timeToRefresh <= 0) {
      refreshAuthToken(refreshToken);
    } else {
      const timer = setTimeout(() => refreshAuthToken(refreshToken), timeToRefresh);
      return () => clearTimeout(timer);
    }
  }, [expires, refreshToken]);

  const value: AuthContextType = {
    token: authToken,
    refreshToken: refreshToken,
    expiresIn: expires,
    isAuthenticated: !!authToken,
    isAuthLoading,
    authenticate,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
