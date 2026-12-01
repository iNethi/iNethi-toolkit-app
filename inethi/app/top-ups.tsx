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
import { LogOut, Plus } from 'lucide-react-native';
import { AuthContext } from '@/lib/context';
import { WalletContext } from '@/lib/walletContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'nativewind';
import { ThemeToggle } from '@/components/theme-toggle';
import { PermanentUserCard } from '@/components/permanent-user-card';
import { getRadiusDeskUsers, getRadiusDeskInstances } from '@/lib/radiusDeskUsers';
import { RadiusDeskUser, RadiusDeskInstance } from '@/lib/types';

export default function TopUpsPage() {
  const { colorScheme } = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const authCtx = useContext(AuthContext);
  const walletCtx = useContext(WalletContext);
  const [users, setUsers] = useState<RadiusDeskUser[]>([]);
  const [instances, setInstances] = useState<RadiusDeskInstance[]>([]);
  const [loading, setLoading] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogout = () => {
    authCtx.logout();
    walletCtx.logout();
    router.replace('/login');
  };

  const screenOpts = {
    ...getScreenOptions(colorScheme ?? 'light', 'Top-Ups'),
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
      const [usersData, instancesData] = await Promise.all([
        getRadiusDeskUsers(authCtx.token),
        getRadiusDeskInstances(authCtx.token),
      ]);
      setUsers(usersData);
      setInstances(instancesData);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      setErrorMessage('Failed to load accounts. Please try again.');
      setShowErrorDialog(true);
    } finally {
      setLoading(false);
    }
  }, [authCtx.token]);

  // Fetch data on mount
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Refetch data when screen comes into focus (e.g., after creating an account)
  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const handleCreateAccount = () => {
    router.push('/create-permanent-user');
  };
  
  const handleAddSimCard = () => {
    router.push('/add-sim-card');
  };

  const handleUserPress = (user: RadiusDeskUser) => {
    router.push(`/top-up-details/${user.id}`);
  };

  const shouldShowCreateButton = () => {
    //if (!instances.length || !users.length) return true;
    //return users.length < instances.length;
    //We return true to allow multiple RADIUSdesk users associated with the iNethi user
    return true;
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
        
        {shouldShowCreateButton() && (
          <View className="flex-row gap-2 p-4">
            <Button className="flex-1" onPress={handleCreateAccount} variant="default">
              <View className="flex-row items-center gap-2">
                <Icon as={Plus} className="size-5 text-primary-foreground" />
                <Text>Add Account</Text>
              </View>
            </Button>
            
            <Button className="flex-1" onPress={handleAddSimCard} variant="outline">
              <View className="flex-row items-center gap-2">
                <Icon as={Plus} className="size-5 text-primary" />
                <Text>Add SIM Card</Text>
              </View>
            </Button>
          </View>
        )}
        
        <View className="flex-1 gap-6 p-4">
          
          {users.length === 0 ? (
            <View className="items-center justify-center gap-4 py-12">
              <Text className="text-lg font-semibold text-foreground">No Accounts Yet</Text>
              <Text className="text-center text-muted-foreground">
                Create your first permanent account to get started with top-ups
              </Text>
            </View>
          ) : (
            <View className="gap-4">
              {users.map((user, index) => (
                <Animated.View key={user.id} entering={nativeEntering(staggeredFadeIn(index))}>
                  <PermanentUserCard user={user} onPress={handleUserPress} />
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
