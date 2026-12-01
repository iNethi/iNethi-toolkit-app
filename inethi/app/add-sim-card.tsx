import React, { useState, useContext } from 'react';
import { View, ScrollView, SafeAreaView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Animated from 'react-native-reanimated';
import { screenFadeInUp, nativeEntering } from '@/lib/animations';
import { getScreenOptions } from '@/lib/theme';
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
import { Wifi, LogOut, Loader2 } from 'lucide-react-native';
import { AuthContext } from '@/lib/context';
import { WalletContext } from '@/lib/walletContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'nativewind';
import { ThemeToggle } from '@/components/theme-toggle';
import {
  getRadiusDeskInstances,
  addSimCard,
  getRadiusDeskUsers,
} from '@/lib/radiusDeskUsers';
import { RadiusDeskInstance } from '@/lib/types';
import Toast from 'react-native-toast-message';
import { Platform } from 'react-native';

export default function AddSimCardPage() {
  const { colorScheme } = useColorScheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const authCtx = useContext(AuthContext);
  const walletCtx = useContext(WalletContext);

  const [instances, setInstances] = useState<RadiusDeskInstance[]>([]);
  const [selectedInstance, setSelectedInstance] = useState<Option | undefined>();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  
  const [imsiFour, setImsiFour] = useState('');

  const contentInsets = {
    top: insets.top,
    bottom: Platform.select({ ios: insets.bottom, android: insets.bottom + 24 }),
    left: 12,
    right: 12,
  };

  const handleLogout = () => {
    authCtx.logout();
    walletCtx.logout();
    router.replace('/login');
  };

  const screenOpts = {
    ...getScreenOptions(colorScheme ?? 'light', 'Add SIM Card'),
    headerRight: () => (
      <View className="flex-row items-center gap-2">
        <ThemeToggle />
        <Button variant="ghost" size="icon" onPress={handleLogout} className="rounded-full">
          <Icon as={LogOut} className="size-5" />
        </Button>
      </View>
    ),
  };

  React.useEffect(() => {
    const fetchInstances = async () => {
      if (!authCtx.token) return;

      setLoading(true);
      try {
        
      } catch (error: any) {
        console.error('Error fetching instances:', error);
        setError('Failed to load try section. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchInstances();
  }, [authCtx.token]);


  const handleAdd = async () => {
    setError(null);
    
    // Optional: Show loading toast
    Toast.show({
        type: 'info',
        text1: 'Processing',
        text2: 'Adding SIM card...',
        visibilityTime: 1000,
    });
        
    try {
      setCreating(true);
      await addSimCard(authCtx.token!, {
        imsi_four: imsiFour,
        message  : imsiFour
      });

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Account created successfully!',
      });

      router.back();
    } catch (err: any) {
      const errorMessage = err?.response?.data?.error || err?.message || 'Failed to create account';
      setError(errorMessage);
    } finally {
      setCreating(false);
    }
  };
  
  const handleImsiFourInputChange = (input: string) => {
    // Remove all whitespace and non-digit characters
    const strippedInput = input.replace(/\D/g, '');
    setImsiFour(strippedInput);
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1">
        <Stack.Screen options={screenOpts} />
        <View className="flex-1 items-center justify-center">
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1">
      <Stack.Screen options={screenOpts} />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top,
          paddingBottom: insets.bottom + 20,
        }}>
        <Animated.View className="flex-1 gap-6 p-4" entering={nativeEntering(screenFadeInUp)}>
          <Card className="w-full border-border/0 bg-card shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
            <CardHeader>
              <View className="flex-row items-center gap-3">
                <View className="rounded-full bg-primary/10 p-2">
                  <Icon as={Wifi} className="size-6 text-primary" />
                </View>
                <View className="flex-1">
                  <CardTitle className="text-lg text-primary">Add SIM Card</CardTitle>
                  <CardDescription>
                    Supply the last 4 digits of your IMSI (SIM Card) to automatically link the SIM card with your account.
                  </CardDescription>
                </View>
              </View>
            </CardHeader>
            <CardContent>
              <View className="gap-4">
       
                <View className="gap-2">
                  <Label>Last 4 Digits of IMSI</Label>
                  <Input
                      id="imsiFour"
                      placeholder="Example: 0251"
                      placeholderTextColor="#6b7280"
                      keyboardType="phone-pad"
                      value={imsiFour}
                      onChangeText={handleImsiFourInputChange}
                      editable={!creating}
                      maxLength={4} 
                      className="border-2 border-border bg-background text-foreground"
                    />
                </View>

                {error && (
                  <View className="rounded-lg bg-destructive/10 p-3">
                    <Text className="text-sm text-destructive">{error}</Text>
                  </View>
                )}

                <Button
                  className="w-full"
                  onPress={handleAdd}
                  disabled={creating || !imsiFour || imsiFour.length < 4}>
                  {creating ? (
                    <View className="flex-row items-center gap-2">
                      <View className="pointer-events-none animate-spin">
                        <Icon as={Loader2} className="size-4" />
                      </View>
                      <Text>Creating...</Text>
                    </View>
                  ) : (
                    <Text>Add SIM Card</Text>
                  )}
                </Button>
              </View>
            </CardContent>
          </Card>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
