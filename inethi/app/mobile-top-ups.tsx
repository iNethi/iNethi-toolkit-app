import React, { useEffect, useState, useContext, useCallback } from 'react';
import { View, ScrollView, SafeAreaView } from 'react-native';
import { Stack, useRouter, useFocusEffect } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import Animated from 'react-native-reanimated';
import { staggeredFadeIn, nativeEntering } from '@/lib/animations';
import { getScreenOptions } from '@/lib/theme';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { LogOut, Plus, Smartphone } from 'lucide-react-native';
import { AuthContext } from '@/lib/context';
import { WalletContext } from '@/lib/walletContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'nativewind';
import { ThemeToggle } from '@/components/theme-toggle';
import { MobileSubscriberCard } from '@/components/mobile-subscriber-card';
import { getMyOCSMappings } from '@/lib/ocs';
import { OCSMapping } from '@/lib/types';

export default function MobileTopUpsPage() {
  const { colorScheme } = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const authCtx = useContext(AuthContext);
  const walletCtx = useContext(WalletContext);
  const [mappings, setMappings] = useState<OCSMapping[]>([]);
  const [loading, setLoading] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogout = () => {
    authCtx.logout();
    walletCtx.logout();
    router.replace('/login');
  };

  const screenOpts = {
    ...getScreenOptions(colorScheme ?? 'light', 'Mobile Top-Ups'),
    headerRight: () => (
      <View className="flex-row items-center gap-2">
        <ThemeToggle />
        <Button variant="ghost" size="icon" onPress={handleLogout} className="rounded-full">
          <Icon as={LogOut} className="size-5" />
        </Button>
      </View>
    ),
  };

  const fetchData = useCallback(async () => {
    if (!authCtx.token) return;

    setLoading(true);
    try {
      const response = await getMyOCSMappings(authCtx.token);
      console.log('[MobileTopUpsPage] [fetchData] Response:', response);
      setMappings(response.registered_instances);
    } catch (error: any) {
      console.error('Error fetching OCS mappings:', error);
      setErrorMessage('Failed to load mobile subscribers. Please try again.');
      setShowErrorDialog(true);
    } finally {
      setLoading(false);
    }
  }, [authCtx.token]);

  // Fetch data on mount
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Refetch data when screen comes into focus (e.g., after registering a SIM)
  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const handleRegisterSim = () => {
    router.push('/register-sim');
  };

  const handleMappingPress = (mapping: OCSMapping) => {
    router.push(`/mobile-top-up-details/${mapping.id}`);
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
          <Button className="w-full" onPress={handleRegisterSim} variant="default">
            <View className="flex-row items-center gap-2">
              <Icon as={Plus} className="size-5 text-primary-foreground" />
              <Text>Register SIM Card</Text>
            </View>
          </Button>

          {mappings.length === 0 ? (
            <View className="items-center justify-center gap-4 py-12">
              <View className="rounded-full bg-muted p-4">
                <Icon as={Smartphone} className="size-8 text-muted-foreground" />
              </View>
              <Text className="text-lg font-semibold text-foreground">No SIM Cards Registered</Text>
              <Text className="text-center text-muted-foreground">
                Register your first SIM card to get started with mobile data top-ups
              </Text>
            </View>
          ) : (
            <View className="gap-4">
              {mappings.map((mapping, index) => (
                <Animated.View key={mapping.id} entering={nativeEntering(staggeredFadeIn(index))}>
                  <MobileSubscriberCard mapping={mapping} onPress={handleMappingPress} />
                </Animated.View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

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
