import { createAxiosInstanceToken } from './axiosInstance';
import {
  MyOCSRegistrationsResponse,
  MyOCSMappingsResponse,
  PublicOCSInstancesResponse,
  OCSInstance,
  OCSOffering,
  OCSSubscriber,
  OCSMapping,
  OCSBalance,
  MobileDataBundle,
  MobileDataPurchase,
  RegisterOCSSubscriberRequest,
  PurchaseMobileDataBundleRequest,
  PurchaseMobileDataBundleResponse,
  OCSOnboardRequest,
  OCSOnboardResponse,
  OCSTopupRequest,
  OCSTopupResponse,
  MappingBundlesResponse,
  MappingHistoryResponse,
  MappingBalanceResponse,
} from './types';

/**
 * Get user's OCS registrations and available instances (legacy endpoint)
 * @param token - Authentication token
 * @returns Promise<MyOCSRegistrationsResponse> - User's registrations and available instances
 */
export const getMyOCSRegistrations = async (token: string): Promise<MyOCSRegistrationsResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);

    const response = await axiosInstance.get<MyOCSRegistrationsResponse>(
      '/ocs-subscribers/my-instances/'
    );
    console.log('[getMyOCSRegistrations] Response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('[getMyOCSRegistrations] Error fetching OCS registrations:', error);
    console.error('[getMyOCSRegistrations] Error response:', error?.response?.data);
    console.error('[getMyOCSRegistrations] Error status:', error?.response?.status);
    throw error;
  }
};

/**
 * Get user's OCS mappings and available instances (new endpoint)
 * @param token - Authentication token
 * @returns Promise<MyOCSMappingsResponse> - User's mappings and available instances
 */
export const getMyOCSMappings = async (token: string): Promise<MyOCSMappingsResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);

    const response = await axiosInstance.get<MyOCSMappingsResponse>(
      '/ocs-subscribers/my-mappings/'
    );
    console.log('[getMyOCSMappings] Response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('[getMyOCSMappings] Error fetching OCS mappings:', error);
    console.error('[getMyOCSMappings] Error response:', error?.response?.data);
    console.error('[getMyOCSMappings] Error status:', error?.response?.status);
    throw error;
  }
};

/**
 * Register IMSI to OCS instance
 * @param token - Authentication token
 * @param data - Registration data
 * @returns Promise<OCSSubscriber> - Created OCS subscriber
 */
export const registerOCSSubscriber = async (
  token: string,
  data: RegisterOCSSubscriberRequest
): Promise<OCSSubscriber> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post<OCSSubscriber>(
      '/ocs-subscribers/create-subscriber/',
      data
    );
    return response.data;
  } catch (error: any) {
    console.error('[registerOCSSubscriber] Error registering OCS subscriber:', error);
    throw error;
  }
};

/**
 * Get current data balance for a specific OCS subscriber (legacy endpoint)
 * @param token - Authentication token
 * @param subscriberId - OCS subscriber ID
 * @returns Promise<OCSBalance> - Balance information
 */
export const getOCSBalance = async (token: string, subscriberId: number): Promise<OCSBalance> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<OCSBalance>(
      `/ocs-subscribers/${subscriberId}/get-balance/`
    );
    return response.data;
  } catch (error: any) {
    console.error('[getOCSBalance] Error fetching OCS balance:', error);
    throw error;
  }
};

/**
 * Get balance for a specific mapping
 * @param token - Authentication token
 * @param mappingId - Mapping ID from registered_instances[].id
 * @returns Promise<MappingBalanceResponse> - Balance for the mapping
 */
export const getMappingBalance = async (
  token: string,
  mappingId: number
): Promise<MappingBalanceResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<MappingBalanceResponse>(
      '/ocs-subscribers/mapping-balance/',
      {
        params: {
          mapping_id: mappingId,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error('[getMappingBalance] Error fetching mapping balance:', error);
    throw error;
  }
};

/**
 * Get available mobile data bundles for user's registered OCS instances (legacy endpoint)
 * @param token - Authentication token
 * @returns Promise<MobileDataBundle[]> - Array of available mobile data bundles
 */
export const getMobileDataBundles = async (token: string): Promise<MobileDataBundle[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<MobileDataBundle[]>('/data-bundles/my-bundles/');
    return response.data;
  } catch (error: any) {
    console.error('[getMobileDataBundles] Error fetching mobile data bundles:', error);
    throw error;
  }
};

/**
 * Get available bundles for a specific mapping
 * @param token - Authentication token
 * @param mappingId - Mapping ID from registered_instances[].id
 * @returns Promise<MappingBundlesResponse> - Bundles for the mapping
 */
export const getMappingBundles = async (
  token: string,
  mappingId: number
): Promise<MappingBundlesResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<MappingBundlesResponse>(
      '/ocs-subscribers/mapping-bundles/',
      {
        params: {
          mapping_id: mappingId,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error('[getMappingBundles] Error fetching mapping bundles:', error);
    throw error;
  }
};

/**
 * Purchase a mobile data bundle using crypto payment
 * @param token - Authentication token
 * @param data - Purchase request data
 * @returns Promise<PurchaseMobileDataBundleResponse> - Purchase response
 */
export const purchaseMobileDataBundle = async (
  token: string,
  data: PurchaseMobileDataBundleRequest
): Promise<PurchaseMobileDataBundleResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post<PurchaseMobileDataBundleResponse>(
      '/wallet/purchase-data-bundle/',
      data
    );
    return response.data;
  } catch (error: any) {
    console.error('[purchaseMobileDataBundle] Error purchasing mobile data bundle:', error);
    throw error;
  }
};

/**
 * Get user's mobile data purchase history
 * @param token - Authentication token
 * @param page - Page number (default: 1)
 * @param pageSize - Items per page (default: 20)
 * @param ocsInstance - Filter by OCS instance ID (optional)
 * @returns Promise<{count: number; next?: string; previous?: string; results: MobileDataPurchase[]}> - Paginated purchase history
 */
export const getMobileDataPurchaseHistory = async (
  token: string,
  page: number = 1,
  pageSize: number = 20,
  ocsInstance?: number
): Promise<{ count: number; next?: string; previous?: string; results: MobileDataPurchase[] }> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const params: any = {
      page,
      page_size: pageSize,
    };

    if (ocsInstance) {
      params.ocs_instance = ocsInstance;
    }

    const response = await axiosInstance.get('/data-purchases/my-purchases/', {
      params,
    });
    return response.data;
  } catch (error: any) {
    console.error(
      '[getMobileDataPurchaseHistory] Error fetching mobile data purchase history:',
      error
    );
    throw error;
  }
};

/**
 * Get list of public OCS instances (no authentication required)
 * @returns Promise<OCSInstance[]> - Array of public OCS instances
 */
export const getPublicOCSInstances = async (): Promise<OCSInstance[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(''); // No token needed for public endpoint
    const response = await axiosInstance.get<OCSInstance[]>('/public/ocs-instances/');
    return response.data;
  } catch (error: any) {
    console.error('[getPublicOCSInstances] Error fetching public OCS instances:', error);
    throw error;
  }
};

/**
 * Get OCS instances that accept crypto payments along with their offerings
 * @param token - Authentication token
 * @returns Promise<OCSInstance[]> - Array of crypto-accepting OCS instances with offerings
 */
export const getCryptoOCSInstancesWithOfferings = async (token: string): Promise<OCSInstance[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const url = '/ocs-instances/crypto-instances-offerings/';
    console.log(
      '[getCryptoOCSInstancesWithOfferings] Full URL:',
      axiosInstance.defaults.baseURL + url
    );
    const response = await axiosInstance.get<OCSInstance[]>(url);
    return response.data;
  } catch (error: any) {
    console.error(
      '[getCryptoOCSInstancesWithOfferings] Error fetching crypto OCS instances:',
      error
    );
    console.error('[getCryptoOCSInstancesWithOfferings] Error response:', error?.response?.data);
    console.error('[getCryptoOCSInstancesWithOfferings] Error status:', error?.response?.status);
    throw error;
  }
};

/**
 * Get offerings for a specific OCS instance (no authentication required)
 * @param instanceId - OCS instance ID
 * @returns Promise<OCSOffering[]> - Array of offerings for the instance
 */
export const getOCSInstanceOfferings = async (instanceId: number): Promise<OCSOffering[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(''); // No token needed for public endpoint
    const response = await axiosInstance.get<{
      instance: OCSInstance;
      offerings: OCSOffering[];
      total_offerings: number;
    }>(`/public/ocs-instances/${instanceId}/offerings/`);
    console.log('[getOCSInstanceOfferings] Response:', response.data);
    return response.data.offerings;
  } catch (error: any) {
    console.error('[getOCSInstanceOfferings] Error fetching OCS instance offerings:', error);
    throw error;
  }
};

/**
 * Get public OCS instances with their offerings (no authentication required)
 * @param registeredInstanceIds - Array of instance IDs the user is already registered with
 * @returns Promise<OCSInstance[]> - Array of OCS instances with offerings, filtered to exclude already registered instances
 */
export const getPublicOCSInstancesWithOfferings = async (
  registeredInstanceIds: number[] = []
): Promise<OCSInstance[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(''); // No token needed for public endpoint

    // First, get all public OCS instances
    const instancesResponse = await axiosInstance.get<OCSInstance[]>('/public/ocs-instances/');
    const allInstances = instancesResponse.data;

    // Filter out instances the user is already registered with
    const availableInstances = allInstances.filter(
      (instance) => !registeredInstanceIds.includes(instance.id)
    );

    // For each available instance, fetch its offerings
    const instancesWithOfferings = await Promise.all(
      availableInstances.map(async (instance) => {
        try {
          const offerings = await getOCSInstanceOfferings(instance.id);
          return {
            ...instance,
            offerings: offerings,
          };
        } catch (error) {
          console.warn(
            `[getPublicOCSInstancesWithOfferings] Failed to fetch offerings for instance ${instance.id}:`,
            error
          );
          return {
            ...instance,
            offerings: [],
          };
        }
      })
    );

    return instancesWithOfferings;
  } catch (error: any) {
    console.error(
      '[getPublicOCSInstancesWithOfferings] Error fetching public OCS instances:',
      error
    );
    throw error;
  }
};

/**
 * Validate IMSI format
 * @param imsi - IMSI to validate
 * @returns boolean - True if valid
 */
export const validateIMSI = (imsi: string): boolean => {
  return /^\d{14,16}$/.test(imsi);
};

/**
 * Validate phone number format (international format)
 * @param phoneNumber - Phone number to validate
 * @returns boolean - True if valid
 */
export const validatePhoneNumber = (phoneNumber: string): boolean => {
  return /^\+[1-9]\d{1,14}$/.test(phoneNumber);
};

/**
 * Format bytes to GB
 * @param bytes - Number of bytes
 * @returns string - Formatted GB string
 */
export const formatBytesToGB = (bytes: number): string => {
  const gb = bytes / (1024 * 1024 * 1024);
  return `${gb.toFixed(2)} GB`;
};

/**
 * Format MB to GB
 * @param mb - Number of MB
 * @returns string - Formatted GB string
 */
export const formatMBToGB = (mb: number): string => {
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
};

/**
 * Onboard OCS subscriber using new endpoint
 * @param token - Authentication token
 * @param data - { imsi, ocs_instance_id, multiSession? }
 */
export const onboardOCSSubscriberNew = async (
  token: string,
  data: OCSOnboardRequest
): Promise<OCSOnboardResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post<OCSOnboardResponse>('/ocs/onboard', data);
    return response.data;
  } catch (error: any) {
    console.error('[onboardOCSSubscriberNew] Error onboarding OCS subscriber:', error);
    throw error;
  }
};

/**
 * Top up OCS using new endpoint
 * @param token - Authentication token
 * @param data - { bundle_id, imsi?, description?, oneforyou_pin?, phone_number? }
 *   - oneforyou_pin and phone_number are required for 1FourYou payment method
 *   - For crypto payments, only bundle_id is needed
 */
export const topupOCS = async (token: string, data: OCSTopupRequest): Promise<OCSTopupResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post<OCSTopupResponse>('/ocs/topup', data);
    return response.data;
  } catch (error: any) {
    console.error('[topupOCS] Error topping up OCS:', error);
    throw error;
  }
};

/**
 * Get top-up history for a specific mapping
 * @param token - Authentication token
 * @param mappingId - Mapping ID from registered_instances[].id
 * @returns Promise<MappingHistoryResponse> - History for the mapping
 */
export const getMappingHistory = async (
  token: string,
  mappingId: number
): Promise<MappingHistoryResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<MappingHistoryResponse>(
      '/ocs-subscribers/mapping-history/',
      {
        params: {
          mapping_id: mappingId,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error('[getMappingHistory] Error fetching mapping history:', error);
    throw error;
  }
};
