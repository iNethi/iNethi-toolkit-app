import { createAxiosInstanceToken } from './axiosInstance';
import {
  RadiusDeskUser,
  CreatePermanentUserRequest,
  AddSimCardRequest,
  AddDataRequest,
  AddTimeRequest,
  TopUpResponse,
  RadiusDeskInstance,
  RadiusDeskProfileDetailed,
  RadiusDeskUserBalance,
} from './types';

/**
 * Fetch all RadiusDesk permanent users for the authenticated user
 * @param token - Authentication token
 * @returns Promise<RadiusDeskUser[]> - Array of permanent users
 */
export const getRadiusDeskUsers = async (token: string): Promise<RadiusDeskUser[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<RadiusDeskUser[]>('/radiusdesk-users/');
    return response.data;
  } catch (error) {
    console.error('Error fetching RadiusDesk users:', error);
    throw error;
  }
};

/**
 * Create a new permanent user in a RadiusDesk instance
 * @param token - Authentication token
 * @param data - Permanent user creation data
 * @returns Promise<RadiusDeskUser> - Created permanent user
 */
export const createPermanentUser = async (
  token: string,
  data: CreatePermanentUserRequest
): Promise<RadiusDeskUser> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post<RadiusDeskUser>(
      '/radiusdesk-users/create-permanent-user/',
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error creating permanent user:', error);
    throw error;
  }
};

/**
 * Add data allocation to a permanent user
 * @param token - Authentication token
 * @param userId - RadiusDeskUser ID
 * @param data - Data top-up details
 * @returns Promise<TopUpResponse> - Top-up response
 */
export const addDataTopUp = async (
  token: string,
  userId: number,
  data: AddDataRequest
): Promise<TopUpResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post<TopUpResponse>(
      `/radiusdesk-users/${userId}/add-data/`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error adding data top-up:', error);
    throw error;
  }
};

/**
 * Add time allocation to a permanent user
 * @param token - Authentication token
 * @param userId - RadiusDeskUser ID
 * @param data - Time top-up details
 * @returns Promise<TopUpResponse> - Top-up response
 */
export const addTimeTopUp = async (
  token: string,
  userId: number,
  data: AddTimeRequest
): Promise<TopUpResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post<TopUpResponse>(
      `/radiusdesk-users/${userId}/add-time/`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error adding time top-up:', error);
    throw error;
  }
};

/**
 * Fetch all available RadiusDesk instances
 * @param token - Authentication token
 * @returns Promise<RadiusDeskInstance[]> - Array of RadiusDesk instances
 */
export const getRadiusDeskInstances = async (token: string): Promise<RadiusDeskInstance[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<RadiusDeskInstance[]>('/public/radiusdesk-instances/');
    return response.data;
  } catch (error) {
    console.error('Error fetching RadiusDesk instances:', error);
    throw error;
  }
};

/**
 * Fetch profiles for a specific RadiusDesk instance
 * @param token - Authentication token
 * @param instanceId - RadiusDesk instance ID
 * @returns Promise<RadiusDeskProfileDetailed[]> - Array of profiles
 */
export const getProfilesForInstance = async (
  token: string,
  instanceId: number
): Promise<RadiusDeskProfileDetailed[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<RadiusDeskProfileDetailed[]>('/profiles/', {
      params: {
        radius_instance: instanceId,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching profiles for instance:', error);
    throw error;
  }
};

/**
 * Check the data balance of a permanent user in a RadiusDesk instance
 * @param token - Authentication token
 * @param instanceId - RadiusDesk instance ID
 * @param username - Username of the permanent user (with or without realm suffix)
 * @returns Promise<RadiusDeskUserBalance | null> - User balance information, or null if no data available
 */
export const checkRadiusDeskUserBalance = async (
  token: string,
  instanceId: number,
  username: string
): Promise<RadiusDeskUserBalance | null> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<RadiusDeskUserBalance>(
      '/radiusdesk-users/check-balance/',
      {
        params: {
          radius_desk_instance_pk: instanceId,
          username: username,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    // 400 errors are expected for new users with no data assigned - return null instead of throwing
    if (error?.response?.status === 400) {
      return null;
    }
    console.error('Error checking RadiusDesk user balance:', error);
    throw error;
  }
};


/**
 * Add a permanent user in a RadiusDesk instance based on the last four digits of the user's ISMI number
 * @param token - Authentication token
 * @param data - Sim card dats
 * @returns Promise<RadiusDeskUser> - Created permanent user
 */
export const addSimCard = async (
  token: string,
  data: AddSimCardRequest
): Promise<RadiusDeskUser> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post<RadiusDeskUser>(
      '/user/add-sim-card/',
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error adding SIM card:', error);
    throw error;
  }
};

