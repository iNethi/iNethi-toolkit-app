import { createAxiosInstanceToken } from './axiosInstance';
import { Service, ServiceResponse } from './types';

/**
 * Fetch all available services
 * @param token - Authentication token
 * @returns Promise<Service[]> - Array of services
 */
export const getServices = async (token: string): Promise<Service[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<Service[]>('/services/');

    // console.log('Services fetched:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching services:', error);
    throw error;
  }
};

/**
 * Fetch services with response wrapper
 * @param token - Authentication token
 * @returns Promise<ServiceResponse> - Services response
 */
export const getServicesResponse = async (token: string): Promise<ServiceResponse> => {
  try {
    const services = await getServices(token);
    return { services };
  } catch (error) {
    console.error('Error fetching services response:', error);
    throw error;
  }
};
