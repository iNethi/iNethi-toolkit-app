import React, { useState, useContext } from 'react';
import { View } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserSearch } from '@/components/user-search';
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
import { Send, User, Wallet, Loader2, CheckCircle, Eye, EyeOff, Camera } from 'lucide-react-native';
import { AuthContext } from '@/lib/context';
import { WalletContext } from '@/lib/walletContext';
import { sendTokenByUsername, sendTokenByAddress } from '@/lib/wallet';
import { TransactionReceipt, User as UserType } from '@/lib/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import { QRScanner } from '@/components/qr-scanner';

interface TransactionComponentProps {
  onTransactionComplete?: (receipt: TransactionReceipt) => void;
  onBalanceUpdate?: () => void;
}

const SEND_METHODS = [
  { value: 'username', label: 'Send to Username' },
  { value: 'address', label: 'Send to Address' },
];

export function TransactionComponent({
  onTransactionComplete,
  onBalanceUpdate,
}: TransactionComponentProps) {
  const { token } = useContext(AuthContext);
  const walletCtx = useContext(WalletContext);
  const insets = useSafeAreaInsets();
  const [sendMethod, setSendMethod] = useState<Option>(SEND_METHODS[0]);
  const [recipient, setRecipient] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [amount, setAmount] = useState('');
  const [processing, setProcessing] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successReceipt, setSuccessReceipt] = useState<TransactionReceipt | null>(null);
  const [showAdvancedDetails, setShowAdvancedDetails] = useState(false);
  const [transactionDetails, setTransactionDetails] = useState<{
    amount: string;
    recipient: string;
    recipientType: 'username' | 'address';
  } | null>(null);
  const [showQRScanner, setShowQRScanner] = useState(false);

  const contentInsets = {
    top: insets.top,
    bottom: Platform.select({ ios: insets.bottom, android: insets.bottom + 24 }),
    left: 12,
    right: 12,
  };

  const handleSendTransaction = async () => {
    if (!token || !walletCtx.hasWallet) {
      setErrorMessage('Wallet not available. Please create a wallet first.');
      setShowErrorDialog(true);
      return;
    }

    // Validate recipient based on send method
    if (sendMethod?.value === 'username') {
      if (!selectedUser) {
        setErrorMessage('Please select a user to send tokens to.');
        setShowErrorDialog(true);
        return;
      }
    } else {
      if (!recipient.trim()) {
        setErrorMessage('Please enter a wallet address.');
        setShowErrorDialog(true);
        return;
      }
    }

    const amountValue = parseFloat(amount);
    if (isNaN(amountValue) || amountValue <= 0) {
      setErrorMessage('Please enter a valid amount greater than 0.');
      setShowErrorDialog(true);
      return;
    }

    setProcessing(true);
    try {
      let receipt: TransactionReceipt;

      if (sendMethod?.value === 'username') {
        receipt = await sendTokenByUsername(token, selectedUser!.username, amountValue);
      } else {
        receipt = await sendTokenByAddress(token, recipient.trim(), amountValue);
      }

      setSuccessReceipt(receipt);
      setTransactionDetails({
        amount: amountValue.toString(),
        recipient: sendMethod?.value === 'username' ? selectedUser!.username : recipient.trim(),
        recipientType: sendMethod?.value === 'username' ? 'username' : 'address',
      });
      setShowSuccessDialog(true);
      setRecipient('');
      setSelectedUser(null);
      setAmount('');

      // Call callbacks
      onTransactionComplete?.(receipt);
      onBalanceUpdate?.();
    } catch (error: any) {
      console.error('Transaction error:', error);

      // Handle specific error cases
      if (error?.response?.status === 400) {
        const errorData = error.response?.data;
        if (errorData?.error && errorData.error.includes('ERR_OVERSPEND')) {
          setErrorMessage(
            'Your balance is insufficient to complete this transaction. Please check your balance.'
          );
        } else if (errorData?.detail) {
          setErrorMessage(errorData.detail);
        } else {
          setErrorMessage(errorData?.error || 'Transaction failed. Please try again.');
        }
      } else if (error?.response?.status === 404) {
        setErrorMessage('Recipient not found. Please check the username or address.');
      } else {
        setErrorMessage('Transaction failed. Please try again.');
      }
      setShowErrorDialog(true);
    } finally {
      setProcessing(false);
    }
  };

  const formatTransactionHash = (hash: string): string => {
    return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
  };

  const formatGasUsed = (gasUsed: number): string => {
    return (gasUsed / 1e9).toFixed(6);
  };

  const handleQRCodeScanned = (data: string) => {
    setRecipient(data);
    setShowQRScanner(false);
  };

  return (
    <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
      <CardHeader>
        <View className="flex-row items-center gap-3">
          <View className="rounded-full bg-primary/10 p-2">
            <Icon as={Send} className="size-6 text-primary" />
          </View>
          <View>
            <CardTitle className="text-lg text-primary">Send Tokens</CardTitle>
            <CardDescription>Send {walletCtx.tokenSymbol} to other users</CardDescription>
          </View>
        </View>
      </CardHeader>
      <CardContent className="gap-4">
        <View className="gap-2">
          <Label htmlFor="send-method">Send Method</Label>
          <Select value={sendMethod} onValueChange={setSendMethod}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select send method" />
            </SelectTrigger>
            <SelectContent insets={contentInsets} className="w-full">
              <NativeSelectScrollView>
                <SelectGroup>
                  <SelectLabel>Methods</SelectLabel>
                  {SEND_METHODS.map((method) => (
                    <SelectItem key={method.value} label={method.label} value={method.value}>
                      {method.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </NativeSelectScrollView>
            </SelectContent>
          </Select>
        </View>

        {sendMethod?.value === 'username' ? (
          <View className="gap-2">
            <Label htmlFor="recipient">Select User</Label>
            <UserSearch
              value={selectedUser}
              onUserSelected={setSelectedUser}
              placeholder="Search users..."
              disabled={processing}
            />
          </View>
        ) : (
          <View className="gap-2">
            <Label htmlFor="recipient">Wallet Address</Label>
            <View className="flex-row gap-2">
              <Input
                id="recipient"
                placeholder="Enter wallet address"
                value={recipient}
                onChangeText={setRecipient}
                editable={!processing}
                className="flex-1"
              />
              <Button
                variant="outline"
                size="icon"
                onPress={() => setShowQRScanner(true)}
                disabled={processing}
                className="px-3">
                <Icon as={Camera} className="size-4" />
              </Button>
            </View>
          </View>
        )}

        <View className="gap-2">
          <Label htmlFor="amount">Amount ({walletCtx.tokenSymbol})</Label>
          <Input
            id="amount"
            placeholder="Enter amount"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            editable={!processing}
          />
        </View>

        <Button
          className="w-full bg-primary"
          onPress={handleSendTransaction}
          disabled={
            processing ||
            !amount.trim() ||
            !walletCtx.hasWallet ||
            (sendMethod?.value === 'username' ? !selectedUser : !recipient.trim())
          }
          variant="default">
          {processing ? (
            <View className="flex-row items-center gap-2">
              <View className="pointer-events-none animate-spin">
                <Icon as={Loader2} className="size-4" />
              </View>
              <Text>Processing...</Text>
            </View>
          ) : (
            <View className="flex-row items-center gap-2">
              <Icon as={Send} className="size-4 text-primary-foreground" />
              <Text>Send {walletCtx.tokenSymbol}</Text>
            </View>
          )}
        </Button>
      </CardContent>

      {/* Success Dialog */}
      <AlertDialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex-row items-center gap-2 text-left">
              <Icon as={CheckCircle} className="size-4 text-green-600" />
              {'  '}
              <Text>Transaction Successful!</Text>
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left">
              {transactionDetails && (
                <View className="gap-2">
                  <Text className="text-left text-sm">
                    You successfully sent {transactionDetails.amount} {walletCtx.tokenSymbol} to{' '}
                    {transactionDetails.recipientType === 'username' ? '@' : ''}
                    {transactionDetails.recipient}
                  </Text>
                </View>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {successReceipt && showAdvancedDetails && (
            <View className="gap-2 rounded-lg bg-muted p-4">
              <View className="flex-row items-center gap-2">
                <Text className="text-sm font-semibold">Advanced Details</Text>
              </View>
              <Text className="text-xs text-muted-foreground">
                Transaction Hash: {successReceipt.transactionHash}
              </Text>
              <Text className="text-xs text-muted-foreground">
                Block Hash: {successReceipt.blockHash}
              </Text>
              <Text className="text-xs text-muted-foreground">
                Block Number: {successReceipt.blockNumber}
              </Text>
              <Text className="text-xs text-muted-foreground">
                Gas Used: {formatGasUsed(successReceipt.gasUsed)} CELO
              </Text>
            </View>
          )}

          <View className="flex-row items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onPress={() => setShowAdvancedDetails(!showAdvancedDetails)}
              className="flex-row items-center gap-2">
              <Icon as={showAdvancedDetails ? EyeOff : Eye} className="size-4" />
              <Text className="text-xs">
                {showAdvancedDetails ? 'Hide' : 'Show'} Advanced Details
              </Text>
            </Button>
          </View>

          <AlertDialogFooter className="justify-end">
            <AlertDialogCancel>
              <Text>Close</Text>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Error Dialog */}
      <AlertDialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Transaction Failed</AlertDialogTitle>
            <AlertDialogDescription>{errorMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Close</Text>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* QR Scanner */}
      <QRScanner
        visible={showQRScanner}
        onQRCodeScanned={handleQRCodeScanned}
        onClose={() => setShowQRScanner(false)}
      />
    </Card>
  );
}
