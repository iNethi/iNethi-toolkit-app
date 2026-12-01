import React from 'react';
import { View } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { Globe, WifiOff, MapPin } from 'lucide-react-native';
import { cn } from '@/lib/utils';
import { Service } from '@/lib/types';
import { ServiceItemComponent } from './service-item-component';

interface ServicesComponentProps {
  services: Service[];
  type: 'Global' | 'Local';
  onPressService: (service: Service) => void;
  onPressServiceDetails?: (service: Service) => void;
  loading?: boolean;
}

export function ServicesComponent({
  services,
  type,
  onPressService,
  onPressServiceDetails,
  loading = false,
}: ServicesComponentProps) {
  const getTypeConfig = () => {
    return type === 'Global'
      ? {
          icon: Globe,
          description: 'Global services available to all users',
          iconBg: 'bg-highlight/10',
          iconColor: 'text-highlight',
          titleColor: 'text-highlight',
        }
      : {
          icon: MapPin,
          description: 'Local services for your region',
          iconBg: 'bg-emerald-500/10',
          iconColor: 'text-emerald-600 dark:text-emerald-400',
          titleColor: 'text-emerald-600 dark:text-emerald-400',
        };
  };

  const typeConfig = getTypeConfig();

  // Show skeleton loading when loading
  if (loading) {
    return (
      <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
        <CardHeader>
          <View className="flex-row items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <View className="flex-1">
              <Skeleton className="mb-1 h-6 w-32" />
              <Skeleton className="h-4 w-48" />
            </View>
          </View>
        </CardHeader>
        <CardContent className="p-0">
          {[1, 2, 3].map((index) => (
            <View key={index} className="px-4 py-2">
              <Card className="border border-border bg-card shadow-none">
                <CardHeader className="pb-2">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-3">
                      <Skeleton className="h-9 w-9 rounded-full" />
                      <View className="flex-1">
                        <Skeleton className="mb-1 h-5 w-24" />
                        <Skeleton className="mb-1 h-4 w-16" />
                      </View>
                    </View>
                    <Skeleton className="h-8 w-8 rounded" />
                  </View>
                </CardHeader>
                <CardContent className="pt-0">
                  <Skeleton className="h-4 w-32" />
                </CardContent>
              </Card>
            </View>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!services || services.length === 0) {
    return (
      <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
        <CardHeader>
          <View className="flex-row items-center gap-3">
            <View className={cn('rounded-full p-2', typeConfig.iconBg)}>
              <Icon as={typeConfig.icon} className={cn('size-6', typeConfig.iconColor)} />
            </View>
            <View>
              <CardTitle className={cn('text-lg', typeConfig.titleColor)}>
                {type} Services
              </CardTitle>
              <CardDescription>{typeConfig.description}</CardDescription>
            </View>
          </View>
        </CardHeader>
        <CardContent>
          <Text className="py-4 text-center text-sm text-muted-foreground">
            No services available at the moment.
          </Text>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
      <CardHeader>
        <View className="flex-row items-center gap-3">
          <View className={cn('rounded-full p-2', typeConfig.iconBg)}>
            <Icon as={typeConfig.icon} className={cn('size-6', typeConfig.iconColor)} />
          </View>
          <View>
            <CardTitle className={cn('text-lg', typeConfig.titleColor)}>{type} Services</CardTitle>
            <CardDescription>{typeConfig.description}</CardDescription>
          </View>
        </View>
      </CardHeader>
      <CardContent className="p-0">
        {services.map((service) => (
          <ServiceItemComponent
            key={service.id}
            service={service}
            onPressService={onPressService}
          />
        ))}
      </CardContent>
    </Card>
  );
}
