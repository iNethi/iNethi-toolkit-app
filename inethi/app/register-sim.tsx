import React, { useEffect, useState, useContext } from 'react';
import { View, ScrollView, SafeAreaView, Platform } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import Animated from 'react-native-reanimated';
import { screenFadeInUp, nativeEntering } from '@/lib/animations';
import { getScreenOptions } from '@/lib/theme';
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
import { LogOut, Smartphone, Loader2 } from 'lucide-react-native';
import { AuthContext } from '@/lib/context';
import { WalletContext } from '@/lib/walletContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'nativewind';
import { ThemeToggle } from '@/components/theme-toggle';
import {
  getPublicOCSInstancesWithOfferings,
  getMyOCSMappings,
  validateIMSI,
  onboardOCSSubscriberNew,
} from '@/lib/ocs';
import { OCSInstance } from '@/lib/types';
import Toast from 'react-native-toast-message';

export default function RegisterSimPage() {
  const { colorScheme } = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const authCtx = useContext(AuthContext);
  const walletCtx = useContext(WalletContext);
  const [instances, setInstances] = useState<OCSInstance[]>([]);
  const [selectedInstance, setSelectedInstance] = useState<Option | undefined>();
  const [imsi, setImsi] = useState('');
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [imsiError, setImsiError] = useState('');

  const handleLogout = () => {
    authCtx.logout();
    walletCtx.logout();
    router.replace('/login');
  };

  const screenOpts = {
    ...getScreenOptions(colorScheme ?? 'light', 'Register SIM Card'),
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

  // Fetch OCS instances with offerings
  const fetchOCSInstances = async () => {
    setLoading(true);
    try {
      // First get user's current registrations to filter them out
      let registeredInstanceIds: number[] = [];
      if (authCtx.token) {
        try {
          const mappings = await getMyOCSMappings(authCtx.token);
          registeredInstanceIds = mappings.registered_instances.map((map) => map.ocs_instance.id);
        } catch (error) {
          console.warn('Failed to fetch user mappings, proceeding without filtering:', error);
        }
      }

      const response = await getPublicOCSInstancesWithOfferings(registeredInstanceIds);
      setInstances(response);

      if (response.length > 0) {
        // Set first instance as default
        const defaultInstance = response[0];
        setSelectedInstance({ value: defaultInstance.id.toString(), label: defaultInstance.name });
      }
    } catch (error) {
      console.error('Error fetching OCS instances:', error);
      setErrorMessage('Failed to load OCS instances. Please try again.');
      setShowErrorDialog(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOCSInstances();
  }, []);

  // When user changes the selected instance
  const onInstanceChange = (option: Option | undefined) => {
    if (!option) return;

    setSelectedInstance(option);
  };

  // Validate IMSI input
  const handleImsiChange = (value: string) => {
    setImsi(value);
    if (value && !validateIMSI(value)) {
      setImsiError('IMSI must be 14–16 digits');
    } else {
      setImsiError('');
    }
  };

  // Handle SIM onboarding
  const handleRegisterSim = async () => {
    if (!selectedInstance) {
      setErrorMessage('Please select an OCS instance.');
      setShowErrorDialog(true);
      return;
    }

    if (!imsi) {
      setErrorMessage('Please enter IMSI.');
      setShowErrorDialog(true);
      return;
    }

    if (imsiError) {
      setErrorMessage('Please fix the validation errors before proceeding.');
      setShowErrorDialog(true);
      return;
    }

    setProcessing(true);
    try {
      const response = await onboardOCSSubscriberNew(authCtx.token!, {
        imsi: imsi,
        ocs_instance_id: parseInt(selectedInstance.value),
        multiSession: false,
      });

      Toast.show({
        type: 'success',
        text1: 'Onboarded Successfully!',
        text2: `Product ${response.productId}`,
      });

      // Wait a moment for backend to update, then navigate back
      // This ensures the registrations list will refresh with the new data
      setTimeout(() => {
        router.back();
      }, 500);
    } catch (error: any) {
      console.error('Onboard error:', error);

      const status = error?.response?.status;
      const errorData = error?.response?.data;
      const backendMessage = errorData?.error || '';

      if (status === 400) {
        setErrorMessage(backendMessage || 'Invalid onboard request. Please check your input.');
      } else if (status === 404) {
        setErrorMessage('OCS instance not found. Please try again.');
      } else if (status === 502) {
        setErrorMessage(backendMessage || 'Failed to create service/product upstream.');
      } else {
        setErrorMessage('Failed to onboard. Please try again.');
      }
      setShowErrorDialog(true);
    } finally {
      setProcessing(false);
    }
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
                  <Icon as={Smartphone} className="size-6 text-primary" />
                </View>
                <View>
                  <CardTitle className="text-lg text-primary">Register SIM Card</CardTitle>
                  <CardDescription>Register your SIM card with an OCS instance</CardDescription>
                </View>
              </View>
            </CardHeader>
            <CardContent>
              <View className="gap-4">
                <View className="gap-2">
                  <Text className="text-sm font-semibold text-foreground">
                    Select OCS Instance:
                  </Text>
                  <Select value={selectedInstance} onValueChange={onInstanceChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select an OCS instance" />
                    </SelectTrigger>
                    <SelectContent insets={contentInsets} className="w-full">
                      <NativeSelectScrollView>
                        <SelectGroup>
                          <SelectLabel>OCS Instances</SelectLabel>
                          {instances.map((instance) => (
                            <SelectItem
                              key={instance.id}
                              label={instance.name}
                              value={instance.id.toString()}>
                              {instance.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </NativeSelectScrollView>
                    </SelectContent>
                  </Select>
                </View>

                <View className="gap-2">
                  <Label htmlFor="imsi">IMSI (14–16 digits):</Label>
                  <Input
                    id="imsi"
                    placeholder="e.g. 001011234567890"
                    value={imsi}
                    onChangeText={handleImsiChange}
                    keyboardType="numeric"
                    maxLength={16}
                    className={imsiError ? 'border-red-500' : ''}
                  />
                  {imsiError && <Text className="text-sm text-red-500">{imsiError}</Text>}
                </View>
              </View>
            </CardContent>
            <CardContent className="pt-0">
              <Button
                className="w-full"
                onPress={handleRegisterSim}
                disabled={processing || !selectedInstance || !imsi || !!imsiError}
                variant="default">
                {processing ? (
                  <View className="flex-row items-center gap-2">
                    <View className="pointer-events-none animate-spin">
                      <Icon as={Loader2} className="size-4" />
                    </View>
                    <Text>Onboarding...</Text>
                  </View>
                ) : (
                  <Text>Onboard SIM</Text>
                )}
              </Button>
            </CardContent>
          </Card>
        </Animated.View>
      </ScrollView>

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
