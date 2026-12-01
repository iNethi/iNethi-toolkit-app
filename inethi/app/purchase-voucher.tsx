import React, { useEffect, useState, useContext } from 'react';
import { View, Platform, SafeAreaView } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Stack, useRouter } from 'expo-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WalletContext } from '@/lib/walletContext';
import { Skeleton } from '@/components/ui/skeleton';
import Toast from 'react-native-toast-message';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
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
import { Wifi, Loader2, CheckCircle, LogOut, Copy, Gift, AlertCircle } from 'lucide-react-native';
import { AuthContext } from '@/lib/context';
import { getCryptoInstances, purchaseVoucher } from '@/lib/internetCoupons';
import { CryptoInstancesResponse, RadiusDeskProfile, ChangeVoucher } from '@/lib/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'nativewind';
import { ThemeToggle } from '@/components/theme-toggle';
import { getScreenOptions } from '@/lib/theme';
import Animated from 'react-native-reanimated';
import { screenFadeInUp, nativeEntering } from '@/lib/animations';

import { ScrollView } from 'react-native-gesture-handler';

export default function PurchaseVoucherPage() {
  const { token } = useContext(AuthContext);
  const { colorScheme } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [instances, setInstances] = useState<CryptoInstancesResponse[]>([]);
  const [selectedInstance, setSelectedInstance] = useState<Option | undefined>();
  const [selectedProfile, setSelectedProfile] = useState<Option | undefined>();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'crypto' | '1foryou' | null>(
    null
  );
  const [activeTab, setActiveTab] = useState<'data' | 'time'>('data');
  const [cost, setCost] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  // 1Voucher payment fields
  const [voucherPin, setVoucherPin] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [voucherPinError, setVoucherPinError] = useState('');
  const [phoneNumberError, setPhoneNumberError] = useState('');
  // Success state
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [changeVoucher, setChangeVoucher] = useState<ChangeVoucher | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const authCtx = useContext(AuthContext);
  const walletCtx = useContext(WalletContext);
  const router = useRouter();

  const handleLogout = () => {
    authCtx.logout();
    walletCtx.logout();
    router.replace('/login');
  };

  const screenOpts = {
    ...getScreenOptions(colorScheme ?? 'light', 'Purchase Voucher'),
    headerRight: () => (
      <View className="flex-row items-center gap-2">
        <ThemeToggle />
        <Button variant="ghost" size="icon" onPress={handleLogout} className="rounded-full">
          <Icon as={LogOut} className="size-5" />
        </Button>
      </View>
    ),
  };

  const contentInsets = {
    top: insets.top,
    bottom: Platform.select({ ios: insets.bottom, android: insets.bottom + 24 }),
    left: 12,
    right: 12,
  };

  const formatCurrency = (
    price: number,
    paymentMethod: 'crypto' | '1foryou' | 'other' = 'crypto'
  ) => {
    if (paymentMethod === '1foryou') {
      return `R${price.toFixed(2)}`;
    }
    return `${price} KRONE`;
  };

  // Fetch instances that accept crypto and their profiles
  const fetchCryptoInstances = async () => {
    if (!token) return;

    setLoading(true);
    try {
      const response = await getCryptoInstances(token);
      setInstances(response);
      console.info('response', response);

      if (response.length > 0) {
        // Hardcode to Black Equations RADIUSdesk Instance
        const defaultInstance =
          response.find((inst) => inst.name.includes('Black Equations')) || response[0];
        setSelectedInstance({ value: defaultInstance.id.toString(), label: defaultInstance.name });

        if (defaultInstance.profiles && defaultInstance.profiles.length > 0) {
          console.info('defaultInstance', defaultInstance);
          // Derive available payment methods and auto-select if only one
          const methods = [
            ...new Set(defaultInstance.profiles.map((p) => p.payment_method)),
          ].filter((m): m is 'crypto' | '1foryou' => m === 'crypto' || m === '1foryou');

          if (methods.length === 1) {
            const method = methods[0];
            setSelectedPaymentMethod(method);
            setActiveTab('data');
            // Auto-select first matching profile for default tab
            const filtered = defaultInstance.profiles.filter(
              (p) => p.payment_method === method && p.data_limit_enabled === true
            );
            const fallback =
              filtered.length > 0
                ? filtered
                : defaultInstance.profiles.filter(
                    (p) => p.payment_method === method && !p.data_limit_enabled
                  );
            if (fallback.length > 0) {
              if (filtered.length === 0) setActiveTab('time');
              const defaultProfile = (filtered.length > 0 ? filtered : fallback)[0];
              setSelectedProfile({
                value: defaultProfile.id.toString(),
                label: `${defaultProfile.name} - ${formatCurrency(defaultProfile.cost, defaultProfile.payment_method || 'crypto')}`,
              });
              setCost(defaultProfile.cost);
            }
          } else {
            // Multiple methods available - user must choose
            setSelectedPaymentMethod(null);
            setSelectedProfile(undefined);
            setCost(null);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching instances:', error);
      setErrorMessage('Failed to load instances and profiles. Please try again.');
      setShowErrorDialog(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCryptoInstances();
  }, [token]);

  // When user changes the selected instance, update the profile options
  const onInstanceChange = (option: Option | undefined) => {
    if (!option) return;

    setSelectedInstance(option);
    setSelectedProfile(undefined);
    setCost(null);
    setVoucherPin('');
    setPhoneNumber('');
    setVoucherPinError('');
    setPhoneNumberError('');

    const instance = instances.find((inst) => inst.id.toString() === option.value);

    if (instance && instance.profiles && instance.profiles.length > 0) {
      const methods = [...new Set(instance.profiles.map((p) => p.payment_method))].filter(
        (m): m is 'crypto' | '1foryou' => m === 'crypto' || m === '1foryou'
      );

      if (methods.length === 1) {
        const method = methods[0];
        setSelectedPaymentMethod(method);
        setActiveTab('data');
        autoSelectFirstProfile(instance.profiles, method, 'data');
      } else {
        setSelectedPaymentMethod(null);
        setActiveTab('data');
      }
    } else {
      setSelectedPaymentMethod(null);
      setActiveTab('data');
    }
  };

  const autoSelectFirstProfile = (
    profiles: RadiusDeskProfile[],
    method: 'crypto' | '1foryou',
    tab: 'data' | 'time'
  ) => {
    const filtered = profiles.filter((p) => {
      if (p.payment_method !== method) return false;
      if (tab === 'data') return p.data_limit_enabled === true;
      return !p.data_limit_enabled;
    });
    if (filtered.length > 0) {
      const first = filtered[0];
      setSelectedProfile({
        value: first.id.toString(),
        label: `${first.name} - ${formatCurrency(first.cost, first.payment_method || 'crypto')}`,
      });
      setCost(first.cost);
    } else {
      setSelectedProfile(undefined);
      setCost(null);
    }
  };

  const onPaymentMethodChange = (method: 'crypto' | '1foryou') => {
    setSelectedPaymentMethod(method);
    setActiveTab('data');
    setSelectedProfile(undefined);
    setCost(null);
    setVoucherPin('');
    setPhoneNumber('');
    setVoucherPinError('');
    setPhoneNumberError('');
    const profiles = getSelectedInstanceProfiles();
    autoSelectFirstProfile(profiles, method, 'data');
  };

  const onTabChange = (tab: 'data' | 'time') => {
    setActiveTab(tab);
    setSelectedProfile(undefined);
    setCost(null);
    if (selectedPaymentMethod) {
      const profiles = getSelectedInstanceProfiles();
      autoSelectFirstProfile(profiles, selectedPaymentMethod, tab);
    }
  };

  // When user selects a profile, update the cost display
  const onProfileChange = (option: Option | undefined) => {
    if (!option) return;

    setSelectedProfile(option);
    const instance = instances.find((inst) => inst.id.toString() === selectedInstance?.value);

    if (instance) {
      const profile = instance.profiles.find((p) => p.id.toString() === option.value);
      if (profile) {
        setCost(profile.cost);
      }
    }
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

  // Handle purchase voucher transaction
  const handlePurchaseVoucher = async () => {
    if (!selectedInstance || !selectedProfile) {
      setErrorMessage('Please select both an instance and a profile.');
      setShowErrorDialog(true);
      return;
    }

    setShowConfirmDialog(false);
    setProcessing(true);
    try {
      const instance = instances.find((inst) => inst.id.toString() === selectedInstance.value);
      const profile = instance?.profiles.find((p) => p.id.toString() === selectedProfile.value);

      if (!profile) {
        setErrorMessage('Selected profile not found.');
        setShowErrorDialog(true);
        setProcessing(false);
        return;
      }

      // Build request - pass 1Voucher fields if needed
      const oneforyouPin = profile.payment_method === '1foryou' ? voucherPin.trim() : undefined;
      const phoneNum = profile.payment_method === '1foryou' ? phoneNumber.trim() : undefined;
      console.log('[handlePurchaseVoucher] oneforyouPin', oneforyouPin);
      console.log('[handlePurchaseVoucher] phoneNum', phoneNum);
      const response = await purchaseVoucher(
        token!,
        parseInt(selectedInstance.value),
        parseInt(selectedProfile.value),
        oneforyouPin,
        phoneNum
      );

      // Handle change voucher if present (for future 1Voucher support)
      if (response.change_voucher) {
        setChangeVoucher(response.change_voucher);
      }

      // Set success message
      const voucherCode = response.voucher || response.voucher_code || 'your voucher';
      setSuccessMessage(`Successfully purchased voucher: ${voucherCode}`);

      // Show success dialog
      setShowSuccessDialog(true);

      // Clear form fields for 1Voucher
      if (profile.payment_method === '1foryou') {
        setVoucherPin('');
        setPhoneNumber('');
      }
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
            "This voucher doesn't have enough balance for this purchase. Please select a smaller profile or use a different voucher."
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
        if (errorData?.error && errorData.error.includes('ERR_OVERSPEND')) {
          setErrorMessage(
            'Your balance is insufficient to purchase this voucher. Please top up your wallet.'
          );
        } else {
          setErrorMessage(errorMessage || 'Invalid purchase request. Please try again.');
        }
      } else {
        setErrorMessage(errorMessage || 'Voucher purchase failed. Please try again.');
      }
      setShowErrorDialog(true);
    } finally {
      setProcessing(false);
    }
  };

  const getSelectedInstanceProfiles = (): RadiusDeskProfile[] => {
    const instance = instances.find((inst) => inst.id.toString() === selectedInstance?.value);
    return instance?.profiles || [];
  };

  const getFilteredProfiles = (): RadiusDeskProfile[] => {
    if (!selectedPaymentMethod) return [];
    return getSelectedInstanceProfiles().filter((p) => {
      if (p.payment_method !== selectedPaymentMethod) return false;
      if (activeTab === 'data') return p.data_limit_enabled === true;
      return !p.data_limit_enabled;
    });
  };

  const getTabCounts = () => {
    if (!selectedPaymentMethod) return { data: 0, time: 0 };
    const profiles = getSelectedInstanceProfiles();
    const data = profiles.filter(
      (p) => p.payment_method === selectedPaymentMethod && p.data_limit_enabled === true
    ).length;
    const time = profiles.filter(
      (p) => p.payment_method === selectedPaymentMethod && !p.data_limit_enabled
    ).length;
    return { data, time };
  };

  const getAvailablePaymentMethods = (): ('crypto' | '1foryou')[] => {
    const profiles = getSelectedInstanceProfiles();
    return [...new Set(profiles.map((p) => p.payment_method))].filter(
      (m): m is 'crypto' | '1foryou' => m === 'crypto' || m === '1foryou'
    );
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
            <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
              <CardHeader>
                <View className="flex-row items-center gap-3">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <View className="flex-1">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="mt-2 h-4 w-48" />
                  </View>
                </View>
              </CardHeader>
              <CardContent>
                <View className="gap-4">
                  <View className="gap-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-12 w-full" />
                  </View>
                  <View className="gap-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-12 w-full" />
                  </View>
                  <Skeleton className="h-6 w-24" />
                </View>
              </CardContent>
            </Card>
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
        <Animated.View className="flex-1 gap-8 p-4" entering={nativeEntering(screenFadeInUp)}>
          <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
            <CardHeader>
              <View className="flex-row items-center gap-3">
                <View className="rounded-full bg-primary/10 p-2">
                  <Icon as={Wifi} className="size-6 text-primary" />
                </View>
                <View>
                  <CardTitle className="text-lg text-primary">Purchase Voucher</CardTitle>
                  <CardDescription>Select your internet voucher options</CardDescription>
                </View>
              </View>
            </CardHeader>
            <CardContent>
              <View className="gap-4">
                {/* Payment Method Selector */}
                {selectedInstance && getAvailablePaymentMethods().length > 0 && (
                  <View className="gap-2">
                    <Text className="text-sm font-semibold text-foreground">Payment Method:</Text>
                    <View className="flex-row gap-2">
                      {getAvailablePaymentMethods().includes('crypto') && (
                        <Button
                          variant={selectedPaymentMethod === 'crypto' ? 'default' : 'outline'}
                          onPress={() => onPaymentMethodChange('crypto')}
                          className="flex-1">
                          <Text>Crypto (KRONE)</Text>
                        </Button>
                      )}
                      {getAvailablePaymentMethods().includes('1foryou') && (
                        <Button
                          variant={selectedPaymentMethod === '1foryou' ? 'default' : 'outline'}
                          onPress={() => onPaymentMethodChange('1foryou')}
                          className="flex-1">
                          <Text>1Voucher (RAND)</Text>
                        </Button>
                      )}
                    </View>
                  </View>
                )}

                {/* Data / Time Tabs */}
                {selectedPaymentMethod && (
                  <View className="gap-2">
                    <Text className="text-sm font-semibold text-foreground">Voucher Type:</Text>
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

                {/* Profile Dropdown (filtered) */}
                {selectedPaymentMethod && (
                  <View className="gap-2">
                    <Text className="text-sm font-semibold text-foreground">
                      Select Voucher Profile:
                    </Text>
                    {getFilteredProfiles().length === 0 ? (
                      <View className="items-center justify-center rounded-lg bg-muted py-4">
                        <Text className="text-sm text-muted-foreground">
                          No {activeTab} vouchers available for this payment method
                        </Text>
                      </View>
                    ) : (
                      <Select value={selectedProfile} onValueChange={onProfileChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a profile" />
                        </SelectTrigger>
                        <SelectContent insets={contentInsets} className="w-full">
                          <ScrollView style={{ maxHeight: 'auto' }}>
                            <SelectGroup>
                              <SelectLabel>Profiles</SelectLabel>
                              {getFilteredProfiles().map((profile) => (
                                <SelectItem
                                  key={profile.id}
                                  label={`${profile.name} - ${formatCurrency(profile.cost, profile.payment_method || 'crypto')}`}
                                  value={profile.id.toString()}
                                />
                              ))}
                            </SelectGroup>
                          </ScrollView>
                        </SelectContent>
                      </Select>
                    )}
                  </View>
                )}

                {/* Profile Details */}
                {cost !== null &&
                  selectedProfile &&
                  (() => {
                    const profile = getFilteredProfiles().find(
                      (p) => p.id.toString() === selectedProfile?.value
                    );
                    if (!profile) return null;
                    return (
                      <View className="gap-3 rounded-lg bg-muted p-4">
                        <View className="flex-row items-center gap-2">
                          <Icon as={CheckCircle} className="size-5 text-green-600" />
                          <Text className="text-lg font-bold text-foreground">
                            Cost: {formatCurrency(cost, profile.payment_method || 'crypto')}
                          </Text>
                        </View>
                        <View className="gap-1">
                          {(profile.data_limit_gb ?? 0) > 0 && (
                            <Text className="text-sm text-muted-foreground">
                              Data Limit: {profile.data_limit_gb} GB
                            </Text>
                          )}
                          {(profile.speed_limit_mbs ?? 0) > 0 && (
                            <Text className="text-sm text-muted-foreground">
                              Speed Limit: {profile.speed_limit_mbs} Mbps
                            </Text>
                          )}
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
                        Used to receive change voucher if voucher value exceeds purchase amount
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
              </View>
            </CardContent>
            <CardContent className="pt-0">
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
                disabled={processing || !selectedInstance || !selectedProfile}
                variant="default">
                {processing ? (
                  <View className="flex-row items-center gap-2">
                    <View className="pointer-events-none animate-spin">
                      <Icon as={Loader2} className="size-4" />
                    </View>
                    <Text>Processing...</Text>
                  </View>
                ) : (
                  <Text>Purchase Voucher</Text>
                )}
              </Button>
            </CardContent>
          </Card>
        </Animated.View>
      </ScrollView>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Purchase</AlertDialogTitle>
            <AlertDialogDescription>
              {(() => {
                const profile = getSelectedInstanceProfiles().find(
                  (p) => p.id.toString() === selectedProfile?.value
                );
                if (!profile) return 'Please select a profile.';

                return (
                  <View className="gap-3">
                    <View className="gap-1">
                      <Text className="font-semibold">Profile Details:</Text>
                      <Text>{profile.name}</Text>
                      <Text className="text-sm text-muted-foreground">
                        {formatCurrency(profile.cost, profile.payment_method)}
                      </Text>
                      {(profile.data_limit_gb ?? 0) > 0 && (
                        <Text className="text-sm text-muted-foreground">
                          Data Limit: {profile.data_limit_gb} GB
                        </Text>
                      )}
                    </View>

                    <View className="gap-1">
                      <Text className="font-semibold">Payment Method:</Text>
                      <Text>
                        {selectedPaymentMethod === '1foryou'
                          ? '1Voucher Voucher (RAND)'
                          : 'Cryptocurrency (KRONE)'}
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
                  </View>
                );
              })()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction onPress={handlePurchaseVoucher}>
              <Text>Confirm</Text>
            </AlertDialogAction>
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
            <AlertDialogCancel
              onPress={() => {
                setShowSuccessDialog(false);
                setChangeVoucher(null);
                setSuccessMessage('');
              }}>
              <Text>Close</Text>
            </AlertDialogCancel>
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
            <AlertDialogCancel>
              <Text>Close</Text>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SafeAreaView>
  );
}
