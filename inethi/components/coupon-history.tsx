import React, { useState, useEffect, useContext } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  RefreshCw,
  Wifi,
  Calendar,
  Clock,
  Database,
  Activity,
  ChevronLeft,
  ChevronRight,
  Info,
} from 'lucide-react-native';
import { AuthContext } from '@/lib/context';
import { getUserVouchers, getVoucherStats } from '@/lib/internetCoupons';
import { Voucher, VoucherStats } from '@/lib/types';

interface CouponHistoryProps {
  onRefresh?: () => void;
}

export function CouponHistory({ onRefresh }: CouponHistoryProps) {
  const { token } = useContext(AuthContext);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  const [voucherStats, setVoucherStats] = useState<VoucherStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchVouchers = async (page: number = currentPage) => {
    if (!token) return;

    try {
      setLoading(true);
      const response = await getUserVouchers(token, page, 6);
      setVouchers(response.results || []);
      setTotalCount(response.count || 0);
      setTotalPages(Math.ceil((response.count || 0) / 6));
    } catch (error) {
      console.error('Error fetching vouchers:', error);
      Alert.alert('Error', 'Failed to load voucher history.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchVouchers(currentPage);
    setRefreshing(false);
    if (onRefresh) {
      onRefresh();
    }
  };

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
    await fetchVouchers(page);
  };

  const handleVoucherClick = async (voucher: Voucher) => {
    setSelectedVoucher(voucher);
    setDialogOpen(true);
    setStatsLoading(true);
    setVoucherStats(null);

    try {
      const stats = await getVoucherStats(
        token!,
        voucher.voucher_code,
        voucher.radius_desk_instance,
        voucher.cloud
      );
      setVoucherStats(stats);
    } catch (error) {
      console.error('Error fetching voucher stats:', error);
      Alert.alert('Error', 'Failed to load voucher statistics.');
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, [token]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateTimeString: string) => {
    // Handle special case for "User is currently online"
    if (dateTimeString === 'User is currently online') {
      return dateTimeString;
    }

    try {
      // Convert UTC timestamp to local timezone
      // The timestamp format is "2025-09-04 18:32:11" which is already in UTC
      const utcDate = new Date(dateTimeString.replace(' ', 'T') + 'Z');

      // Check if the date is valid
      if (isNaN(utcDate.getTime())) {
        return dateTimeString; // Return original if parsing fails
      }

      return utcDate.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateTimeString; // Return original if there's an error
    }
  };

  const formatCurrency = (
    price: number,
    paymentMethod: 'crypto' | '1foryou' | 'other' | undefined = 'crypto'
  ) => {
    if (paymentMethod === '1foryou') {
      return `R${price.toFixed(2)}`;
    }
    return `${price} KRONE`;
  };

  const getUsageStatus = (stats: VoucherStats | null) => {
    if (!stats) return 'Unknown';

    if (stats.status === 'used') {
      // Check if user is currently online
      if (stats.most_recent_stop_time === 'User is currently online') {
        return 'Online';
      }
      return 'Used';
    }
    return 'Unused';
  };

  const getUsageColor = (status: string) => {
    switch (status) {
      case 'Online':
        return 'default';
      case 'Used':
        return 'destructive';
      case 'Unused':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  if (loading) {
    return (
      <View className="flex-1 py-4">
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
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-20 w-full" />
                </View>
              ))}
            </View>
          </CardContent>
        </Card>
      </View>
    );
  }

  return (
    <View className="flex-1 py-4">
      <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
        <CardHeader>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="rounded-full bg-muted p-2">
                <Icon as={Wifi} className="size-6 text-muted-foreground" />
              </View>
              <View>
                <CardTitle className="text-lg">Voucher History</CardTitle>
                <CardDescription>Your internet voucher history</CardDescription>
              </View>
            </View>
            <Button variant="ghost" size="sm" onPress={handleRefresh} disabled={refreshing}>
              {refreshing ? (
                <View className="pointer-events-none animate-spin">
                  <Icon as={RefreshCw} className="size-4" />
                </View>
              ) : (
                <Icon as={RefreshCw} className="size-4" />
              )}
            </Button>
          </View>
        </CardHeader>
        <CardContent>
          {vouchers.length === 0 ? (
            <View className="items-center justify-center py-8">
              <Icon as={Wifi} className="mb-4 size-12 text-muted-foreground" />
              <Text className="text-center text-muted-foreground">
                No vouchers found.{'\n'}Purchase your first internet coupon to get started.
              </Text>
            </View>
          ) : (
            <View className="gap-4">
              {vouchers.map((voucher, index) => (
                <View key={voucher.id}>
                  <Card className="border border-border bg-card">
                    <CardHeader className="pb-2">
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1">
                          <View className="mb-1 flex-row items-center gap-2">
                            <Text className="text-sm font-semibold">
                              {voucher.profile_name || 'Unknown Profile'}
                            </Text>
                          </View>
                          <Text className="font-mono text-xs text-muted-foreground">
                            {voucher.voucher_code}
                          </Text>
                        </View>
                        <View className="items-end gap-2">
                          <Text className="text-xs text-muted-foreground">
                            {voucher.profile_cost
                              ? formatCurrency(voucher.profile_cost, voucher.profile_payment_method)
                              : 'N/A'}
                          </Text>
                          <Button
                            variant="ghost"
                            size="sm"
                            onPress={() => handleVoucherClick(voucher)}
                            className="h-8 w-8 p-0">
                            <Icon as={Info} className="size-4" />
                          </Button>
                        </View>
                      </View>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <View className="gap-2">
                        <View className="flex-row items-center gap-2">
                          <Icon as={Calendar} className="size-3 text-muted-foreground" />
                          <Text className="text-xs text-muted-foreground">
                            Created: {formatDate(voucher.created_at)}
                          </Text>
                        </View>

                        {voucher.profile_data_limit_enabled && voucher.profile_data_limit_gb && (
                          <View className="flex-row items-center gap-2">
                            <Icon as={Database} className="size-3 text-muted-foreground" />
                            <Text className="text-xs text-muted-foreground">
                              Data Limit: {voucher.profile_data_limit_gb} GB
                            </Text>
                          </View>
                        )}

                        {voucher.profile_speed_limit_enabled && voucher.profile_speed_limit_mbs && (
                          <View className="flex-row items-center gap-2">
                            <Icon as={Wifi} className="size-3 text-muted-foreground" />
                            <Text className="text-xs text-muted-foreground">
                              Speed Limit: {voucher.profile_speed_limit_mbs} Mbps
                            </Text>
                          </View>
                        )}
                      </View>
                    </CardContent>
                  </Card>
                  {index < vouchers.length - 1 && <Separator className="my-2" />}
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
            Page {currentPage} of {totalPages} ({totalCount} total)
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

      {/* Voucher Details Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Voucher Details</DialogTitle>
            <DialogDescription>
              {selectedVoucher?.profile_name || 'Unknown Profile'} - {selectedVoucher?.voucher_code}
            </DialogDescription>
          </DialogHeader>

          {selectedVoucher && (
            <View className="gap-4">
              {/* Basic Info */}
              <View className="gap-2">
                <Text className="font-semibold">Basic Information</Text>
                <View className="gap-1">
                  <View className="flex-row items-center gap-2">
                    <Icon as={Calendar} className="size-3 text-muted-foreground" />
                    <Text className="text-sm text-muted-foreground">
                      Created: {formatDate(selectedVoucher.created_at)}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <Icon as={Database} className="size-3 text-muted-foreground" />
                    <Text className="text-sm text-muted-foreground">
                      Cost:{' '}
                      {selectedVoucher.profile_cost
                        ? formatCurrency(
                            selectedVoucher.profile_cost,
                            selectedVoucher.profile_payment_method
                          )
                        : 'N/A'}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Profile Limits */}
              {(selectedVoucher.profile_data_limit_enabled ||
                selectedVoucher.profile_speed_limit_enabled) && (
                <View className="gap-2">
                  <Text className="font-semibold">Profile Limits</Text>
                  <View className="gap-1">
                    {selectedVoucher.profile_data_limit_enabled &&
                      selectedVoucher.profile_data_limit_gb && (
                        <View className="flex-row items-center gap-2">
                          <Icon as={Database} className="size-3 text-muted-foreground" />
                          <Text className="text-sm text-muted-foreground">
                            Data Limit: {selectedVoucher.profile_data_limit_gb} GB
                          </Text>
                        </View>
                      )}
                    {selectedVoucher.profile_speed_limit_enabled &&
                      selectedVoucher.profile_speed_limit_mbs && (
                        <View className="flex-row items-center gap-2">
                          <Icon as={Wifi} className="size-3 text-muted-foreground" />
                          <Text className="text-sm text-muted-foreground">
                            Speed Limit: {selectedVoucher.profile_speed_limit_mbs} Mbps
                          </Text>
                        </View>
                      )}
                  </View>
                </View>
              )}

              {/* Usage Statistics */}
              <View className="gap-2">
                <Text className="font-semibold">Usage Statistics</Text>
                {statsLoading ? (
                  <View className="items-center py-4">
                    <View className="pointer-events-none animate-spin">
                      <Icon as={RefreshCw} className="size-4 text-muted-foreground" />
                    </View>
                    <Text className="mt-2 text-sm text-muted-foreground">
                      Loading statistics...
                    </Text>
                  </View>
                ) : voucherStats ? (
                  <View className="gap-1">
                    {voucherStats.status === 'used' && (
                      <>
                        <View className="flex-row items-center gap-2">
                          <Icon as={Database} className="size-3 text-muted-foreground" />
                          <Text className="text-sm text-muted-foreground">
                            Data Used: {voucherStats.total_data_used_gb} GB
                          </Text>
                        </View>
                        <View className="flex-row items-center gap-2">
                          <Icon as={Clock} className="size-3 text-muted-foreground" />
                          <Text className="text-sm text-muted-foreground">
                            Time Connected: {voucherStats.total_time_connected_hours} hours
                          </Text>
                        </View>
                        <View className="flex-row items-center gap-2">
                          <Icon as={Activity} className="size-3 text-muted-foreground" />
                          <Text className="text-sm text-muted-foreground">
                            Total Sessions: {voucherStats.total_sessions}
                          </Text>
                        </View>
                        {voucherStats.most_recent_stop_time && (
                          <View className="flex-row items-center gap-2">
                            <Icon as={Calendar} className="size-3 text-muted-foreground" />
                            <Text className="text-sm text-muted-foreground">
                              {voucherStats.most_recent_stop_time === 'User is currently online'
                                ? 'Status: Currently Online'
                                : `Last Used: ${formatDateTime(voucherStats.most_recent_stop_time)}`}
                            </Text>
                          </View>
                        )}
                      </>
                    )}

                    {voucherStats.status === 'unused' && voucherStats.message && (
                      <Text className="text-sm text-muted-foreground">{voucherStats.message}</Text>
                    )}
                  </View>
                ) : (
                  <Text className="text-sm text-muted-foreground">Failed to load statistics</Text>
                )}
              </View>
            </View>
          )}
        </DialogContent>
      </Dialog>
    </View>
  );
}
