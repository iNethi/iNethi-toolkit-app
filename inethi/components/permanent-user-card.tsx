import React from 'react';
import { View, Pressable } from 'react-native';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Wifi, ChevronRight, Calendar, User } from 'lucide-react-native';
import { RadiusDeskUser } from '@/lib/types';
import Animated from 'react-native-reanimated';
import { useAnimatedPress } from '@/lib/animations';

interface PermanentUserCardProps {
  user: RadiusDeskUser;
  onPress: (user: RadiusDeskUser) => void;
}

export function PermanentUserCard({ user, onPress }: PermanentUserCardProps) {
  const { animatedStyle, onPressIn, onPressOut } = useAnimatedPress(0.98);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable onPress={() => onPress(user)} onPressIn={onPressIn} onPressOut={onPressOut}>
        <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
          <CardHeader>
            <View className="flex-row items-center gap-3">
              <View className="rounded-full bg-primary/10 p-2.5">
                <Icon as={Wifi} className="size-6 text-primary" />
              </View>
              <View className="flex-1">
                <CardTitle className="text-base text-foreground">
                  {user.radius_desk_instance_name}
                </CardTitle>
                <View className="mt-1 flex-row items-center gap-1.5">
                  <Icon as={User} className="size-3 text-muted-foreground" />
                  <Text className="text-sm text-muted-foreground">{user.username}</Text>
                </View>
              </View>
              <Icon as={ChevronRight} className="size-5 text-muted-foreground" />
            </View>
          </CardHeader>
          <CardContent>
            <View className="flex-row items-center gap-1.5">
              <Icon as={Calendar} className="size-3.5 text-muted-foreground" />
              <Text className="text-xs text-muted-foreground">
                Created {formatDate(user.created_at)}
              </Text>
            </View>
          </CardContent>
        </Card>
      </Pressable>
    </Animated.View>
  );
}
