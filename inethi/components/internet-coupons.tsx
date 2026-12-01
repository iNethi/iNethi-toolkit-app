import React from 'react';
import { View } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Wifi, Ticket, History, ShoppingCart, Smartphone } from 'lucide-react-native';
import { useRouter } from 'expo-router';

interface InternetCouponsProps {
  onPressPurchaseCoupon?: () => void;
  onPressCouponHistory?: () => void;
}

export function InternetCoupons({
  onPressPurchaseCoupon,
  onPressCouponHistory,
}: InternetCouponsProps) {
  const router = useRouter();

  const handlePurchaseCoupon = () => {
    if (onPressPurchaseCoupon) {
      onPressPurchaseCoupon();
    } else {
      router.push('/purchase-voucher');
    }
  };

  const handleCouponHistory = () => {
    if (onPressCouponHistory) {
      onPressCouponHistory();
    } else {
      router.push('/coupons');
    }
  };

  const handleWiFiTopUp = () => {
    router.push('/top-ups');
  };

  const handleMobileTopUp = () => {
    router.push('/mobile-top-ups');
  };

  return (
    <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
      <CardHeader>
        <View className="flex-row items-center gap-3">
          <View className="rounded-full bg-cyan-500/10 p-2">
            <Icon as={Wifi} className="size-6 text-cyan-600 dark:text-cyan-400" />
          </View>
          <View>
            <CardTitle className="text-lg text-cyan-600 dark:text-cyan-400">Internet</CardTitle>
            <CardDescription>Purchase and manage your internet vouchers</CardDescription>
          </View>
        </View>
      </CardHeader>
      <CardContent>
        <View className="gap-3">
          <View className="flex-row gap-3">
            <Button className="flex-1" onPress={handlePurchaseCoupon} variant="outline">
              <Icon as={ShoppingCart} className="size-4" />
              <Text>Once-Off Vouchers</Text>
            </Button>
            <Button className="flex-1" onPress={handleCouponHistory} variant="outline">
              <Icon as={History} className="size-4" />
              <Text>Voucher History</Text>
            </Button>
          </View>
          <Button className="w-full" onPress={handleWiFiTopUp} variant="outline">
            <Icon as={Wifi} className="size-4" />
            <Text>Top-Up</Text>
          </Button>
        </View>
      </CardContent>
    </Card>
  );
}
