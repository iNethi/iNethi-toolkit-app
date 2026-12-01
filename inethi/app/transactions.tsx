import React, { useEffect, useState, useContext } from 'react';
import { View, ScrollView, Platform, SafeAreaView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import Animated from 'react-native-reanimated';
import { screenFadeInUp, nativeEntering } from '@/lib/animations';
import { getScreenOptions } from '@/lib/theme';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { RefreshCw } from 'lucide-react-native';
import { AuthContext } from '@/lib/context';
import { WalletContext } from '@/lib/walletContext';
import { getUserTransactions } from '@/lib/wallet';
import { Transaction } from '@/lib/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'nativewind';
import { ThemeToggle } from '@/components/theme-toggle';
import { TransactionComponent } from '@/components/transaction-component';
import { TransactionHistory } from '@/components/transaction-history';
import { LogOut } from 'lucide-react-native';

export default function TransactionsPage() {
  const { token } = useContext(AuthContext);
  const { colorScheme } = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const authCtx = useContext(AuthContext);
  const walletCtx = useContext(WalletContext);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch user transactions
  const fetchTransactions = async () => {
    if (!token) return;

    try {
      setLoading(true);
      const response = await getUserTransactions(token);
      setTransactions(response);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setErrorMessage('Failed to load transactions. Please try again.');
      setShowErrorDialog(true);
    } finally {
      setLoading(false);
    }
  };

  // Refresh transactions
  const handleRefresh = async () => {
    if (!token) return;

    try {
      setRefreshing(true);
      const response = await getUserTransactions(token);
      setTransactions(response);
    } catch (error) {
      console.error('Error refreshing transactions:', error);
      setErrorMessage('Failed to refresh transactions. Please try again.');
      setShowErrorDialog(true);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [token]);

  const handleLogout = () => {
    authCtx.logout();
    walletCtx.logout();
    router.replace('/login');
  };

  const screenOpts = {
    ...getScreenOptions(colorScheme ?? 'light', 'Transactions'),
    headerRight: () => (
      <View className="flex-row items-center gap-2">
        <ThemeToggle />
        <Button variant="ghost" size="icon" onPress={handleLogout} className="rounded-full">
          <Icon as={LogOut} className="size-5" />
        </Button>
      </View>
    ),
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
                  {[1, 2, 3].map((i) => (
                    <View key={i} className="gap-2">
                      <Skeleton className="h-20 w-full" />
                    </View>
                  ))}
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
          <TransactionComponent
            onTransactionComplete={(receipt) => {
              console.log('Transaction completed:', receipt);
              // Refresh transactions after successful transaction
              handleRefresh();
            }}
            onBalanceUpdate={() => {
              // This could trigger a balance refresh if needed
              console.log('Balance updated');
            }}
          />

          <TransactionHistory
            transactions={transactions.sort(
              (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
            )}
            onRefresh={handleRefresh}
            refreshing={refreshing}
          />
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
            <AlertDialogCancel>
              <Text>Close</Text>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SafeAreaView>
  );
}
