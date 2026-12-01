import { createAxiosInstanceToken } from './axiosInstance';
import { Bundle, BundlePurchase, PurchaseBundleResponse } from './types';

/**
 * Fetch bundles for a specific RadiusDesk instance
 * @param token - Authentication token
 * @param instanceId - RadiusDesk instance ID to filter bundles
 * @returns Promise<Bundle[]> - Array of bundles for the instance
 */
export const getBundlesForInstance = async (
  token: string,
  instanceId: number
): Promise<Bundle[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const url = '/internet-bundles/';
    const response = await axiosInstance.get<Bundle[]>(url, {
      params: {
        radius_desk_instance: instanceId,
      },
    });
    return response.data;
  } catch (error: any) {
    console.error('[getBundlesForInstance] Error fetching bundles for instance:', error);
    throw error;
  }
};

/**
 * Purchase a bundle (supports both crypto and 1FourYou payment)
 * @param token - Authentication token
 * @param bundleId - Bundle ID to purchase
 * @param oneforyou_pin - Optional: 1FourYou voucher PIN (required for 1foryou payment method)
 * @param phone_number - Optional: Phone number (required for 1foryou payment method)
 * @returns Promise<PurchaseBundleResponse> - Purchase response with transaction details
 */
export const purchaseBundle = async (
  token: string,
  bundleId: number,
  oneforyou_pin?: string,
  phone_number?: string
): Promise<PurchaseBundleResponse> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const url = '/wallet/purchase-bundle/';
    const payload: any = {
      bundle_id: bundleId,
    };

    // Add 1FourYou fields if provided
    if (oneforyou_pin) {
      payload.oneforyou_pin = oneforyou_pin;
    }
    if (phone_number) {
      payload.phone_number = phone_number;
    }

    const response = await axiosInstance.post<PurchaseBundleResponse>(url, payload);
    return response.data;
  } catch (error: any) {
    console.error('[purchaseBundle] Error purchasing bundle:', error);
    throw error;
  }
};

/**
 * Get bundle purchase history for the authenticated user
 * @param token - Authentication token
 * @param radiusDeskInstanceId - Optional RadiusDesk instance ID to filter purchases
 * @returns Promise<BundlePurchase[]> - Array of bundle purchases
 */
export const getBundlePurchaseHistory = async (
  token: string,
  radiusDeskInstanceId?: number
): Promise<BundlePurchase[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const url = '/bundle-purchases/';
    const params = radiusDeskInstanceId ? { radius_desk_instance: radiusDeskInstanceId } : {};

    const response = await axiosInstance.get<BundlePurchase[]>(url, { params });

    return response.data;
  } catch (error: any) {
    console.error('[getBundlePurchaseHistory] Error fetching bundle purchase history:', error);
    throw error;
  }
};
