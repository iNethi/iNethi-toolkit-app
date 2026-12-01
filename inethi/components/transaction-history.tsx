import React, { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Separator } from '@/components/ui/separator';
import {
  History,
  ArrowUpRight,
  ArrowDownLeft,
  Gift,
  Wifi,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RefreshCw,
} from 'lucide-react-native';
import { Transaction } from '@/lib/types';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onRefresh?: () => void;
  refreshing?: boolean;
}

export function TransactionHistory({
  transactions,
  onRefresh,
  refreshing = false,
}: TransactionHistoryProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [showAdvancedDetails, setShowAdvancedDetails] = useState(false);
  const itemsPerPage = 6;

  // Calculate pagination
  const totalPages = Math.ceil(transactions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentTransactions = transactions.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Get category display name
  const getCategoryDisplayName = (category: string): string => {
    switch (category) {
      case 'INTERNET_COUPON':
        return 'Internet Coupon';
      case 'INTERNET_BUNDLE':
        return 'WiFi Purchase';
      case 'OCS_DATA_BUNDLE':
        return 'Mobile Top-Up';
      case 'REWARD':
        return 'Reward';
      case 'Transfer':
        return 'Transfer';
      default:
        return category;
    }
  };

  // Get category icon
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'INTERNET_COUPON':
        return Wifi;
      case 'REWARD':
        return Gift;
      case 'Transfer':
        return ArrowUpRight;
      default:
        return History;
    }
  };

  // Get category color
  const getCategoryColor = (category: string): string => {
    switch (category) {
      case 'INTERNET_COUPON':
        return 'bg-blue-500';
      case 'REWARD':
        return 'bg-green-500';
      case 'Transfer':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp: string): string => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleString(undefined, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    } catch (e) {
      return timestamp;
    }
  };

  // Convert gwei to CELO
  const gweiToCelo = (gwei: number): number => {
    return gwei / 1e9;
  };

  // Format number to remove trailing zeros while keeping significant digits
  const formatAmount = (amount: number | string | null | undefined): string => {
    // Handle null, undefined, or invalid values
    if (amount === null || amount === undefined || amount === '') {
      return '0';
    }

    // Convert to number if it's a string
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

    // Check if it's a valid number
    if (isNaN(numAmount) || !isFinite(numAmount)) {
      return String(amount);
    }

    // Check if it's a whole number (like 20.0)
    if (numAmount % 1 === 0) {
      // Show as "20.0" instead of "20"
      return numAmount.toFixed(1);
    }

    // For numbers with decimals, remove trailing zeros
    // Convert to string and remove trailing zeros after decimal point
    const str = numAmount.toString();
    // Use toFixed with enough precision, then remove trailing zeros
    // Find the first significant digit after decimal
    const parts = str.split('.');
    if (parts.length === 2) {
      // Remove trailing zeros from decimal part
      const decimalPart = parts[1].replace(/0+$/, '');
      if (decimalPart.length > 0) {
        return `${parts[0]}.${decimalPart}`;
      } else {
        // All zeros after decimal, show one decimal place
        return `${parts[0]}.0`;
      }
    }

    return str;
  };

  return (
    <View className="flex-1 py-4">
      <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
        <CardHeader>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="rounded-full bg-primary/10 p-2">
                <Icon as={History} className="size-6 text-primary" />
              </View>
              <View>
                <CardTitle className="text-lg text-primary">Transaction History</CardTitle>
                <CardDescription>Your wallet transaction history</CardDescription>
              </View>
            </View>
            <View className="flex-row items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onPress={() => setShowAdvancedDetails(!showAdvancedDetails)}
                className="h-8 w-8 p-0">
                <Icon as={showAdvancedDetails ? EyeOff : Eye} className="size-4" />
              </Button>
              {onRefresh && (
                <Button variant="ghost" size="sm" onPress={onRefresh} disabled={refreshing}>
                  {refreshing ? (
                    <View className="pointer-events-none animate-spin">
                      <Icon as={RefreshCw} className="size-4" />
                    </View>
                  ) : (
                    <Icon as={RefreshCw} className="size-4" />
                  )}
                </Button>
              )}
            </View>
          </View>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <View className="items-center justify-center py-8">
              <Icon as={History} className="mb-4 size-12 text-primary" />
              <Text className="text-center text-primary">
                No transactions found.{'\n'}Your transaction history will appear here.
              </Text>
            </View>
          ) : (
            <View className="gap-4">
              {currentTransactions.map((transaction, index) => (
                <View key={`${transaction.transaction_hash}-${index}`}>
                  <Card className="border border-border bg-card">
                    <CardHeader className="pb-2">
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1">
                          <View className="mb-1 flex-row items-center gap-2">
                            <View
                              className={`rounded-full p-1 ${getCategoryColor(transaction.category)}`}>
                              <Icon
                                as={getCategoryIcon(transaction.category)}
                                className="size-3 text-white"
                              />
                            </View>
                            <Text className="text-sm font-semibold">
                              {getCategoryDisplayName(transaction.category)}
                            </Text>
                          </View>
                          {showAdvancedDetails && (
                            <Text className="font-mono text-xs text-muted-foreground">
                              {transaction.transaction_hash.slice(0, 10)}...
                              {transaction.transaction_hash.slice(-8)}
                            </Text>
                          )}
                        </View>
                        <View className="items-end">
                          <Text className="text-sm font-semibold">
                            {formatAmount(transaction.amount)} {transaction.token}
                          </Text>
                          <Text className="text-xs text-muted-foreground">
                            {formatTimestamp(transaction.timestamp)}
                          </Text>
                        </View>
                      </View>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <View className="gap-2">
                        {transaction.sender && (
                          <View className="flex-row items-center gap-2">
                            <Icon as={ArrowDownLeft} className="size-3 text-muted-foreground" />
                            <Text className="text-xs text-muted-foreground">
                              From: {transaction.sender.username}
                            </Text>
                          </View>
                        )}
                        {transaction.recipient && (
                          <View className="flex-row items-center gap-2">
                            <Icon as={ArrowUpRight} className="size-3 text-muted-foreground" />
                            <Text className="text-xs text-muted-foreground">
                              To: {transaction.recipient.username}
                            </Text>
                          </View>
                        )}
                        {transaction.recipient_address && !transaction.recipient && (
                          <View className="flex-row items-center gap-2">
                            <Icon as={ArrowUpRight} className="size-3 text-muted-foreground" />
                            <Text className="text-xs text-muted-foreground">
                              To: {transaction.recipient_address.slice(0, 10)}...
                              {transaction.recipient_address.slice(-8)}
                            </Text>
                          </View>
                        )}

                        {showAdvancedDetails && (
                          <>
                            <Separator />
                            <View className="gap-2">
                              <View className="flex-row items-center gap-2">
                                <Text className="text-xs font-semibold text-muted-foreground">
                                  Transaction Hash:
                                </Text>
                                <Text className="font-mono text-xs text-muted-foreground">
                                  {transaction.transaction_hash.slice(0, 10)}...
                                  {transaction.transaction_hash.slice(-8)}
                                </Text>
                              </View>
                              <View className="flex-row items-center gap-2">
                                <Text className="text-xs font-semibold text-muted-foreground">
                                  Block Hash:
                                </Text>
                                <Text className="font-mono text-xs text-muted-foreground">
                                  {transaction.block_hash.slice(0, 10)}...
                                  {transaction.block_hash.slice(-8)}
                                </Text>
                              </View>
                              <View className="flex-row items-center justify-between">
                                <Text className="text-xs text-muted-foreground">
                                  Block: {transaction.block_number}
                                </Text>
                                <Text className="text-xs text-muted-foreground">
                                  Gas: {gweiToCelo(transaction.gas_used).toFixed(6)} CELO
                                </Text>
                              </View>
                            </View>
                          </>
                        )}
                      </View>
                    </CardContent>
                  </Card>
                </View>
              ))}
            </View>
          )}
        </CardContent>
      </Card>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <View className="mt-4 flex-row items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onPress={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex-row items-center gap-2">
            <Icon as={ChevronLeft} className="size-4" />
            <Text>Previous</Text>
          </Button>

          <Text className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages} ({transactions.length} total)
          </Text>

          <Button
            variant="outline"
            size="sm"
            onPress={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex-row items-center gap-2">
            <Text>Next</Text>
            <Icon as={ChevronRight} className="size-4" />
          </Button>
        </View>
      )}
    </View>
  );
}
