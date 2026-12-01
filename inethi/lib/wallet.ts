import { createAxiosInstanceToken, handleApiResponse } from './axiosInstance';
import {
  HasWalletResponse,
  WalletDetails,
  WalletBalanceResponse,
  CreateWalletRequest,
  SendTokenRequest,
  SendTokenResponse,
  TransactionReceipt,
  Wallet,
  Transaction,
  TransactionResponse,
} from './types';

export const hasWallet = async (token: string): Promise<boolean> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<HasWalletResponse>('wallet/has-wallet/');
    const data = handleApiResponse(response);
    return data.has_wallet;
  } catch (error) {
    console.error('Error checking wallet existence:', error);
    throw error;
  }
};

export const getWalletDetails = async (token: string): Promise<WalletDetails> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<Wallet>('wallet/user-wallet-details/');
    const walletData = handleApiResponse(response);

    const wallet: WalletDetails = {
      address: walletData.address,
      name: walletData.name,
      id: walletData.id,
      symbol: walletData.token,
      token: walletData.token_common_name,
    };
    return wallet;
  } catch (error) {
    console.error('Error getting wallet details:', error);
    throw error;
  }
};

export const getWalletBalance = async (token: string): Promise<string> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<WalletBalanceResponse>('wallet/wallet-balance/');
    const data = handleApiResponse(response);
    return data.balance;
  } catch (error) {
    console.error('Error getting wallet balance:', error);
    throw error;
  }
};

export const getUserTransactions = async (token: string): Promise<Transaction[]> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.get<TransactionResponse>('transaction/by-user/');
    const data = handleApiResponse(response);
    // console.log('[getUserTransactions] User transactions fetched:', data);
    return data.results || data; // Handle both paginated and non-paginated responses
  } catch (error) {
    console.error('Error getting user transactions:', error);
    throw error;
  }
};

export const sendTokenByUsername = async (
  token: string,
  username: string,
  amount: number
): Promise<TransactionReceipt> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post<SendTokenResponse>('wallet/send-token-by-username/', {
      username: username,
      amount: amount,
    });
    const data = handleApiResponse(response);
    return data.transaction_receipt;
  } catch (error) {
    console.error('Error sending token by username:', error);
    throw error;
  }
};

export const sendTokenByAddress = async (
  token: string,
  recipientAddress: string,
  amount: number
): Promise<TransactionReceipt> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post<SendTokenResponse>('wallet/send-token-by-address/', {
      recipient_address: recipientAddress,
      amount: amount,
    });
    const data = handleApiResponse(response);
    console.log('[sendTokenByAddress] Transaction receipt:', data.transaction_receipt);
    return data.transaction_receipt;
  } catch (error) {
    console.error('Error sending token by address:', error);
    throw error;
  }
};

export const sendTokenAddressPk = async (
  token: string,
  pk: number,
  amount: number,
  address: string
): Promise<TransactionReceipt> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post<SendTokenResponse>(`wallet/${pk}/send-token/`, {
      recipient_address: address,
      amount: amount,
    });
    const data = handleApiResponse(response);
    return data.transaction_receipt;
  } catch (error) {
    console.error('Error sending token by address:', error);
    throw error;
  }
};

export const sendTokenUsernamePk = async (
  token: string,
  pk: number,
  amount: number,
  username: string
): Promise<TransactionReceipt> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    const response = await axiosInstance.post<SendTokenResponse>(
      `wallet/${pk}/send-token-username/`,
      {
        username: username,
        amount: amount,
      }
    );
    console.log(response.data);
    const data = handleApiResponse(response);
    return data.transaction_receipt;
  } catch (error) {
    console.error('Error sending token by username:', error);
    throw error;
  }
};

export const createWallet = async (token: string, name: string): Promise<WalletDetails> => {
  try {
    const axiosInstance = createAxiosInstanceToken(token);
    console.log('[createWallet REQUEST]', axiosInstance);
    const response = await axiosInstance.post<Wallet>('wallet/', {
      name: name,
    });
    console.log('[CREATE WALLET RESPONSE]', response);
    const walletData = handleApiResponse(response);

    const wallet: WalletDetails = {
      address: walletData.address,
      name: walletData.name,
      id: walletData.id,
      symbol: walletData.token,
      token: walletData.token_common_name,
    };
    return wallet;
  } catch (error) {
    console.error('Error creating wallet:', error);
    throw error;
  }
};
