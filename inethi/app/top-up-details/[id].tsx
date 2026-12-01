import React, { useEffect, useState, useContext } from 'react';
import { View, SafeAreaView, Platform } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  NativeSelectScrollView,
  SelectGroup,
  SelectLabel,
  type Option,
} from '@/components/ui/select';
import { LogOut, Wifi, Loader2, AlertCircle, CheckCircle, Copy, Gift } from 'lucide-react-native';
import { AuthContext } from '@/lib/context';
import { WalletContext } from '@/lib/walletContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'nativewind';
import { ThemeToggle } from '@/components/theme-toggle';
import { getRadiusDeskUsers, checkRadiusDeskUserBalance } from '@/lib/radiusDeskUsers';
import {
  getBundlesForInstance,
  purchaseBundle,
  getBundlePurchaseHistory,
} from '@/lib/radiusDeskBundles';
import { RadiusDeskUser, Bundle, BundlePurchase, ChangeVoucher } from '@/lib/types';
import { getScreenOptions } from '@/lib/theme';
import Animated from 'react-native-reanimated';
import { staggeredFadeIn, nativeEntering } from '@/lib/animations';
import Toast from 'react-native-toast-message';

import { ScrollView } from 'react-native-gesture-handler';

import { Alert } from 'react-native';
import * as Linking from 'expo-linking';

// ─── Helper functions (module scope, defined ONCE) ───
function normalizeKenyanPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s\-()]/g, '').trim();
  if (!cleaned) return null;
  if (/^\+254[17]\d{8}$/.test(cleaned)) return cleaned.slice(1);
  if (/^254[17]\d{8}$/.test(cleaned))  return cleaned;
  if (/^0[17]\d{8}$/.test(cleaned))    return '254' + cleaned.slice(1);
  if (/^[17]\d{8}$/.test(cleaned))     return '254' + cleaned;
  return null;
}


const handlePurchaseBundle = async () => {
  if (!authCtx.token || !selectedBundle || !user) return;

  setShowConfirmDialog(false);
  setProcessing(true);

  // Show info popup
  Alert.alert(
    'Processing Purchase',
    'Your transaction is being processed. Please wait...',
    [{ text: 'OK' }]
  );

  // Your purchase logic here...
  try {
    // ... purchase code
  } catch (error) {
    Alert.alert('Error', 'Purchase failed. Please try again.');
  } finally {
    setProcessing(false);
  }
};

export default function TopUpDetailsPage() {
  const { colorScheme } = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const authCtx = useContext(AuthContext);
  const walletCtx = useContext(WalletContext);
  const [user, setUser] = useState<RadiusDeskUser | null>(null);
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [selectedBundle, setSelectedBundle] = useState<Option | undefined>();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'crypto' | '1foryou' | 'yoco' | 'm-pesa' | null>(
    null
  );
  const [activeTab, setActiveTab] = useState<'data' | 'time'>('data');
  const [purchaseHistory, setPurchaseHistory] = useState<BundlePurchase[]>([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  // Balance state
  const [balance, setBalance] = useState<number | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [balanceError, setBalanceError] = useState<string | null>(null);
  // 1Voucher payment fields
  const [voucherPin, setVoucherPin] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [voucherPinError, setVoucherPinError] = useState('');
  const [phoneNumberError, setPhoneNumberError] = useState('');
  
  // M-Pesa payment fields
  const [safariNumber, setSafariNumber] = useState('');
  const [safariNumberError, setSafariNumberError] = useState('');
  
  // Success state
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [changeVoucher, setChangeVoucher] = useState<ChangeVoucher | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  const handleLogout = () => {
    authCtx.logout();
    walletCtx.logout();
    router.replace('/login');
  };

  const contentInsets = {
    top: insets.top,
    bottom: Platform.select({ ios: insets.bottom, android: insets.bottom + 24 }),
    left: 12,
    right: 12,
  };

  const screenOpts = {
    ...getScreenOptions(colorScheme ?? 'light', 'Account Details'),
    headerRight: () => (
      <View className="flex-row items-center gap-2">
        <ThemeToggle />
        <Button variant="ghost" size="icon" onPress={handleLogout} className="rounded-full">
          <Icon as={LogOut} className="size-5" />
        </Button>
      </View>
    ),
  };

  const fetchData = async () => {
    if (!authCtx.token || !id) return;
    
    setLoading(true);
    try {
      const users = await getRadiusDeskUsers(authCtx.token);
      const foundUser = users.find((u) => u.id === parseInt(id));

      if (!foundUser) {
        setErrorMessage('Account not found');
        setShowErrorDialog(true);
        return;
      }
      
      setUser(foundUser);

      // Fetch bundles for this instance
      const bundlesData = await getBundlesForInstance(
        authCtx.token,
        foundUser.radius_desk_instance
      );
      setBundles(bundlesData);

      // Derive available payment methods and auto-select if only one
      if (bundlesData.length > 0) {

        const methods = [...new Set(bundlesData.map((b) => b.payment_method))]
          .filter(m => ['crypto', '1foryou', 'yoco', 'm-pesa'].includes(m));


        if (methods.length === 1) {
          const method = methods[0];
          setSelectedPaymentMethod(method);
          setActiveTab('data');
          // Auto-select first matching bundle for default tab
          const dataFiltered = bundlesData.filter(
            (b) => b.payment_method === method && b.is_data_bundle === true
          );
          const timeFiltered = bundlesData.filter(
            (b) => b.payment_method === method && b.is_data_bundle === false
          );
          const tab = dataFiltered.length > 0 ? 'data' : 'time';
          if (tab === 'time') setActiveTab('time');
          const first = (dataFiltered.length > 0 ? dataFiltered : timeFiltered)[0];
          if (first) {
            setSelectedBundle({
              value: first.id.toString(),
              label: `${first.name} - ${formatCurrency(first.price, first.payment_method)}`,
            });
          }
        } else {
          setSelectedPaymentMethod(null);
          setSelectedBundle(undefined);
        }
      }

      // Fetch purchase history for this RadiusDesk instance
      const historyData = await getBundlePurchaseHistory(
        authCtx.token,
        foundUser.radius_desk_instance
      );
      setPurchaseHistory(historyData);

      // Fetch balance for this user (don't block page load if it fails)
      fetchBalance(foundUser.radius_desk_instance, foundUser.username);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      setErrorMessage('Failed to load account details. Please try again.');
      setShowErrorDialog(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchBalance = async (instanceId: number, username: string) => {
    if (!authCtx.token) return;

    setBalanceLoading(true);
    setBalanceError(null);
    try {
      const balanceData = await checkRadiusDeskUserBalance(authCtx.token, instanceId, username);
      // null is returned for new users with no data assigned
      if (balanceData === null) {
        setBalance(null);
      } else {
        setBalance(balanceData.balance_gb);
      }
    } catch (error: any) {
      console.error('Error fetching balance:', error);
      setBalanceError(error?.response?.data?.error || error?.message || 'Failed to load balance');
      // Don't set balance to null, keep previous value if available
    } finally {
      setBalanceLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [authCtx.token, id]);

  const getFilteredBundles = (): Bundle[] => {
    if (!selectedPaymentMethod) return [];
    return bundles.filter((b) => {
      if (b.payment_method !== selectedPaymentMethod) return false;
      if (activeTab === 'data') return b.is_data_bundle === true;
      return b.is_data_bundle === false;
    });
  };

  const getTabCounts = () => {
    if (!selectedPaymentMethod) return { data: 0, time: 0 };
    const data = bundles.filter(
      (b) => b.payment_method === selectedPaymentMethod && b.is_data_bundle === true
    ).length;
    const time = bundles.filter(
      (b) => b.payment_method === selectedPaymentMethod && b.is_data_bundle === false
    ).length;
    return { data, time };
  };

  const ALLOWED_PAYMENT_METHODS = ['crypto', '1foryou', 'yoco','m-pesa'] as const;
  type PaymentMethod = typeof ALLOWED_PAYMENT_METHODS[number];
  
  const getAvailablePaymentMethods = (): (typeof ALLOWED_PAYMENT_METHODS)[number][] => {
    return [...new Set(bundles.map((b) => b.payment_method))].filter(
      (m): m is (typeof ALLOWED_PAYMENT_METHODS)[number] => 
        ALLOWED_PAYMENT_METHODS.includes(m as any)
    );
  };


  const autoSelectFirstBundle = (method: PaymentMethod, tab: 'data' | 'time') => {
    const filtered = bundles.filter((b) => {
      if (b.payment_method !== method) return false;
      if (tab === 'data') return b.is_data_bundle === true;
      return b.is_data_bundle === false;
    });
    if (filtered.length > 0) {
      const first = filtered[0];
      setSelectedBundle({
        value: first.id.toString(),
        label: `${first.name} - ${formatCurrency(first.price, first.payment_method)}`,
      });
    } else {
      setSelectedBundle(undefined);
    }
  };

  const onPaymentMethodChange = (method: 'crypto' | '1foryou' | 'yoco' | 'm-pesa' ) => {
    setSelectedPaymentMethod(method);
    setActiveTab('data');
    setSelectedBundle(undefined);
    setVoucherPin('');
    setPhoneNumber('');
    setVoucherPinError('');
    setPhoneNumberError('');
    setSafariNumber('');
    setSafariNumberError('');
    autoSelectFirstBundle(method, 'data');
  };

  const onTabChange = (tab: 'data' | 'time') => {
    setActiveTab(tab);
    setSelectedBundle(undefined);
    if (selectedPaymentMethod) {
      autoSelectFirstBundle(selectedPaymentMethod, tab);
    }
  };

  const handlePurchaseBundle = async () => {
    if (!authCtx.token || !selectedBundle || !user) return;

    setShowConfirmDialog(false);
    setProcessing(true);
    
    // Show info popup
    if(selectedPaymentMethod === 'yoco'){ 
        
        
        //const pathname = usePathname(); // Kry bv. "/profile/settings"
        //const currentDeepLink = Linking.createURL(pathname);
        //Alert.alert("Huidige Deep Link", currentDeepLink);
        
        try {
          const bundleId = parseInt(selectedBundle.value);
          const selectedBundleObj = bundles.find((b) => b.id.toString() === selectedBundle.value);

          if (!selectedBundleObj) {
            setErrorMessage('Selected bundle not found.');
            setShowErrorDialog(true);
            setProcessing(false);
            return;
          }
          

          //-------------------
          const yoco_amount = selectedBundleObj.price * 100;      
          const response = await fetch('https://backend.inethi-test.online/api/v1/yoco/checkout/', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              amount_in_cents: yoco_amount, // Bedrag in Suid-Afrikaanse sent
              currency: 'ZAR',
              metadata : {
                data_gb : selectedBundleObj.data_gb,
                price   : selectedBundleObj.price,
                bundle_id : selectedBundleObj.id,
                bundle_name : selectedBundleObj.name,
                radius_desk_instance : selectedBundleObj.radius_desk_instance,
                radius_desk_instance_name : selectedBundleObj.radius_desk_instance_name,
                permanent_user_id : id
              }              
            }),
          });

          const data = await response.json();

          if (response.ok && data.redirectUrl) {
          
            setProcessing(false); 
              
            // Open in the FULL external browser, not the in-app browser
            await Linking.openURL(data.redirectUrl);
            
            // Note: openURL returns immediately after opening the browser.
            // It does NOT wait for the user to return to your app.
          } else {
            Alert.alert("Fout", data.error || "Kon nie 'n betalingsessie skep nie.");
          }        
          //-----------------------
          
          
          //Alert.alert(
          //    'Yoco Purchase Pappie '+selectedBundleObj.payment_method,
          //    'Yoco Purchase - Redirect to Yoc',
          //    [{ text: 'OK' }]
          //  );
          setProcessing(false);   
        } catch (error: any) {
            console.error('Purchase error:', error);
        
        }
    
    
    } else if (selectedPaymentMethod === 'm-pesa'){
    
        // 1. Must be filled in
        const stkNumberRaw = safariNumber.trim();
        if (!stkNumberRaw) {
        Alert.alert("Validation Error", "Please enter your M-Pesa phone number.");
        setProcessing(false);
        return;
        }

        // 2. Must be a valid Kenyan number
        const stkNumber = normalizeKenyanPhone(stkNumberRaw);
        if (!stkNumber) {
        Alert.alert(
          "Invalid Phone Number",
          "Please enter a valid Kenyan M-Pesa number, e.g. 0712345678 or 254712345678."
        );
        setProcessing(false);
        return;
        }

        Alert.alert("Info", "We are kicking off M-Pesa"); 

        try {
          const bundleId = parseInt(selectedBundle.value);
          const selectedBundleObj = bundles.find((b) => b.id.toString() === selectedBundle.value);

          if (!selectedBundleObj) {
            setErrorMessage('Selected bundle not found.');
            setShowErrorDialog(true);
            setProcessing(false);
            return;
          }
          
          //-------------------
          const amount = selectedBundleObj.price;  
          const response = await fetch('https://backend.inethi-test.online/api/v1/mpesa/create-stk-push/', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              //phone : '254708374149',
              phone: stkNumber, // normalized to 2547XXXXXXXX / 2541XXXXXXXX
              amount: amount,
              metadata : {
                data_gb : selectedBundleObj.data_gb,
                price   : selectedBundleObj.price,
                bundle_id : selectedBundleObj.id,
                bundle_name : selectedBundleObj.name,
                radius_desk_instance : selectedBundleObj.radius_desk_instance,
                radius_desk_instance_name : selectedBundleObj.radius_desk_instance_name,
                permanent_user_id : id
              }              
            }),
          });

          const data = await response.json();

          if (response.ok) {        
            Alert.alert("Info", data.status || "Could not get the status");            
          } else {
            Alert.alert("Warning", data.error || "Coud not create the STK Push");
          }        
          //-----------------------
          setProcessing(false);
             
        } catch (error: any) {
        
            console.error('Purchase error:', error);
        
        }
            
    }else{
    
        try {
          const bundleId = parseInt(selectedBundle.value);
          const selectedBundleObj = bundles.find((b) => b.id.toString() === selectedBundle.value);

          if (!selectedBundleObj) {
            setErrorMessage('Selected bundle not found.');
            setShowErrorDialog(true);
            setProcessing(false);
            return;
          }

          // Build request - pass 1Voucher fields if needed
          const oneforyouPin =
            selectedBundleObj.payment_method === '1foryou' ? voucherPin.trim() : undefined;
          const phoneNum =
            selectedBundleObj.payment_method === '1foryou' ? phoneNumber.trim() : undefined;

          const response = await purchaseBundle(authCtx.token, bundleId, oneforyouPin, phoneNum);

          // Handle change voucher if present
          if (response.change_voucher) {
            setChangeVoucher(response.change_voucher);
          }

          // Set success message based on response type
          let successMsg = '';
          if (response.bundle) {
            // 1Voucher response
            successMsg = `Successfully purchased ${response.bundle.name}. ${response.bundle.amount} ${response.bundle.unit} added to your account.`;
          } else if (response.bundle_name && response.amount_applied) {
            // Crypto response
            successMsg = `Successfully purchased ${response.bundle_name}. ${response.amount_applied} ${response.unit} added to your account.`;
          } else {
            successMsg = 'Purchase successful!';
          }
          setSuccessMessage(successMsg);

          // Show success dialog instead of just toast
          setShowSuccessDialog(true);

          // Clear form fields for 1Voucher
          if (selectedBundleObj.payment_method === '1foryou') {
            setVoucherPin('');
            setPhoneNumber('');
          }

          // Refresh purchase history
          const historyData = await getBundlePurchaseHistory(authCtx.token, user.radius_desk_instance);
          setPurchaseHistory(historyData);
        } catch (error: any) {
          console.error('Purchase error:', error);

          const status = error?.response?.status;
          const errorData = error?.response?.data;
          const errorMessage = errorData?.error || '';

          // Handle 1Voucher-specific errors
          if (
            errorMessage.toLowerCase().includes('voucher') ||
            errorMessage.toLowerCase().includes('1foryou')
          ) {
            if (errorMessage.toLowerCase().includes('not found') || errorMessage.includes('2402')) {
              setErrorMessage('Invalid voucher PIN. Please check the PIN for typos and try again.');
            } else if (
              errorMessage.toLowerCase().includes('insufficient') ||
              errorMessage.includes('2403')
            ) {
              setErrorMessage(
                "This voucher doesn't have enough balance for this purchase. Please select a smaller bundle or use a different voucher."
              );
            } else {
              setErrorMessage(errorMessage || 'Voucher redemption failed. Please try again.');
            }
          } else if (status === 400) {
            // Check for field-specific validation errors
            if (errorData?.oneforyou_pin) {
              setVoucherPinError(
                Array.isArray(errorData.oneforyou_pin)
                  ? errorData.oneforyou_pin[0]
                  : errorData.oneforyou_pin
              );
            }
            if (errorData?.phone_number) {
              setPhoneNumberError(
                Array.isArray(errorData.phone_number)
                  ? errorData.phone_number[0]
                  : errorData.phone_number
              );
            }
            // Check for missing RadiusDesk account
            if (errorMessage.toLowerCase().includes('permanent account')) {
              setErrorMessage(
                'You do not have a permanent account for this RadiusDesk instance. Please create an account first.'
              );
            } else {
              setErrorMessage(errorMessage || 'Invalid purchase request. Please try again.');
            }
          } else if (status === 404) {
            setErrorMessage('Wallet not found. Please create a wallet first.');
          } else if (status === 500) {
            // Payment successful but top-up failed - critical error
            setErrorMessage(
              errorMessage ||
                'Payment was successful but top-up failed. Please contact support with your transaction reference.'
            );
          } else if (status === 501) {
            setErrorMessage('This payment method is not yet implemented. Please use crypto payment.');
          } else {
            setErrorMessage('Failed to purchase bundle. Please try again.');
          }
          setShowErrorDialog(true);
        } finally {
          setProcessing(false);
        }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const maskVoucherPin = (pin: string) => {
    // Remove hyphens for masking
    const cleaned = pin.replace(/-/g, '');
    if (cleaned.length >= 4) {
      const last4 = cleaned.substring(cleaned.length - 4);
      return `****-****-****-${last4}`;
    }
    return pin;
  };

  //South Africa
  const ZAR_METHODS = ['1foryou', 'yoco'] as const;
  //Kenya
  const KSH_METHODS = ['m-pesa'] as const;

  const formatCurrency = (price: number, paymentMethod: 'crypto' | '1foryou' | 'yoco' | 'm-pesa' | 'other') => {
    if (ZAR_METHODS.includes(paymentMethod as any)) {
      return `R${price.toFixed(2)}`;
    }
    if (KSH_METHODS.includes(paymentMethod as any)) {
      return `Ksh${price.toFixed(2)}`;
    }
    return `${price} KRONE`;
  };


  if (loading) {
    return (
      <SafeAreaView className="flex-1">
        <Stack.Screen options={screenOpts} />
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingTop: insets.top,
            paddingBottom: insets.bottom + 20,
          }}>
          <View className="flex-1 gap-8 p-4">
            <Skeleton className="h-32 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-32 w-full rounded-lg" />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView className="flex-1">
        <Stack.Screen options={screenOpts} />
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingTop: insets.top,
            paddingBottom: insets.bottom + 20,
          }}>
          <View className="flex-1 items-center justify-center gap-4 p-4">
            <Icon as={AlertCircle} className="size-12 text-muted-foreground" />
            <Text className="text-lg font-semibold text-foreground">Account Not Found</Text>
            <Text className="text-center text-muted-foreground">
              The account you're looking for doesn't exist or has been removed.
            </Text>
            <Button variant="outline" onPress={() => router.back()}>
              <Text>Go Back</Text>
            </Button>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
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
        <View className="flex-1 gap-6 p-4">
          {/* Account Info Card */}
          <Animated.View entering={nativeEntering(staggeredFadeIn(0))}>
            <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
              <CardHeader>
                <View className="flex-row items-center gap-3">
                  <View className="rounded-full bg-primary/10 p-2">
                    <Icon as={Wifi} className="size-6 text-primary" />
                  </View>
                  <View className="flex-1">
                    <CardTitle className="text-lg text-primary">
                      {user.radius_desk_instance_name}
                    </CardTitle>
                    <CardDescription>Permanent Account</CardDescription>
                  </View>
                </View>
              </CardHeader>
              <CardContent>
                <View className="gap-3">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-sm font-medium text-muted-foreground">Username:</Text>
                    <Text className="text-sm text-foreground">{user.username}</Text>
                  </View>

                  <View className="flex-row items-center justify-between">
                    <Text className="text-sm font-medium text-muted-foreground">Created:</Text>
                    <Text className="text-sm text-foreground">{formatDate(user.created_at)}</Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          </Animated.View>

          {/* Balance Card */}
          <Animated.View entering={nativeEntering(staggeredFadeIn(1))}>
            <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
              <CardHeader>
                <CardTitle>Balance</CardTitle>
                <CardDescription>Current account balance and usage</CardDescription>
              </CardHeader>
              <CardContent>
                {balanceLoading ? (
                  <View className="items-center justify-center py-8">
                    <View className="flex-row items-center gap-2">
                      <View className="pointer-events-none animate-spin">
                        <Icon as={Loader2} className="size-4 text-muted-foreground" />
                      </View>
                      <Text className="text-muted-foreground">Loading balance...</Text>
                    </View>
                  </View>
                ) : balanceError ? (
                  <View className="items-center justify-center py-8">
                    <View className="flex-row items-center gap-2">
                      <Icon as={AlertCircle} className="size-4 text-destructive" />
                      <Text className="text-sm text-destructive">{balanceError}</Text>
                    </View>
                  </View>
                ) : balance !== null ? (
                  <View className="gap-3">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-sm font-medium text-muted-foreground">
                        Data Balance:
                      </Text>
                      <Text className="text-lg font-bold text-foreground">
                        {balance.toFixed(1)} GB
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View className="items-center justify-center py-8">
                    <Text className="text-center text-muted-foreground">
                      No data balance yet. Purchase a bundle below to get started.
                    </Text>
                  </View>
                )}
              </CardContent>
            </Card>
          </Animated.View>

          {/* Bundle Purchase Card */}
          <Animated.View entering={nativeEntering(staggeredFadeIn(2))}>
            <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
              <CardHeader>
                <CardTitle>Purchase Bundle</CardTitle>
                <CardDescription>
                  Select a bundle to add data or time to your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <View className="gap-4">
                  {bundles.length === 0 ? (
                    <View className="items-center justify-center py-8">
                      <Text className="text-center text-muted-foreground">
                        No bundles available for this network
                      </Text>
                    </View>
                  ) : (
                    <>
                        {/* Payment Method Selector */}
                        {getAvailablePaymentMethods().length > 0 && (
                          <View className="gap-2">
                            <Text className="text-sm font-semibold text-foreground">
                              Payment Method:
                            </Text>
                            <View className="flex-col gap-2">
                              {(() => {
                                const methods = getAvailablePaymentMethods();
                                const rows = [];
                                
                                // Create rows of 2 buttons each
                                for (let i = 0; i < methods.length; i += 2) {
                                  const rowMethods = methods.slice(i, i + 2);
                                  rows.push(rowMethods);
                                }
                                
                                return rows.map((rowMethods, rowIndex) => (
                                  <View key={`row-${rowIndex}`} className="flex-row gap-2">
                                    {rowMethods.map((method) => {
                                      let buttonText = '';
                                      let methodKey = '';
                                      
                                      if (method === 'crypto') {
                                        buttonText = 'Crypto (KRONE)';
                                        methodKey = 'crypto';
                                      } else if (method === '1foryou') {
                                        buttonText = '1Voucher (RAND)';
                                        methodKey = '1foryou';
                                      } else if (method === 'yoco') {
                                        buttonText = 'Yoco (RAND)';
                                        methodKey = 'yoco';
                                      } else if (method === 'm-pesa') {
                                        buttonText = 'M-Pesa (KES)';
                                        methodKey = 'm-pesa';
                                      }
                                                                            
                                      return (
                                        <Button
                                          key={methodKey}
                                          variant={selectedPaymentMethod === methodKey ? 'default' : 'outline'}
                                          onPress={() => onPaymentMethodChange(methodKey)}
                                          className={rowMethods.length === 1 ? 'flex-1' : 'flex-1'}>
                                          <Text>{buttonText}</Text>
                                        </Button>
                                      );
                                    })}
                                  </View>
                                ));
                              })()}
                            </View>
                          </View>
                        )}

                      {/* Data / Time Tabs */}
                      {selectedPaymentMethod && (
                        <View className="gap-2">
                          <Text className="text-sm font-semibold text-foreground">
                            Bundle Type:
                          </Text>
                          <View className="flex-row gap-2">
                            <Button
                              variant={activeTab === 'data' ? 'default' : 'outline'}
                              onPress={() => onTabChange('data')}
                              disabled={getTabCounts().data === 0}
                              className="flex-1">
                              <Text>Data ({getTabCounts().data})</Text>
                            </Button>
                            <Button
                              variant={activeTab === 'time' ? 'default' : 'outline'}
                              onPress={() => onTabChange('time')}
                              disabled={getTabCounts().time === 0}
                              className="flex-1">
                              <Text>Time ({getTabCounts().time})</Text>
                            </Button>
                          </View>
                        </View>
                      )}

                      {/* Bundle Dropdown (filtered) */}
                      {selectedPaymentMethod && (
                        <View className="gap-2">
                          <Text className="text-sm font-semibold text-foreground">
                            Select Bundle:
                          </Text>
                          {getFilteredBundles().length === 0 ? (
                            <View className="items-center justify-center rounded-lg bg-muted py-4">
                              <Text className="text-sm text-muted-foreground">
                                No {activeTab} bundles available for this payment method
                              </Text>
                            </View>
                          ) : (
                          
                            <Select value={selectedBundle} onValueChange={setSelectedBundle}>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select a bundle" />
                              </SelectTrigger>
                              <SelectContent insets={contentInsets} className="w-full">
                                <ScrollView style={{ maxHeight: 'auto' }}>
                                  <SelectGroup>
                                    <SelectLabel>Available Bundles</SelectLabel>
                                    {getFilteredBundles().map((bundle) => (
                                      <SelectItem
                                        key={bundle.id}
                                        label={`${bundle.name} - ${formatCurrency(bundle.price, bundle.payment_method)}`}
                                        value={bundle.id.toString()}>
                                        {bundle.name} -{' '}
                                        {formatCurrency(bundle.price, bundle.payment_method)}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                </ScrollView>
                              </SelectContent>
                            </Select>

                          )}
                        </View>
                      )}

                      {/* Bundle Details */}
                      {selectedBundle &&
                        (() => {
                          const bundle = bundles.find(
                            (b) => b.id.toString() === selectedBundle.value
                          );
                          if (!bundle) return null;
                          return (
                            <View className="rounded-lg bg-muted p-4">
                              <Text className="mb-2 text-sm font-semibold text-foreground">
                                Bundle Details:
                              </Text>
                              <View className="gap-1">
                                {bundle.is_data_bundle ? (
                                  <Text className="text-sm text-foreground">
                                    Data: {bundle.data_gb} GB
                                  </Text>
                                ) : (
                                  <Text className="text-sm text-foreground">
                                    Time: {bundle.time_minutes} minutes
                                  </Text>
                                )}
                                <Text className="text-sm text-foreground">
                                  Price: {formatCurrency(bundle.price, bundle.payment_method)}
                                </Text>
                              </View>
                            </View>
                          );
                        })()}

                      {/* 1Voucher Payment Fields */}
                      {selectedPaymentMethod === '1foryou' && (
                        <>
                          <View className="gap-2">
                            <Label htmlFor="voucher-pin">1Voucher PIN:</Label>
                            <Input
                              id="voucher-pin"
                              placeholder="e.g., 1140151202317137"
                              value={voucherPin}
                              onChangeText={(value) => {
                                const cleanedValue = value.replace(/\D/g, '');
                                setVoucherPin(cleanedValue);
                                setVoucherPinError('');
                              }}
                              className={voucherPinError ? 'border-red-500' : ''}
                            />
                            {voucherPinError && (
                              <Text className="text-sm text-red-500">{voucherPinError}</Text>
                            )}
                            <Text className="text-xs text-muted-foreground">
                              Enter the PIN from your 1Voucher
                            </Text>
                          </View>

                          <View className="gap-2">
                            <Label htmlFor="phone-number">Phone Number:</Label>
                            <Input
                              id="phone-number"
                              placeholder="0821234567"
                              value={phoneNumber}
                              onChangeText={(value) => {
                                const cleanedValue = value.replace(/\D/g, '');
                                setPhoneNumber(cleanedValue);
                                setPhoneNumberError('');
                              }}
                              keyboardType="phone-pad"
                              className={phoneNumberError ? 'border-red-500' : ''}
                            />
                            {phoneNumberError && (
                              <Text className="text-sm text-red-500">{phoneNumberError}</Text>
                            )}
                            <Text className="text-xs text-muted-foreground">
                              Used to receive change voucher if voucher value exceeds purchase
                              amount
                            </Text>
                          </View>
                        </>
                      )}

                      {/* Crypto Payment Info */}
                      {selectedPaymentMethod === 'crypto' && (
                        <View className="rounded-lg bg-muted p-3">
                          <Text className="text-sm text-muted-foreground">
                            Payment will be processed from your crypto wallet
                          </Text>
                        </View>
                      )}
                      
                      {/* Yoco Payment Info */}
                      {selectedPaymentMethod === 'yoco' && (
                        <View className="rounded-lg bg-muted p-3">
                          <Text className="text-sm text-muted-foreground">
                            You will be redirected to Yoco to process the payment
                          </Text>
                        </View>
                      )}
                      
                      {/* M-Pesa Payment Fields */}
                      {selectedPaymentMethod === 'm-pesa' && (
                        <>
                          <View className="gap-2">
                            <Label htmlFor="phone-number">M-Pesa Number:</Label>
                            <Input
                              id="phone-number"
                              placeholder="254708374149"
                              value={safariNumber}
                              onChangeText={(value) => {
                                const cleanedValue = value.replace(/\D/g, '');
                                setSafariNumber(cleanedValue);
                                setSafariNumberError('');
                              }}
                              keyboardType="phone-pad"
                              className={safariNumberError ? 'border-red-500' : ''}
                            />
                            {safariNumberError && (
                              <Text className="text-sm text-red-500">{safariNumberError}</Text>
                            )}
                            { safariNumber.trim() !== '' && normalizeKenyanPhone(safariNumber) === null && (
                                <Text style={{ color: 'red', fontSize: 12 }}>
                                  Enter a valid Kenyan number (e.g. 254708374149)
                                </Text>
                              )
                            }
                            <Text className="text-xs text-muted-foreground">
                              Specify Safaricom / M-Pesa number to charge.
                            </Text>
                          </View>
                        </>
                      )}


                      <Button
                        className="w-full"
                        onPress={() => {
                          if (selectedPaymentMethod === '1foryou') {
                            if (!voucherPin.trim()) {
                              setVoucherPinError('Voucher PIN is required');
                              return;
                            }
                            if (!phoneNumber.trim()) {
                              setPhoneNumberError('Phone number is required');
                              return;
                            }
                          }
                          setShowConfirmDialog(true);
                        }}
                        disabled={processing || !selectedBundle}
                        variant="default">
                        {processing ? (
                          <View className="flex-row items-center gap-2">
                            <View className="pointer-events-none animate-spin">
                              <Icon as={Loader2} className="size-4" />
                            </View>
                            <Text>Processing...</Text>
                          </View>
                        ) : (
                          <Text>Purchase Bundle</Text>
                        )}
                      </Button>
                    </>
                  )}
                </View>
              </CardContent>
            </Card>
          </Animated.View>

          {/* Purchase History Card */}
          <Animated.View entering={nativeEntering(staggeredFadeIn(3))}>
            <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
              <CardHeader>
                <CardTitle>Purchase History</CardTitle>
                <CardDescription>Your bundle purchases for this network</CardDescription>
              </CardHeader>
              <CardContent>
                {purchaseHistory.length === 0 ? (
                  <View className="items-center justify-center py-8">
                    <Text className="text-center text-muted-foreground">
                      No purchase history yet
                    </Text>
                  </View>
                ) : (
                  <View className="gap-3">
                    {purchaseHistory.map((purchase) => (
                      <View
                        key={purchase.id}
                        className="rounded-lg border border-border bg-muted/30 p-4">
                        <View className="mb-2 flex-row items-center justify-between">
                          <Text className="font-semibold text-foreground">
                            {purchase.bundle_name}
                          </Text>
                          <Text
                            className={`text-sm font-medium ${
                              purchase.status === 'success'
                                ? 'text-green-600'
                                : purchase.status === 'failed'
                                  ? 'text-red-600'
                                  : 'text-yellow-600'
                            }`}>
                            {purchase.status}
                          </Text>
                        </View>
                        <View className="gap-1">
                          <View className="flex-row justify-between">
                            <Text className="text-sm text-muted-foreground">Amount Paid:</Text>
                            <Text className="text-sm text-foreground">
                                {formatCurrency(purchase.amount_paid, purchase.payment_method)}
                            </Text>
                          </View>
                          <View className="flex-row justify-between">
                            <Text className="text-sm text-muted-foreground">Purchase Date:</Text>
                            <Text className="text-sm text-foreground">
                              {formatDate(purchase.purchase_date)}
                            </Text>
                          </View>
                          <View className="flex-row justify-between">
                            <Text className="text-sm text-muted-foreground">Payment Method:</Text>
                            <Text className="text-sm capitalize text-foreground">
                              {purchase.payment_method === '1foryou'
                                ? '1Voucher Voucher (RAND)'
                                : purchase.payment_method === 'crypto'
                                  ? 'Cryptocurrency (KRONE)'
                                  : purchase.payment_method}
                            </Text>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </CardContent>
            </Card>
          </Animated.View>
        </View>
      </ScrollView>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Purchase</AlertDialogTitle>
            <AlertDialogDescription>
              {(() => {
                const selectedBundleObj = selectedBundle
                  ? bundles.find((b) => b.id.toString() === selectedBundle.value)
                  : null;
                if (!selectedBundleObj) return <Text>Please select a bundle.</Text>;

                return (
                  <View className="gap-3">
                    <View className="gap-1">
                      <Text className="font-semibold">Bundle Details:</Text>
                      <Text>{selectedBundleObj.name}</Text>
                      <Text className="text-sm text-muted-foreground">
                        {selectedBundleObj.is_data_bundle
                          ? `${selectedBundleObj.data_gb} GB data`
                          : `${selectedBundleObj.time_minutes} minutes`}{' '}
                        -{' '}
                        {formatCurrency(selectedBundleObj.price, selectedBundleObj.payment_method)}
                      </Text>
                    </View>

                    <View className="gap-1">
                      <Text className="font-semibold">Payment Method:</Text>
                      <Text>
                          {(() => {
                            switch(selectedPaymentMethod) {
                              case '1foryou':
                                return '1Voucher Voucher (RAND)';
                              case 'yoco':
                                return 'Yoco Payment (RAND)';
                              case 'crypto':
                                return 'Cryptocurrency (KRONE)';
                              case 'm-pesa':
                                return 'M-Pesa (KSH)';
                              case 'other':
                              default:
                                return 'Other Payment (KRONE)';
                            }
                          })()}
                      </Text>
                    </View>

                    {selectedPaymentMethod === '1foryou' && (
                      <View className="gap-1">
                        <Text className="font-semibold">Voucher PIN:</Text>
                        <Text className="font-mono">{maskVoucherPin(voucherPin)}</Text>
                        <Text className="font-semibold">Phone Number:</Text>
                        <Text>{phoneNumber}</Text>
                      </View>
                    )}

                    {selectedPaymentMethod === 'crypto' && (
                      <Text className="text-sm text-muted-foreground">
                        Payment will be processed from your crypto wallet.
                      </Text>
                    )}
                    
                    {selectedPaymentMethod === 'yoco' && (
                      <Text className="text-sm text-muted-foreground">
                        You will be redirected to Yoco to process the payment.
                      </Text>
                    )}
                    
                    {selectedPaymentMethod === 'm-pesa' && (
                      <Text className="text-sm text-muted-foreground">
                       To approve an M-Pesa payment, open your M-Pesa app or look for the payment prompt on your phone screen.
                      </Text>
                    )}
                                                         
                  </View>
                );
              })()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="outline" onPress={() => setShowConfirmDialog(false)}>
              <Text>Cancel</Text>
            </Button>
            <Button variant="default" onPress={handlePurchaseBundle}>
              <Text>Confirm</Text>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Success Dialog */}
      <AlertDialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              <View className="flex-row items-center gap-2">
                <Icon as={CheckCircle} className="size-5 text-green-600" />
                <Text>Purchase Successful!</Text>
              </View>
            </AlertDialogTitle>
            <AlertDialogDescription>
              <View className="gap-4">
                <Text>{successMessage}</Text>

                {/* Change Voucher Display - Prominently */}
                {changeVoucher && (
                  <View className="gap-3 rounded-lg border-2 border-yellow-300 bg-yellow-50 p-4 dark:border-yellow-700 dark:bg-yellow-900/20">
                    <View className="flex-row items-center gap-2">
                      <Icon as={Gift} className="size-5 text-yellow-600 dark:text-yellow-400" />
                      <Text className="font-bold text-yellow-800 dark:text-yellow-200">
                        Change Voucher Received
                      </Text>
                    </View>

                    <View className="gap-2">
                      <View className="gap-1">
                        <Text className="text-sm font-semibold text-yellow-800 dark:text-yellow-200">
                          Voucher PIN:
                        </Text>
                        <View className="flex-row items-center gap-2">
                          <Text className="flex-1 rounded border border-yellow-300 bg-white p-2 font-mono text-yellow-900 dark:border-yellow-600 dark:bg-gray-800 dark:text-yellow-100">
                            {changeVoucher.pin}
                          </Text>
                          <Button
                            variant="outline"
                            size="icon"
                            onPress={async () => {
                              try {
                                await Clipboard.setStringAsync(changeVoucher.pin);
                                Toast.show({
                                  type: 'success',
                                  text1: 'Copied!',
                                  text2: 'Voucher PIN copied to clipboard',
                                });
                              } catch (error) {
                                console.error('Error copying PIN:', error);
                                Toast.show({
                                  type: 'error',
                                  text1: 'Error',
                                  text2: 'Failed to copy PIN',
                                });
                              }
                            }}>
                            <Icon as={Copy} className="size-4" />
                          </Button>
                        </View>
                      </View>

                      <View className="gap-1">
                        <Text className="text-sm font-semibold text-yellow-800 dark:text-yellow-200">
                          Amount:
                        </Text>
                        <Text className="text-yellow-900 dark:text-yellow-100">
                          R{changeVoucher.amount.toFixed(2)}
                        </Text>
                      </View>

                      {changeVoucher.expiry_date && (
                        <View className="gap-1">
                          <Text className="text-sm font-semibold text-yellow-800 dark:text-yellow-200">
                            Expires:
                          </Text>
                          <Text className="text-yellow-900 dark:text-yellow-100">
                            {new Date(changeVoucher.expiry_date).toLocaleDateString()}
                          </Text>
                        </View>
                      )}

                      <View className="mt-2 rounded bg-yellow-100 p-2 dark:bg-yellow-900/40">
                        <Text className="text-center text-xs font-bold text-yellow-900 dark:text-yellow-100">
                          ⚠️ Please save this voucher PIN for future use!
                        </Text>
                        {changeVoucher.message && (
                          <Text className="mt-1 text-center text-xs text-yellow-800 dark:text-yellow-200">
                            {changeVoucher.message}
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              variant="outline"
              onPress={() => {
                setShowSuccessDialog(false);
                setChangeVoucher(null);
                setSuccessMessage('');
              }}>
              <Text>Close</Text>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Error Dialog */}
      <AlertDialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Error</AlertDialogTitle>
            <AlertDialogDescription>{errorMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="outline" onPress={() => setShowErrorDialog(false)}>
              <Text>Close</Text>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SafeAreaView>
  );
}
