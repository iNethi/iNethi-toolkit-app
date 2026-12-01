import { createAxiosInstanceToken } from './axiosInstance';
import {
  Voucher,
  VoucherResponse,
  VoucherStats,
  VoucherStatsDetailed,
  CreateVoucherRequest,
  CryptoInstancesResponse,
} from './types';

/**
 * Fetch instances that accept crypto and their profiles
 * @param token - Authentication token
 * @returns Promise<CryptoInstancesResponse[]> - Array of crypto instances with profiles
 */
export const getCryptoInstances = async (token: string): Promise<CryptoInstancesResponse[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<CryptoInstancesResponse[]>(
      '/radiusdesk-instances/crypto-instances-profiles/'
    );
    // console.log('Crypto instances fetched:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching crypto instances:', error);
    throw error;
  }
};

/**
 * Purchase a voucher (supports both crypto and 1FourYou payment)
 * @param token - Authentication token
 * @param radiusDeskInstancePk - Radius desk instance primary key
 * @param voucherProfilePk - Voucher profile primary key
 * @param oneforyou_pin - Optional: 1FourYou voucher PIN (required for 1foryou payment method)
 * @param phone_number - Optional: Phone number (required for 1foryou payment method)
 * @returns Promise<any> - Purchase response
 */
export const purchaseVoucher = async (
  token: string,
  radiusDeskInstancePk: number,
  voucherProfilePk: number,
  oneforyou_pin?: string,
  phone_number?: string
): Promise<any> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    // console.log('[purchaseVoucher] Purchasing voucher:', radiusDeskInstancePk, voucherProfilePk);
    // console.log('[purchaseVoucher] oneforyou_pin', oneforyou_pin);
    // console.log('[purchaseVoucher] phone_number', phone_number);
    const payload: any = {
      radius_desk_instance_pk: radiusDeskInstancePk,
      voucher_profile_pk: voucherProfilePk,
    };

    // Add 1FourYou fields if provided
    if (oneforyou_pin) {
      payload.oneforyou_pin = oneforyou_pin;
    }
    if (phone_number) {
      payload.phone_number = phone_number;
    }

    const response = await axiosInstance.post('/wallet/purchase-voucher/', payload);
    // console.log('Voucher purchased:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error purchasing voucher:', error);
    console.log(error.response.data);
    console.log(error.response.status);
    console.log(error.response.statusText);
    console.log(error.response.headers);
    console.log(error.response.config);
    throw error;
  }
};

/**
 * Fetch user vouchers
 * @param token - Authentication token
 * @param page - Page number (default: 1)
 * @param pageSize - Number of vouchers per page (default: 6)
 * @returns Promise<VoucherResponse> - Paginated voucher response
 */
export const getUserVouchers = async (
  token: string,
  page: number = 1,
  pageSize: number = 6
): Promise<VoucherResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<VoucherResponse>('/vouchers/user_vouchers/', {
      params: {
        page,
        page_size: pageSize,
      },
    });
    // console.log('[getUserVouchers] User vouchers fetched:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching user vouchers:', error);
    throw error;
  }
};

/**
 * Fetch voucher statistics
 * @param token - Authentication token
 * @param voucherCode - Voucher code
 * @param radiusDeskInstancePk - Radius desk instance primary key
 * @param radiusDeskCloudPk - Radius desk cloud primary key
 * @returns Promise<VoucherStats> - Voucher statistics
 */
export const getVoucherStats = async (
  token: string,
  voucherCode: string,
  radiusDeskInstancePk: number,
  radiusDeskCloudPk: number
): Promise<VoucherStats> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<VoucherStats>('/vouchers/voucher_stats/', {
      params: {
        voucher_code: voucherCode,
        radius_desk_instance_pk: radiusDeskInstancePk,
        radius_desk_cloud_pk: radiusDeskCloudPk,
      },
    });
    console.log('Voucher stats fetched:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching voucher stats:', error);
    throw error;
  }
};

/**
 * Fetch detailed voucher statistics
 * @param token - Authentication token
 * @param voucherCode - Voucher code
 * @param radiusDeskInstancePk - Radius desk instance primary key
 * @param radiusDeskCloudPk - Radius desk cloud primary key
 * @returns Promise<VoucherStatsDetailed> - Detailed voucher statistics
 */
export const getVoucherStatsDetailed = async (
  token: string,
  voucherCode: string,
  radiusDeskInstancePk: number,
  radiusDeskCloudPk: number
): Promise<VoucherStatsDetailed> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<VoucherStatsDetailed>(
      '/vouchers/get_voucher_stats_detailed/',
      {
        params: {
          voucher_code: voucherCode,
          radius_desk_instance_pk: radiusDeskInstancePk,
          radius_desk_cloud_pk: radiusDeskCloudPk,
        },
      }
    );
    console.log('Detailed voucher stats fetched:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching detailed voucher stats:', error);
    throw error;
  }
};

/**
 * Create a new voucher
 * @param token - Authentication token
 * @param voucherData - Voucher creation data
 * @returns Promise<any> - Created voucher response
 */
export const createVoucher = async (
  token: string,
  voucherData: CreateVoucherRequest
): Promise<any> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post('/vouchers/add_voucher/', voucherData);
    // console.log('Voucher created:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error creating voucher:', error);
    throw error;
  }
};

/**
 * Search vouchers by wallet address or username
 * @param token - Authentication token
 * @param radiusDeskInstancePk - Radius desk instance primary key
 * @param radiusDeskCloudPk - Radius desk cloud primary key
 * @param walletAddress - Wallet address to search for
 * @param username - Username to search for
 * @returns Promise<VoucherResponse> - Paginated voucher response
 */
export const searchVouchers = async (
  token: string,
  radiusDeskInstancePk: number,
  radiusDeskCloudPk: number,
  walletAddress?: string,
  username?: string
): Promise<VoucherResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const params: any = {
      radius_desk_instance_pk: radiusDeskInstancePk,
      radius_desk_cloud_pk: radiusDeskCloudPk,
    };

    if (walletAddress) params.wallet_address = walletAddress;
    if (username) params.username = username;

    const response = await axiosInstance.get<VoucherResponse>('/vouchers/search_vouchers/', {
      params,
    });
    console.log('Vouchers searched:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error searching vouchers:', error);
    throw error;
  }
};
