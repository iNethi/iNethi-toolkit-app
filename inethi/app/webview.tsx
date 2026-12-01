import React, { useEffect } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Loader2 } from 'lucide-react-native';

export default function WebViewPage() {
  const { colorScheme } = useColorScheme();
  const params = useLocalSearchParams();
  const { url, name } = params;

  useEffect(() => {
    if (!url) {
      console.error('No URL provided to WebView');
    }
  }, [url]);

  const renderLoading = () => {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <View className="flex-row items-center gap-2">
          <View className="animate-spin">
            <Icon as={Loader2} className="size-6 text-muted-foreground" />
          </View>
          <Text className="text-muted-foreground">Loading...</Text>
        </View>
      </View>
    );
  };

  if (!url) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text className="text-muted-foreground">No URL provided</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title: (name as string) || 'Service',
          headerStyle: {
            backgroundColor: colorScheme === 'dark' ? '#000' : '#fff',
          },
          headerTintColor: colorScheme === 'dark' ? '#fff' : '#000',
        }}
      />
      <WebView
        source={{ uri: url as string }}
        startInLoadingState
        renderLoading={renderLoading}
        className="flex-1"
        style={{ backgroundColor: 'transparent' }}
      />
    </View>
  );
}
