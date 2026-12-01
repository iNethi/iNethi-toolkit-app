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
import { LogOut, Smartphone, Loader2, CheckCircle, Wifi, Copy, Gift } from 'lucide-react-native';
import { AuthContext } from '@/lib/context';
import { WalletContext } from '@/lib/walletContext';
import { getScreenOptions } from '@/lib/theme';
import Animated from 'react-native-reanimated';
import { staggeredFadeIn, nativeEntering } from '@/lib/animations';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'nativewind';
import { ThemeToggle } from '@/components/theme-toggle';
import {
  getMyOCSMappings,
  getMappingBalance,
  getMappingBundles,
  getMappingHistory,
  formatMBToGB,
  topupOCS,
  formatBytesToGB,
} from '@/lib/ocs';
import {
  OCSMapping,
  MappingBalanceResponse,
  MobileDataBundle,
  MappingHistoryItem,
  ChangeVoucher,
} from '@/lib/types';
import Toast from 'react-native-toast-message';

import { ScrollView } from 'react-native-gesture-handler';

export default function MobileTopUpDetailsPage() {
  const { colorScheme } = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const authCtx = useContext(AuthContext);
  const walletCtx = useContext(WalletContext);
  const [mapping, setMapping] = useState<OCSMapping | null>(null);
  const [balance, setBalance] = useState<MappingBalanceResponse | null>(null);
  const [bundles, setBundles] = useState<MobileDataBundle[]>([]);
  const [selectedBundle, setSelectedBundle] = useState<Option | undefined>();
  const [purchaseHistory, setPurchaseHistory] = useState<MappingHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  // 1FourYou payment fields
  const [voucherPin, setVoucherPin] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [voucherPinError, setVoucherPinError] = useState('');
  const [phoneNumberError, setPhoneNumberError] = useState('');
  // Success state
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [changeVoucher, setChangeVoucher] = useState<ChangeVoucher | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  const handleLogout = () => {
    authCtx.logout();
    walletCtx.logout();
    router.replace('/login');
  };

  const screenOpts = {
    ...getScreenOptions(colorScheme ?? 'light', 'Mobile Top-Up Details'),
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

  const fetchData = async () => {
    if (!authCtx.token || !id) return;

    setLoading(true);
    try {
      const mappingId = parseInt(id);

      // Fetch mappings to get the mapping details
      const mappingsData = await getMyOCSMappings(authCtx.token);
      const foundMapping = mappingsData.registered_instances.find((map) => map.id === mappingId);

      if (!foundMapping) {
        setErrorMessage('Mapping not found.');
        setShowErrorDialog(true);
        setLoading(false);
        return;
      }

      setMapping(foundMapping);

      // Fetch bundles and history for this mapping
      const [bundlesResponse, historyResponse] = await Promise.all([
        getMappingBundles(authCtx.token, mappingId),
        getMappingHistory(authCtx.token, mappingId),
      ]);

      setBundles(bundlesResponse.bundles);
      setPurchaseHistory(historyResponse.history);

      // Set first bundle as default if available
      if (bundlesResponse.bundles.length > 0) {
        const defaultBundle = bundlesResponse.bundles[0];
        setSelectedBundle({
          value: defaultBundle.id.toString(),
          label: `${defaultBundle.name} - ${formatCurrency(defaultBundle.price, defaultBundle.payment_method)}`,
        });
      }

      // Fetch balance for this mapping
      try {
        const balanceData = await getMappingBalance(authCtx.token, mappingId);
        setBalance(balanceData);
      } catch (balanceError) {
        console.warn('Failed to fetch balance:', balanceError);
        // Balance is optional, continue without it
      }
    } catch (error: any) {
      console.error('Error fetching data:', error);
      setErrorMessage('Failed to load mobile data details. Please try again.');
      setShowErrorDialog(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [authCtx.token, id]);

  const handlePurchaseBundle = async () => {
    if (!authCtx.token || !selectedBundle || !mapping) return;

    setShowConfirmDialog(false);
    setProcessing(true);
    try {
      const bundleId = parseInt(selectedBundle.value);
      const selectedBundleObj = bundles.find((b) => b.id.toString() === selectedBundle.value);

      if (!selectedBundleObj) {
        setErrorMessage('Selected bundle not found.');
        setShowErrorDialog(true);
        setProcessing(false);
        return;
      }

      // Build request payload based on payment method
      const requestPayload: any = {
        bundle_id: bundleId,
        imsi: mapping.imsi,
      };

      // Add 1FourYou fields if payment method is 1foryou
      if (selectedBundleObj.payment_method === '1foryou') {
        requestPayload.oneforyou_pin = voucherPin.trim();
        requestPayload.phone_number = phoneNumber.trim();
      }

      const response = await topupOCS(authCtx.token, requestPayload);

      // Handle change voucher if present
      if (response.change_voucher) {
        setChangeVoucher(response.change_voucher);
      }

      // Set success message
      const bundleName = selectedBundleObj.name;
      const dataAmount = formatBytesToGB(response.amount_bytes);
      setSuccessMessage(
        `Successfully purchased ${bundleName}. ${dataAmount} added to your account.`
      );

      // Show success dialog instead of just toast
      setShowSuccessDialog(true);

      // Clear form fields for 1FourYou
      if (selectedBundleObj.payment_method === '1foryou') {
        setVoucherPin('');
        setPhoneNumber('');
      }

      // Refresh balance and bundles after successful top-up
      if (mapping) {
        try {
          const [balanceData, bundlesResponse] = await Promise.all([
            getMappingBalance(authCtx.token, mapping.id),
            getMappingBundles(authCtx.token, mapping.id),
          ]);
          setBalance(balanceData);
          setBundles(bundlesResponse.bundles);

          // Refresh history
          const historyResponse = await getMappingHistory(authCtx.token, mapping.id);
          setPurchaseHistory(historyResponse.history);
        } catch (refreshError) {
          console.warn('Failed to refresh data after top-up:', refreshError);
          // Still show success, user can manually refresh
        }
      }
    } catch (error: any) {
      console.error('Purchase error:', error);

      const status = error?.response?.status;
      const errorData = error?.response?.data;
      const errorMessage = errorData?.error || '';

      // Handle 1FourYou-specific errors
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
        if (errorMessage.toLowerCase().includes('disambiguate')) {
          setErrorMessage('Multiple or no mappings for this instance. Please specify IMSI.');
        } else {
          setErrorMessage(errorMessage || 'Invalid top-up request. Please try again.');
        }
      } else if (status === 404) {
        setErrorMessage('Bundle not found or inactive.');
      } else if (status === 502) {
        setErrorMessage(errorMessage || 'Failed to top up due to upstream error.');
      } else {
        setErrorMessage('Failed to top up. Please try again.');
      }
      setShowErrorDialog(true);
    } finally {
      setProcessing(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const maskIMSI = (imsi: string) => {
    if (imsi.length >= 6) {
      return `${imsi.substring(0, 3)}***${imsi.substring(imsi.length - 3)}`;
    }
    return imsi;
  };

  const maskVoucherPin = (pin: string) => {
    // Remove hyphens for masking
    const cleaned = pin.replace(/-/g, '');
    if (cleaned.length >= 4) {
      const masked = '****-****-****-'.repeat(Math.ceil(cleaned.length / 4)).slice(0, -1);
      const last4 = cleaned.substring(cleaned.length - 4);
      // Find last hyphen position and replace
      const lastHyphenIndex = masked.lastIndexOf('-');
      if (lastHyphenIndex > 0) {
        return masked.substring(0, lastHyphenIndex + 1) + last4;
      }
      return `****-****-****-${last4}`;
    }
    return pin;
  };

  const formatCurrency = (price: number, paymentMethod: 'crypto' | '1foryou' | 'other') => {
    if (paymentMethod === '1foryou') {
      return `R${price.toFixed(2)}`;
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
            <Skeleton className="h-32 w-full rounded-lg" />
            <Skeleton className="h-32 w-full rounded-lg" />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (!mapping) {
    return (
      <SafeAreaView className="flex-1">
        <Stack.Screen options={screenOpts} />
        <View className="flex-1 items-center justify-center p-4">
          <Text className="text-lg font-semibold text-foreground">Mapping not found</Text>
          <Text className="text-center text-muted-foreground">
            The mobile mapping you're looking for could not be found.
          </Text>
        </View>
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
          {/* Mapping Info Card */}
          <Animated.View entering={nativeEntering(staggeredFadeIn(0))}>
            <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
              <CardHeader>
                <View className="flex-row items-center gap-3">
                  <View className="rounded-full bg-primary/10 p-2">
                    <Icon as={Smartphone} className="size-6 text-primary" />
                  </View>
                  <View>
                    <CardTitle className="text-lg text-primary">
                      {mapping.ocs_instance.name}
                    </CardTitle>
                    <CardDescription>{maskIMSI(mapping.imsi)}</CardDescription>
                  </View>
                </View>
              </CardHeader>
              <CardContent>
                <View className="gap-2">
                  <View className="flex-row items-center gap-2">
                    <Text className="text-sm font-medium text-foreground">IMSI:</Text>
                    <Text className="text-sm text-muted-foreground">{maskIMSI(mapping.imsi)}</Text>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <Text className="text-sm font-medium text-foreground">Service ID:</Text>
                    <Text className="text-sm text-muted-foreground">{mapping.service_id}</Text>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <Text className="text-sm font-medium text-foreground">Product ID:</Text>
                    <Text className="text-sm text-muted-foreground">{mapping.product_id}</Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          </Animated.View>

          {/* Balance Card */}
          {balance && (
            <Animated.View entering={nativeEntering(staggeredFadeIn(1))}>
              <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
                <CardHeader>
                  <View className="flex-row items-center gap-3">
                    <View className="rounded-full bg-primary/10 p-2">
                      <Icon as={Wifi} className="size-6 text-green-600" />
                    </View>
                    <View>
                      <CardTitle className="text-lg text-green-600">Current Balance</CardTitle>
                      <CardDescription>Mobile data balance</CardDescription>
                    </View>
                  </View>
                </CardHeader>
                <CardContent>
                  <View className="gap-3">
                    <View className="rounded-lg bg-muted p-4">
                      <View className="flex-row items-center gap-2">
                        <Icon as={CheckCircle} className="size-5 text-green-600" />
                        <Text className="text-xl font-bold text-foreground">
                          {balance.balance.total_formatted}
                        </Text>
                      </View>
                    </View>
                  </View>
                </CardContent>
              </Card>
            </Animated.View>
          )}

          {/* Purchase Bundle Card */}
          {bundles.length > 0 && (
            <Animated.View entering={nativeEntering(staggeredFadeIn(2))}>
              <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
                <CardHeader>
                  <CardTitle className="text-lg text-primary">Purchase Mobile Data</CardTitle>
                  <CardDescription>Select a mobile data bundle to purchase</CardDescription>
                </CardHeader>
                <CardContent>
                  <View className="gap-4">
                    <View className="gap-2">
                      <Text className="text-sm font-semibold text-foreground">
                        Select Data Bundle:
                      </Text>
                      <Select value={selectedBundle} onValueChange={setSelectedBundle}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a bundle" />
                        </SelectTrigger>
                        <SelectContent insets={contentInsets} className="w-full">
                          <ScrollView style={{ maxHeight: 'auto' }}>
                            <SelectGroup>
                              <SelectLabel>Mobile Data Bundles</SelectLabel>
                              {bundles.map((bundle) => (
                                <SelectItem
                                  key={bundle.id}
                                  label={`${bundle.name} - ${formatCurrency(bundle.price, bundle.payment_method)}`}
                                  value={bundle.id.toString()}>
                                  {bundle.name} -{' '}
                                  {formatCurrency(bundle.price, bundle.payment_method)} (
                                  {formatMBToGB(bundle.data_mb)})
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </ScrollView>
                        </SelectContent>
                      </Select>
                    </View>

                    {/* 1FourYou Payment Fields - Conditional */}
                    {selectedBundle &&
                      bundles.find((b) => b.id.toString() === selectedBundle.value)
                        ?.payment_method === '1foryou' && (
                        <>
                          <View className="gap-2">
                            <Label htmlFor="voucher-pin">1FourYou Voucher PIN:</Label>
                            <Input
                              id="voucher-pin"
                              placeholder="e.g., 1140151202317137"
                              value={voucherPin}
                              onChangeText={(value) => {
                                // Remove all spaces and non-digit characters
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
                              Enter the PIN from your 1FourYou voucher
                            </Text>
                          </View>

                          <View className="gap-2">
                            <Label htmlFor="phone-number">Phone Number:</Label>
                            <Input
                              id="phone-number"
                              placeholder="0821234567"
                              value={phoneNumber}
                              onChangeText={(value) => {
                                // Remove all spaces and non-digit characters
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

                    {/* Crypto Payment Info - Conditional */}
                    {selectedBundle &&
                      bundles.find((b) => b.id.toString() === selectedBundle.value)
                        ?.payment_method === 'crypto' && (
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
                      // Validate 1FourYou fields if needed
                      const selectedBundleObj = bundles.find(
                        (b) => b.id.toString() === selectedBundle?.value
                      );
                      if (!selectedBundleObj) return;
                      if (selectedBundleObj?.payment_method === '1foryou') {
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
                </CardContent>
              </Card>
            </Animated.View>
          )}

          {/* Purchase History Card */}
          {purchaseHistory.length > 0 && (
            <Animated.View entering={nativeEntering(staggeredFadeIn(3))}>
              <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
                <CardHeader>
                  <CardTitle className="text-lg text-primary">Top-Up History</CardTitle>
                  <CardDescription>Recent mobile data top-ups</CardDescription>
                </CardHeader>
                <CardContent>
                  <View className="gap-3">
                    {purchaseHistory.slice(0, 5).map((historyItem) => (
                      <View key={historyItem.id} className="rounded-lg border border-border p-3">
                        <View className="flex-row items-center justify-between">
                          <Text className="text-sm font-medium text-foreground">
                            {historyItem.bundle_name}
                          </Text>
                          <Text className="text-sm font-bold text-foreground">
                            {historyItem.amount_gb.toFixed(2)} GB
                          </Text>
                        </View>
                        <View className="flex-row items-center justify-between">
                          <Text className="text-xs text-muted-foreground">
                            {formatMBToGB(historyItem.bundle_data_mb)}
                          </Text>
                          <Text className="text-xs text-muted-foreground">
                            {formatDate(historyItem.created_at)}
                          </Text>
                        </View>
                        <View className="mt-1">
                          {historyItem.status === 'success' ? (
                            <Text className="text-xs text-green-600">
                              Status: {historyItem.status}
                            </Text>
                          ) : (
                            <Text className="text-xs text-red-600">
                              Status: {historyItem.status}
                            </Text>
                          )}
                        </View>
                        {historyItem.description && (
                          <Text className="mt-1 text-xs text-muted-foreground">
                            {historyItem.description}
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                </CardContent>
              </Card>
            </Animated.View>
          )}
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
                if (!selectedBundleObj) return 'Please select a bundle.';

                return (
                  <View className="gap-3">
                    <View className="gap-1">
                      <Text className="font-semibold">Bundle Details:</Text>
                      <Text>{selectedBundleObj.name}</Text>
                      <Text className="text-sm text-muted-foreground">
                        {formatMBToGB(selectedBundleObj.data_mb)} -{' '}
                        {formatCurrency(selectedBundleObj.price, selectedBundleObj.payment_method)}
                      </Text>
                    </View>

                    <View className="gap-1">
                      <Text className="font-semibold">Payment Method:</Text>
                      <Text>
                        {selectedBundleObj.payment_method === '1foryou'
                          ? '1FourYou Voucher (RAND)'
                          : 'Cryptocurrency (KRONE)'}
                      </Text>
                    </View>

                    {selectedBundleObj.payment_method === '1foryou' && (
                      <View className="gap-1">
                        <Text className="font-semibold">Voucher PIN:</Text>
                        <Text className="font-mono">{maskVoucherPin(voucherPin)}</Text>
                        <Text className="font-semibold">Phone Number:</Text>
                        <Text>{phoneNumber}</Text>
                      </View>
                    )}

                    {selectedBundleObj.payment_method === 'crypto' && (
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
            <Button variant="outline" onPress={() => setShowConfirmDialog(false)}>
              <Text>Cancel</Text>
            </Button>
            <Button onPress={handlePurchaseBundle}>
              <Text>Confirm Purchase</Text>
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
