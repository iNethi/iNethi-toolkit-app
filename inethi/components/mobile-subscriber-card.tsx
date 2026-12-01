import React from 'react';
import { View, Pressable } from 'react-native';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Smartphone, ChevronRight, Calendar, Hash, Signal } from 'lucide-react-native';
import { OCSMapping } from '@/lib/types';

interface MobileSubscriberCardProps {
  mapping: OCSMapping;
  onPress: (mapping: OCSMapping) => void;
}

export function MobileSubscriberCard({ mapping, onPress }: MobileSubscriberCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const maskIMSI = (imsi: string) => {
    if (imsi.length >= 6) {
      return `${imsi.substring(0, 3)}***${imsi.substring(imsi.length - 3)}`;
    }
    return imsi;
  };

  return (
    <Pressable onPress={() => onPress(mapping)}>
      <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
        <CardHeader>
          <View className="flex-row items-center gap-3">
            <View className="rounded-full bg-emerald-500/10 p-2.5">
              <Icon as={Smartphone} className="size-6 text-emerald-600 dark:text-emerald-400" />
            </View>
            <View className="flex-1">
              <CardTitle className="text-base text-foreground">
                {mapping.ocs_instance.name}
              </CardTitle>
              <Text className="text-sm text-muted-foreground">{maskIMSI(mapping.imsi)}</Text>
            </View>
            <Icon as={ChevronRight} className="size-5 text-muted-foreground" />
          </View>
        </CardHeader>
        <CardContent>
          <View className="flex-row flex-wrap gap-4">
            <View className="flex-row items-center gap-1.5">
              <Icon as={Signal} className="size-3.5 text-muted-foreground" />
              <Text className="text-xs text-muted-foreground">ID: {mapping.service_id}</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Icon as={Calendar} className="size-3.5 text-muted-foreground" />
              <Text className="text-xs text-muted-foreground">
                {formatDate(mapping.created_at)}
              </Text>
            </View>
          </View>
        </CardContent>
      </Card>
    </Pressable>
  );
}
