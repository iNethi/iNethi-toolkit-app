import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { AuthTokenResponse, RefreshTokenResponse, RefreshTokenRequest } from './types';

// Get the backend URL from environment variable or use default
const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'https://backend.inethi-test.online/api/v1';

// Function to create an Axios instance with the token
export const createAxiosInstanceToken = (token: string): AxiosInstance => {
  return axios.create({
    baseURL: BACKEND_URL,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const createAxiosInstance = (): AxiosInstance => {
  return axios.create({
    baseURL: BACKEND_URL,
  });
};

// Type-safe API response helpers
export const handleApiResponse = <T>(response: AxiosResponse<T>): T => {
  return response.data;
};

export const handleApiError = (error: any): never => {
  if (error.response) {
    // The request was made and the server responded with a status code
    // that falls out of the range of 2xx
    throw new Error(JSON.stringify(error.response.data));
  } else if (error.request) {
    // The request was made but no response was received
    throw new Error('No response received from server');
  } else {
    // Something happened in setting up the request that triggered an Error
    throw new Error(error.message);
  }
};
