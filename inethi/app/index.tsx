import { Text } from '@/components/ui/text';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Toast from 'react-native-toast-message';
import { Stack, useRouter } from 'expo-router';
import { AlertCircle } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import * as React from 'react';
import { View, ScrollView, SafeAreaView, Platform, StatusBar } from 'react-native';
import Animated from 'react-native-reanimated';
import { screenFadeInUp, nativeEntering } from '@/lib/animations';
import { getScreenOptions } from '@/lib/theme';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '@/lib/context';
import { WalletContext } from '@/lib/walletContext';
import { WalletComponent } from '@/components/wallet-component';
import { ServicesComponent } from '@/components/services-component';
import { InternetCoupons } from '@/components/internet-coupons';
import { ThemeToggle } from '@/components/theme-toggle';
import { LogOut } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { hasWallet, getWalletDetails, getWalletBalance, createWallet } from '@/lib/wallet';
import { getServices } from '@/lib/services';
import { Service } from '@/lib/types';

export default function Screen() {
  const { colorScheme } = useColorScheme();
  const router = useRouter();
  const authCtx = useContext(AuthContext);
  const walletCtx = useContext(WalletContext);
  const insets = useSafeAreaInsets();

  const [walletBalance, setWalletBalance] = useState<string>('...');
  const [loading, setLoading] = useState(false);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [services, setServices] = useState<Service[]>([]);

  // Check authentication status on mount
  useEffect(() => {
    if (authCtx.isAuthLoading) {
      // Still loading auth state, wait
      return;
    }

    if (!authCtx.isAuthenticated) {
      // Not authenticated, redirect to login
      router.replace('/login');
    }
  }, [authCtx.isAuthenticated, authCtx.isAuthLoading, router]);

  // Fetch wallet and services data when authenticated
  useEffect(() => {
    const fetchWalletServiceData = async () => {
      if (!authCtx.isAuthenticated || !authCtx.token) return;

      try {
        setLoading(true);

        // Fetch services
        const servicesData = await getServices(authCtx.token);
        setServices(servicesData);

        // Fetch wallet data
        const hasWalletResponse = await hasWallet(authCtx.token);

        if (hasWalletResponse) {
          const walletResponseData = await getWalletDetails(authCtx.token);
          walletCtx.setAddress(walletResponseData.address);
          walletCtx.setId(walletResponseData.id);
          walletCtx.setName(walletResponseData.name);
          walletCtx.setToken(walletResponseData.token);
          walletCtx.setSymbol(walletResponseData.symbol);

          const balance = await getWalletBalance(authCtx.token);
          setWalletBalance(balance);
        }
      } catch (error: any) {
        console.error('Error fetching wallet and services data:', error);
        if (error?.response?.status === 403) {
          setError('Authentication Failure. Please log back in.');
          walletCtx.logout();
          authCtx.logout();
        } else {
          setError('Error fetching data. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchWalletServiceData();
  }, [authCtx.isAuthenticated, authCtx.token]);

  const handlePressCreate = async (walletName: string) => {
    console.log('handlePressCreate', walletName);
    setError(null);

    if (!walletName || walletName.length < 1) {
      setError('Please enter a wallet name');
      return;
    }

    try {
      setLoadingCreate(true);
      const walletData = await createWallet(authCtx.token!, walletName);
      console.log(walletData);

      walletCtx.setAddress(walletData.address);
      walletCtx.setId(walletData.id);
      walletCtx.setName(walletData.name);
      walletCtx.setToken(walletData.token);
      walletCtx.setSymbol(walletData.symbol);

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Successfully created wallet!',
      });
    } catch (error: any) {
      console.error('[handleCreateWallet ERROR]', error);
      setError('Failed to create wallet. Please try again.');
    } finally {
      setLoadingCreate(false);
    }
  };

  const handlePressRefresh = async () => {
    try {
      setRefreshing(true);
      const balance = await getWalletBalance(authCtx.token!);
      console.log('[handlePressRefresh] balance', balance);
      setWalletBalance(balance);
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Balance refreshed successfully!',
      });
    } catch (error) {
      console.error('Error refreshing wallet balance:', error);
      setError('Failed to refresh balance. Please try again.');
    } finally {
      setRefreshing(false);
    }
  };

  const handlePressShowQrCode = () => {
    // This will be handled by the AlertDialog in the wallet component
  };

  const handlePressFullDetails = () => {
    // Navigate to transactions page
    router.push('/transactions');
  };

  const handleCouponHistory = () => {
    router.push('/coupons');
  };

  const handlePressCopyAddress = async () => {
    if (!walletCtx.address) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No wallet address available to copy.',
      });
      return;
    }

    try {
      await Clipboard.setStringAsync(walletCtx.address);
      Toast.show({
        type: 'success',
        text1: 'Copied!',
        text2: 'Wallet address copied to clipboard!',
      });
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to copy wallet address to clipboard.',
      });
    }
  };

  const handlePressService = (service: Service) => {
    // Navigate to WebView with service URL
    router.push({
      pathname: '/webview',
      params: {
        url: service.url,
        name: service.name,
      },
    });
  };

  const handlePressServiceDetails = (service: Service) => {
    Toast.show({
      type: 'info',
      text1: 'Service Details',
      text2: `Viewing details for ${service.name}`,
    });
    // TODO: Implement service details page
  };

  const handleLogout = () => {
    authCtx.logout();
    walletCtx.logout();
    router.replace('/login');
  };

  const screenOpts = {
    ...getScreenOptions(colorScheme ?? 'light', ''),
    headerRight: () => (
      <View className="flex-row items-center gap-2">
        <ThemeToggle />
        <Button variant="ghost" size="icon" onPress={handleLogout} className="rounded-full">
          <Icon as={LogOut} className="size-5" />
        </Button>
      </View>
    ),
  };

  // Show loading screen while checking auth
  if (authCtx.isAuthLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text>Loading...</Text>
      </View>
    );
  }

  // If not authenticated, don't render the main content
  if (!authCtx.isAuthenticated) {
    return null;
  }

  return (
    <SafeAreaView className="flex-1">
      <Stack.Screen options={screenOpts} />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top,
          paddingBottom: insets.bottom + 20,
        }}>
        <Animated.View className="flex-1 gap-8 p-4" entering={nativeEntering(screenFadeInUp)}>
          {error && (
            <Alert icon={AlertCircle}>
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <WalletComponent
            handlePressCreate={handlePressCreate}
            handlePressRefresh={handlePressRefresh}
            handlePressShowQrCode={handlePressShowQrCode}
            handlePressFullDetails={handlePressFullDetails}
            handlePressCopyAddress={handlePressCopyAddress}
            loading={loading}
            loadingCreate={loadingCreate}
            refreshing={refreshing}
            error={null}
            walletBalance={walletBalance}
          />

          <InternetCoupons onPressCouponHistory={handleCouponHistory} />

          <ServicesComponent
            services={services}
            type="Global"
            onPressService={handlePressService}
            onPressServiceDetails={handlePressServiceDetails}
            loading={loading}
          />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
