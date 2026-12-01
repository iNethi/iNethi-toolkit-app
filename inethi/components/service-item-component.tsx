import React from 'react';
import { View, Pressable } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { ExternalLink, School, Gamepad2, Settings } from 'lucide-react-native';
import { cn } from '@/lib/utils';
import { Service } from '@/lib/types';
import Animated from 'react-native-reanimated';
import { useAnimatedPress } from '@/lib/animations';

interface ServiceItemComponentProps {
  service: Service;
  onPressService: (service: Service) => void;
}

export function ServiceItemComponent({ service, onPressService }: ServiceItemComponentProps) {
  const { animatedStyle, onPressIn, onPressOut } = useAnimatedPress(0.98);

  const getServiceConfig = (type: Service['type']) => {
    switch (type) {
      case 'entertainment':
        return {
          icon: Gamepad2,
          label: 'Entertainment',
          iconBg: 'bg-purple-500/10',
          iconColor: 'text-purple-600 dark:text-purple-400',
        };
      case 'learning':
        return {
          icon: School,
          label: 'Learning',
          iconBg: 'bg-emerald-500/10',
          iconColor: 'text-emerald-600 dark:text-emerald-400',
        };
      case 'utility':
        return {
          icon: Settings,
          label: 'Utility',
          iconBg: 'bg-highlight/10',
          iconColor: 'text-highlight',
        };
      default:
        return {
          icon: Settings,
          label: 'Service',
          iconBg: 'bg-primary/10',
          iconColor: 'text-primary',
        };
    }
  };

  const config = getServiceConfig(service.type);

  return (
    <Animated.View style={animatedStyle} className="px-4 py-2">
      <Pressable onPressIn={onPressIn} onPressOut={onPressOut}>
        <Card className="border border-border bg-card shadow-none">
          <CardHeader className="pb-2">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 flex-row items-center gap-3">
                <View className={cn('rounded-full p-2', config.iconBg)}>
                  <Icon as={config.icon} className={cn('size-5', config.iconColor)} />
                </View>
                <View className="flex-1">
                  <CardTitle className="text-base font-semibold">{service.name}</CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    {config.label}
                  </CardDescription>
                </View>
              </View>
              <View className="ml-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={() => onPressService(service)}
                  className="h-8 w-8 rounded-full p-0">
                  <Icon as={ExternalLink} className="size-4 text-primary" />
                </Button>
              </View>
            </View>
          </CardHeader>
          <CardContent className="pt-0">
            <Text className="text-sm text-muted-foreground">{service.description}</Text>
          </CardContent>
        </Card>
      </Pressable>
    </Animated.View>
  );
}
