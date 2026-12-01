import { createAxiosInstanceToken, handleApiResponse } from './axiosInstance';
import { User } from './types';

export const searchUsers = async (token: string, query: string): Promise<User[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get(`/user/search/?search=${encodeURIComponent(query)}`);
    const data = handleApiResponse(response);
    return data;
  } catch (error) {
    console.error('Error searching users:', error);
    throw error;
  }
};

export const getUserById = async (token: string, userId: number): Promise<User> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get(`/user/users/${userId}/`);
    const data = handleApiResponse(response);
    return data;
  } catch (error) {
    console.error('Error getting user by ID:', error);
    throw error;
  }
};
