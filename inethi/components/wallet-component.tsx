import React, { useState, useRef } from 'react';
import { View, Pressable, Platform, Alert as RNAlert } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
  Wallet,
  QrCode,
  Copy,
  RefreshCw,
  Plus,
  Loader2,
  CheckCircle,
  AlertCircle,
  ArrowRightLeft,
  Coins,
} from 'lucide-react-native';
import { useContext } from 'react';
import { WalletContext } from '@/lib/walletContext';
import QRCode from 'react-native-qrcode-svg';

interface WalletComponentProps {
  handlePressCreate: (walletName: string) => void;
  handlePressRefresh: () => void;
  handlePressShowQrCode: () => void;
  handlePressFullDetails: () => void;
  handlePressCopyAddress: () => void;
  loading?: boolean;
  loadingCreate?: boolean;
  refreshing?: boolean;
  error?: string | null;
  walletBalance?: string;
}

export function WalletComponent({
  handlePressCreate,
  handlePressRefresh,
  handlePressShowQrCode,
  handlePressFullDetails,
  handlePressCopyAddress,
  loading = false,
  loadingCreate = false,
  refreshing = false,
  error = null,
  walletBalance = '...',
}: WalletComponentProps) {
  const walletCtx = useContext(WalletContext);
  const [walletName, setWalletName] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreateWallet = () => {
    if (walletName.trim().length >= 1) {
      handlePressCreate(walletName.trim());
      setWalletName('');
      setIsDialogOpen(false);
    }
  };

  // Show skeleton loading when initially loading wallet data
  if (loading) {
    return (
      <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
        <CardHeader>
          <Skeleton className="mx-auto h-6 w-24 sm:mx-0" />
          <Skeleton className="mx-auto h-4 w-32 sm:mx-0" />
        </CardHeader>
        <CardContent className="gap-4">
          <View className="gap-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-12 w-full" />
          </View>

          <View className="gap-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-12 w-full" />
          </View>

          <View className="flex-row gap-2">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-10 flex-1" />
          </View>
        </CardContent>
      </Card>
    );
  }

  if (!walletCtx.hasWallet) {
    return (
      <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
        <CardContent className="gap-4">
          <View className="items-center gap-3 py-2">
            <View className="rounded-full bg-primary/10 p-4">
              <Icon as={Wallet} className="size-10 text-primary" />
            </View>
            <Text className="text-center text-lg font-semibold text-foreground">No Wallet Yet</Text>
            <Text className="text-center text-sm text-muted-foreground">
              Create a wallet to get started with token management.
            </Text>
          </View>

          {error && (
            <Alert icon={AlertCircle}>
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full bg-primary" disabled={loadingCreate}>
                {loadingCreate ? (
                  <>
                    <View className="pointer-events-none animate-spin">
                      <Icon as={Loader2} className="text-primary-foreground" />
                    </View>
                    <Text>Creating Wallet...</Text>
                  </>
                ) : (
                  <Text>Create Wallet</Text>
                )}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Wallet</DialogTitle>
                <DialogDescription>
                  Give your wallet a name to get started with token management.
                </DialogDescription>
              </DialogHeader>
              <View className="gap-4">
                <View className="gap-2">
                  <Label htmlFor="wallet-name">Wallet Name</Label>
                  <Input
                    id="wallet-name"
                    placeholder="Enter wallet name"
                    value={walletName}
                    onChangeText={setWalletName}
                    autoFocus
                    editable={!loadingCreate}
                  />
                </View>
              </View>
              <View className="flex-row justify-end gap-2">
                <Button
                  variant="outline"
                  onPress={() => setWalletName('')}
                  disabled={loadingCreate}>
                  <Text>Cancel</Text>
                </Button>
                <Button
                  onPress={handleCreateWallet}
                  disabled={loadingCreate || walletName.trim().length === 0}>
                  {loadingCreate ? (
                    <>
                      <View className="pointer-events-none animate-spin">
                        <Icon as={Loader2} className="text-primary-foreground" />
                      </View>
                      <Text>Creating...</Text>
                    </>
                  ) : (
                    <Text>Create</Text>
                  )}
                </Button>
              </View>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
      <CardHeader>
        <View className="flex-row items-center gap-3">
          <View className="rounded-full bg-primary/10 p-2">
            <Icon as={Wallet} className="size-6 text-primary" />
          </View>
          <View>
            <CardTitle className="text-lg text-primary">Wallet</CardTitle>
            <CardDescription>
              {walletCtx.name} • {walletCtx.tokenSymbol}
            </CardDescription>
          </View>
        </View>
      </CardHeader>
      <CardContent className="gap-4">
        {error && (
          <Alert icon={AlertCircle}>
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <View className="gap-2">
          <Text className="text-sm font-medium text-muted-foreground">Balance</Text>
          <View className="flex-row items-center gap-3 rounded-lg bg-primary p-4">
            <Icon as={Coins} className="size-5 text-primary-foreground" />
            <Text className="flex-1 text-center text-base font-bold text-primary-foreground">
              {walletBalance} {walletCtx.tokenSymbol}
            </Text>
          </View>
        </View>

        <View className="gap-2">
          <Text className="text-sm font-medium text-muted-foreground">Address</Text>
          <View className="flex-row items-center justify-between rounded-lg border border-border bg-muted/50 p-3">
            <Text
              className="flex-1 font-mono text-sm text-foreground"
              numberOfLines={1}
              ellipsizeMode="middle">
              {walletCtx.address}
            </Text>
            <View className="flex-row gap-3">
              <Pressable
                onPress={handlePressCopyAddress}
                className="rounded-full bg-primary/10 p-1.5">
                <Icon as={Copy} className="size-4 text-primary" />
              </Pressable>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Pressable className="rounded-full bg-primary/10 p-1.5">
                    <Icon as={QrCode} className="size-4 text-primary" />
                  </Pressable>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>QR Code</AlertDialogTitle>
                    <AlertDialogDescription>
                      <Text>Wallet Address: {walletCtx.address}</Text>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <View className="items-center justify-center py-4">
                    <QRCode
                      value={walletCtx.address || ''}
                      size={200}
                      color="black"
                      backgroundColor="white"
                      quietZone={10}
                    />
                  </View>
                  <AlertDialogFooter>
                    <AlertDialogCancel>
                      <Text>Close</Text>
                    </AlertDialogCancel>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </View>
          </View>
        </View>

        <View className="flex-row gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onPress={handlePressRefresh}
            disabled={refreshing}>
            {refreshing ? (
              <>
                <View className="pointer-events-none animate-spin">
                  <Icon as={Loader2} className="size-4" />
                </View>
                <Text>Refreshing...</Text>
              </>
            ) : (
              <>
                <Icon as={RefreshCw} className="size-4" />
                <Text>Refresh</Text>
              </>
            )}
          </Button>
          <Button
            variant="highlight"
            className="flex-1"
            onPress={handlePressFullDetails}
            disabled={loading}>
            <Icon as={ArrowRightLeft} className="size-4" />
            <Text>Transact</Text>
          </Button>
        </View>
      </CardContent>
    </Card>
  );
}
