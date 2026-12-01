import { createAxiosInstance, handleApiResponse } from './axiosInstance';
import { AuthTokenResponse, RefreshTokenResponse, User, ApiError } from './types';
import * as Cellular from 'expo-cellular';
import * as Network from 'expo-network';

export const createUser = async (
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  username: string,
  phone: string,
  imsiFour: string
): Promise<User> => {
  console.log('createUser method');
  
  // Gather network info inside the function
  let carrierName, networkType, mobileNetworkCode, mobileCountryCode, ipAddress;
  try {
    [carrierName, networkType, mobileNetworkCode, mobileCountryCode, ipAddress] = await Promise.all([
      Cellular.getCarrierNameAsync(),
      Cellular.getCellularGenerationAsync(),
      Cellular.getMobileNetworkCodeAsync(),
      Cellular.getMobileCountryCodeAsync(),
      Network.getIpAddressAsync()
    ]);
  } catch (error) {
    console.warn('Failed to gather network info:', error);
    // Set defaults if gathering fails
    carrierName = null;
    networkType = null;
    mobileNetworkCode = null;
    mobileCountryCode = null;
    ipAddress = null;
  }


  try {
    const axiosInstance = createAxiosInstance();
    const response = await axiosInstance.post<User>('user/create/', {
      username: username,
      email: email,
      first_name: firstName,
      last_name: lastName,
      password: password,
      phone_number: phone,
      imsi_four: imsiFour,
      carrier_name: carrierName,
      network_type: networkType,
      mobile_network_code: mobileNetworkCode,
      mobile_country_code: mobileCountryCode,
      ip_address: ipAddress
    });

    console.log('response', response);
    return handleApiResponse(response);
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};


/*
export const createUser = async (
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  username: string,
  phone: string,
  imsiFour: string
): Promise<User> => {
  console.log('createUser method');
  const emailToSend = email || null;

  try {
    const axiosInstance = createAxiosInstance();
    const response = await axiosInstance.post<User>('user/create/', {
      username: username,
      email: email,
      first_name: firstName,
      last_name: lastName,
      password: password,
      phone_number: phone,
      imsi_four : imsiFour 
    });

    console.log('response', response);
    return handleApiResponse(response);
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};
*/

export const loginUser = async (username: string, password: string): Promise<AuthTokenResponse> => {
  try {
    const axiosInstance = createAxiosInstance();

    const response = await axiosInstance.post<AuthTokenResponse>('user/token/', {
      username: username,
      password: password,
    });

    const logInData = handleApiResponse(response);
    console.log('login response', logInData);
    return logInData;
  } catch (error) {
    console.error('Error logging in user:', error);
    throw error;
  }
};

export const createAndLoginUser = async (
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  username: string,
  phone: string,
  imsiFour: string
): Promise<AuthTokenResponse> => {
  try {
    const responseCreateUser = await createUser(email, password, firstName, lastName, username,phone,imsiFour);
    console.log('responseCreateUser', responseCreateUser);

    const logInData = await loginUser(username, password);
    console.log(logInData);
    return logInData;
  } catch (error) {
    console.error('Error in createAndLoginUser:', error);
    throw error;
  }
};

export const refreshTokenFromApi = async (
  refreshToken: string
): Promise<{
  newToken: string;
  newRefreshToken: string;
  newExpiresIn: number;
}> => {
  console.log('*** refreshing token ***');

  try {
    const axiosInstance = createAxiosInstance();

    const response = await axiosInstance.post<RefreshTokenResponse>('user/refresh/', {
      refresh_token: refreshToken,
    });

    const tokenData = handleApiResponse(response);
    const newTokenData = {
      newToken: tokenData.access_token,
      newRefreshToken: tokenData.refresh_token,
      newExpiresIn: tokenData.expires_in,
    };

    return newTokenData;
  } catch (error) {
    console.error('Error refreshing token:', error);
    throw error;
  }
};

// Helper function to parse API errors
export const parseApiError = (error: any): string[] => {
  if (error.response && error.response.status === 400) {
    const errorDetails = error.response.data as ApiError;
    const errors: string[] = [];

    try {
      for (const [field, messages] of Object.entries(errorDetails)) {
        if (Array.isArray(messages)) {
          messages.forEach((message) => {
            errors.push(`${field}: ${message}`);
          });
        } else if (typeof messages === 'string') {
          errors.push(`${field}: ${messages}`);
        }
      }

      if (errors.length > 0) {
        return errors;
      }
    } catch (parseError) {
      console.log('Error parsing error messages:', parseError);
    }
  }

  return ['An unexpected error occurred'];
};
