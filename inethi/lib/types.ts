// API Response Types
export interface AuthTokenResponse {
  token: string;
  refresh_token: string;
  expires_in: number;
}

export interface RefreshTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

// User Types
export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  date_joined: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  phone: string;
  imsiFour: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface UpdateUserRequest {
  first_name?: string;
  last_name?: string;
  email?: string;
}

// Service Types
export interface Service {
  id: number;
  name: string;
  description: string;
  url: string;
  type: 'entertainment' | 'learning' | 'utility';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceResponse {
  services: Service[];
}

// Transaction Types
export interface Transaction {
  id: number;
  sender?: User;
  recipient?: User;
  recipient_address?: string;
  amount: number;
  category: 'Transfer' | 'INTERNET_COUPON' | 'REWARD';
  transaction_hash: string;
  block_number: number;
  block_hash: string;
  gas_used: number;
  timestamp: string;
  token: string;
}

export interface TransactionResponse {
  count: number;
  next?: string;
  previous?: string;
  results: Transaction[];
}

export interface TransactionReceipt {
  transactionHash: string;
  blockHash: string;
  blockNumber: number;
  gasUsed: number;
  status: number;
  transactionIndex: number;
}

// Voucher Types
export interface Voucher {
  id: number;
  voucher_code: string;
  realm: number;
  cloud: number;
  radius_desk_instance: number;
  user?: number;
  wallet_address?: string;
  created_at: string;
  updated_at: string;
  radius_desk_instance_name?: string;
  profile_name?: string;
  profile_data_limit_gb?: number;
  profile_data_limit_enabled?: boolean;
  profile_speed_limit_mbs?: number;
  profile_speed_limit_enabled?: boolean;
  profile_cost?: number;
  profile_payment_method?: 'crypto' | '1foryou' | 'other';
}

export interface VoucherStats {
  voucher_code: string;
  status: 'used' | 'unused';
  message?: string;
  most_recent_stop_time?: string;
  total_data_used_gb: number;
  total_time_connected_hours: number;
  total_sessions: number;
  total_data_bytes: number;
  total_time_seconds: number;
}

export interface VoucherStatsDetailed {
  voucher_code: string;
  profile_name?: string;
  data_limit_gb?: number;
  data_limit_enabled: boolean;
  usage_percentage?: number;
  total_sessions: number;
  total_data_in?: string;
  total_data_out?: string;
  total_data_inout?: string;
  sessions: any[];
}

export interface VoucherResponse {
  count: number;
  next?: string;
  previous?: string;
  results: Voucher[];
}

export interface CreateVoucherRequest {
  radius_desk_instance_pk: number;
  radius_desk_profile_pk: number;
  radius_desk_cloud_pk: number;
  radius_desk_realm_pk: number;
  quantity?: number;
  sender_address?: string;
  recipient_address?: string;
  amount?: number;
  category?: string;
  token?: string;
}

// RadiusDesk Types
export interface RadiusDeskProfile {
  id: number;
  name: string;
  cost: number;
  payment_method: 'crypto' | '1foryou' | 'other';
  data_limit_gb?: number;
  data_limit_enabled: boolean;
  data_limit_reset?: string;
  speed_limit_mbs?: number;
  speed_limit_enabled: boolean;
  radius_desk_id: number;
  realm: number;
  cloud: number;
  radius_desk_instance: number;
}

export interface RadiusDeskInstance {
  id: number;
  name: string;
  base_url: string;
  username: string;
  accepts_crypto: boolean;
  administrators: number[];
  profiles?: RadiusDeskProfile[];
}

export interface CryptoInstancesResponse {
  id: number;
  name: string;
  base_url: string;
  username: string;
  accepts_crypto: boolean;
  profiles: RadiusDeskProfile[];
}

// Wallet Types
export interface Wallet {
  id: number;
  name: string;
  address: string;
  token_common_name: string;
  token: string;
}

export interface WalletDetails {
  address: string;
  name: string;
  id: number;
  symbol: string;
  token: string;
}

export interface HasWalletResponse {
  has_wallet: boolean;
}

export interface WalletBalanceResponse {
  balance: string;
}

export interface CreateWalletRequest {
  name: string;
}

export interface SendTokenRequest {
  recipient_address?: string;
  username?: string;
  amount: number;
}

export interface SendTokenResponse {
  transaction_receipt: TransactionReceipt;
}

// Error Types
export interface ApiError {
  detail?: string;
  [key: string]: string[] | string | undefined;
}

// Context Types
export interface AuthContextType {
  token: string | null;
  refreshToken: string | null;
  expiresIn: number | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  authenticate: (token: string, refreshToken: string, expiresIn: number) => void;
  logout: () => void;
}

export interface UserContextType {
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  email: string | null;
  setUserFirstName: (firstName: string) => void;
  setUserLastName: (lastName: string) => void;
  setUserUsername: (username: string) => void;
  setUserEmail: (email: string) => void;
}

export interface WalletContextType {
  hasWallet: boolean;
  address: string | null;
  name: string | null;
  token: string | null;
  tokenSymbol: string | null;
  id: number | null;
  setAddress: (address: string) => void;
  setName: (name: string) => void;
  setToken: (token: string) => void;
  setSymbol: (symbol: string) => void;
  setId: (id: number) => void;
  logout: () => void;
}

// Form Types
export interface SignInFormData {
  username: string;
  password: string;
}

export interface SignUpFormData {
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  phone?: string;
  password: string;
  confirmPassword: string;
}

// RadiusDesk Permanent User Types
export interface RadiusDeskUser {
  id: number;
  user: number;
  user_email: string;
  user_username: string;
  radius_desk_instance: number;
  radius_desk_instance_name: string;
  username: string;
  radiusdesk_id: number;
  profile: number | null;
  profile_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface RadiusDeskUserBalance {
  username: string;
  balance_gb: number;
  radius_desk_instance: number;
}

export interface CreatePermanentUserRequest {
  radius_desk_instance_pk: number;
  profile_pk?: number; // Optional - backend ignores this field but accepts it for backward compatibility
  password: string;
  username?: string;
  name?: string;
  surname?: string;
  email?: string;
  phone?: string;
}

export interface AddSimCardRequest {
  imsi_four: number; 
}

export interface AddDataRequest {
  amount: number;
  unit: 'mb' | 'gb';
  comment?: string;
}

export interface AddTimeRequest {
  amount: number;
  unit: 'minutes' | 'hours' | 'days';
  comment?: string;
}

export interface TopUpResponse {
  success: boolean;
  message: string;
  radiusdesk_response: {
    success: boolean;
  };
}

export interface RadiusDeskProfileDetailed {
  id: number;
  name: string;
  realm: number;
  cloud: number;
  radius_desk_instance: number;
  radius_desk_id: number;
  data_limit_enabled: boolean;
  data_limit_gb: number;
  data_limit_reset: string;
  speed_limit_enabled: boolean;
  speed_limit_mbs: number;
  limit_session_enabled: boolean;
  session_limit: number;
  cost: number;
}

// Internet Bundle Types
export interface Bundle {
  id: number;
  name: string;
  radius_desk_instance: number;
  radius_desk_instance_name: string;
  price: number;
  payment_method: 'crypto' | '1foryou' | 'yoco' | 'other';
  data_gb: number;
  time_minutes: number;
  is_data_bundle: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BundlePurchase {
  id: number;
  user: number;
  user_username: string;
  bundle: number;
  bundle_name: string;
  radiusdesk_user: number;
  radiusdesk_username: string;
  transaction: number | null;
  payment_method: string;
  amount_paid: number;
  purchase_date: string;
  status: 'success' | 'failed' | 'pending';
}

// Purchase Bundle Response - Can be either crypto or 1FourYou response
export interface PurchaseBundleResponse {
  // Common fields
  success?: boolean;
  message?: string;
  bundle?: {
    name: string;
    type: 'data' | 'time';
    amount: number;
    unit: 'GB' | 'minutes';
  };
  bundle_name?: string;
  amount_applied?: number;
  unit?: string;

  // Crypto payment response fields
  bundle_purchase_id?: number;
  transaction_receipt?: TransactionReceipt;

  // 1FourYou payment response fields
  payment_method?: '1foryou' | 'crypto';
  amount_paid?: number;
  transaction_reference?: string;
  change_voucher?: ChangeVoucher;
}

// OCS (Online Charging System) Types
export interface OCSInstance {
  id: number;
  name: string;
  base_url: string;
  accepts_crypto: boolean;
  offerings?: OCSOffering[];
}

export interface OCSOffering {
  id: number;
  name: string;
  offering_id?: string; // Optional since the API response doesn't include this
  description: string;
  price: number;
  data_mb: number;
  validity_days?: number; // Optional since the API response doesn't include this
  is_active: boolean;
}

export interface OCSSubscriber {
  id: number;
  user: number;
  user_email: string;
  user_username: string;
  ocs_instance: number;
  ocs_instance_name: string;
  imsi: string;
  phone_number: string;
  service_id: string;
  product_id: string;
  created_at: string;
  updated_at: string;
}

// New OCS Mapping structure (replaces OCSSubscriber for my-mappings endpoint)
export interface OCSMapping {
  id: number;
  imsi: string;
  service_id: string;
  product_id: string;
  created_at: string;
  updated_at: string;
  ocs_instance: {
    id: number;
    name: string;
    base_url: string;
    accepts_crypto: boolean;
  };
}

export interface OCSBalance {
  success: boolean;
  total_balance_bytes: number;
  total_balance_formatted: string;
  buckets: OCSBalanceBucket[];
  error: string | null;
}

export interface OCSBalanceBucket {
  bucket_id: string;
  remaining_amount: number;
  remaining_amount_formatted: string;
  unit: string;
}

// New Mapping Balance Response structure
export interface MappingBalanceBucket {
  bucket_id: string;
  amount_bytes: number;
  amount_formatted: string;
  units: string;
}

export interface MappingBalance {
  total_bytes: number;
  total_mb: number;
  total_gb: number;
  total_formatted: string;
  buckets_count: number;
  buckets: MappingBalanceBucket[];
}

export interface MappingBalanceResponse {
  mapping_id: number;
  imsi: string;
  product_id: string;
  ocs_instance: {
    id: number;
    name: string;
  };
  balance: MappingBalance;
}

export interface MobileDataBundle {
  id: number;
  name: string;
  ocs_instance: number;
  ocs_instance_name: string;
  product_offering: number;
  product_offering_name: string;
  price: number;
  payment_method: 'crypto' | '1foryou';
  data_mb: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MobileDataPurchase {
  id: number;
  user: number;
  bundle: {
    id: number;
    name: string;
    price: number;
    data_mb: number;
  };
  ocs_subscriber: {
    id: number;
    imsi: string;
    phone_number: string;
    ocs_instance_name: string;
  };
  transaction: {
    id: number;
    amount: string;
    token: string;
    transaction_hash: string;
    status: string;
  };
  payment_method: string;
  amount_paid: number;
  purchase_date: string;
  status: 'success' | 'failed' | 'pending';
}

export interface RegisterOCSSubscriberRequest {
  ocs_instance_pk: number;
  imsi: string;
  phone_number: string;
  offering_id: string;
  initial_balance_bytes?: number;
}

export interface PurchaseMobileDataBundleRequest {
  bundle_id: number;
  payment_method: 'crypto';
  transaction_hash?: string;
}

export interface PurchaseMobileDataBundleResponse {
  success: boolean;
  message: string;
  transaction: {
    id: number;
    amount: string;
    token: string;
    transaction_hash?: string;
    status: string;
  };
  data_purchase: {
    id: number;
    bundle: number;
    amount_paid: number;
    purchase_date: string;
    status: string;
  };
  balance_after: string;
  change_voucher?: {
    pin: string;
    amount: string;
    expiry_date: string;
  };
}

export interface MyOCSRegistrationsResponse {
  registered_instances: OCSSubscriber[];
  available_instances: OCSInstance[];
  total_registered: number;
  total_available: number;
}

// New OCS Mappings Response structure
export interface MyOCSMappingsResponse {
  registered_instances: OCSMapping[];
  available_instances: OCSInstance[];
  total_registered: number;
  total_available: number;
}

export interface PublicOCSInstancesResponse {
  available_instances: OCSInstance[];
  total_available: number;
}

// New OCS onboarding/top-up API types
export interface OCSOnboardRequest {
  imsi: string; // 14–16 digits
  ocs_instance_id: number;
  // multiSession is always false per UI decision; omit to use backend default
  multiSession?: boolean;
}

export interface OCSOnboardResponse {
  service: any;
  product: any;
  productId: string;
}

// Change Voucher type for 1FourYou payments
export interface ChangeVoucher {
  pin: string;
  amount: number;
  expiry_date?: string;
  serial_number?: string;
  status?: string;
  message: string;
}

export interface OCSTopupRequest {
  bundle_id: number;
  imsi?: string;
  description?: string;
  oneforyou_pin?: string; // Required for 1FourYou payment method
  phone_number?: string; // Required for 1FourYou payment method
}

export interface OCSTopupResponse {
  success: boolean;
  adjustment: {
    id: string;
    amount: { units: 'bytes'; amount: number };
    product: { id: string };
  };
  productId: string;
  amount_bytes: number;
  payment?: {
    method: string;
    status: string;
    amount: number;
    transaction_reference: string;
  };
  change_voucher?: ChangeVoucher;
}

// Mapping Bundles Response
export interface MappingBundlesResponse {
  mapping_id: number;
  imsi: string;
  ocs_instance: {
    id: number;
    name: string;
  };
  bundles: MobileDataBundle[];
  total_bundles: number;
}

// Mapping History Response
export interface MappingHistoryItem {
  id: number;
  mapping: number;
  imsi: string;
  bundle: number;
  bundle_name: string;
  bundle_data_mb: number;
  amount_bytes: number;
  amount_gb: number;
  adjustment_id: string;
  status: 'success' | 'failed';
  description: string;
  created_at: string;
}

export interface MappingHistoryResponse {
  mapping_id: number;
  imsi: string;
  product_id: string;
  ocs_instance: {
    id: number;
    name: string;
  };
  history: MappingHistoryItem[];
  total_topups: number;
}
