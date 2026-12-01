import { createContext, useState } from 'react';
import { WalletContextType } from './types';

export const WalletContext = createContext<WalletContextType>({
  hasWallet: false,
  address: null,
  name: null,
  token: null,
  tokenSymbol: null,
  id: null,
  setAddress: () => {},
  setName: () => {},
  setToken: () => {},
  setSymbol: () => {},
  setId: () => {},
  logout: () => {},
});

export const WalletContextProvider = ({ children }: { children: React.ReactNode }) => {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletName, setWalletName] = useState<string | null>(null);
  const [walletToken, setWalletToken] = useState<string | null>(null);
  const [walletSymbol, setWalletSymbol] = useState<string | null>(null);
  const [walletId, setWalletId] = useState<number | null>(null);

  const setAddress = (address: string) => {
    setWalletAddress(address);
  };

  const setName = (name: string) => {
    setWalletName(name);
  };

  const setToken = (token: string) => {
    setWalletToken(token);
  };

  const setSymbol = (symbol: string) => {
    setWalletSymbol(symbol);
  };

  const setId = (id: number) => {
    setWalletId(id);
  };

  const logout = () => {
    setWalletAddress(null);
    setWalletName(null);
    setWalletToken(null);
    setWalletSymbol(null);
    setWalletId(null);
  };

  const value: WalletContextType = {
    address: walletAddress,
    hasWallet: !!walletAddress,
    name: walletName,
    token: walletToken,
    tokenSymbol: walletSymbol,
    id: walletId,
    setAddress: setAddress,
    setName: setName,
    setToken: setToken,
    setSymbol: setSymbol,
    setId: setId,
    logout: logout,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};
