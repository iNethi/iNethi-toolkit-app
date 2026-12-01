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
  createPermanentUser,
  getRadiusDeskUsers,
} from '@/lib/radiusDeskUsers';
import { RadiusDeskInstance } from '@/lib/types';
import Toast from 'react-native-toast-message';
import { Platform } from 'react-native';

export default function CreatePermanentUserPage() {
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
    ...getScreenOptions(colorScheme ?? 'light', 'Create Account'),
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
        // Fetch all instances
        const instancesData = await getRadiusDeskInstances(authCtx.token);

        // Fetch user's existing permanent accounts
        const existingAccounts = await getRadiusDeskUsers(authCtx.token);

        // Get instance IDs where user already has an account
        const existingInstanceIds = new Set(
          existingAccounts.map((account) => account.radius_desk_instance)
        );

        // Filter out instances where user already has an account
        const availableInstances = instancesData.filter(
          (instance) => !existingInstanceIds.has(instance.id)
        );

        setInstances(availableInstances);
      } catch (error: any) {
        console.error('Error fetching instances:', error);
        setError('Failed to load networks. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchInstances();
  }, [authCtx.token]);

  const handleInstanceChange = (option: Option | undefined) => {
    setSelectedInstance(option);
    setError(null);
  };

  const handleCreate = async () => {
    setError(null);

    if (!selectedInstance) {
      setError('Please select a network');
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      setCreating(true);
      await createPermanentUser(authCtx.token!, {
        radius_desk_instance_pk: parseInt(selectedInstance.value),
        password,
        username: username.trim() || undefined,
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
                  <CardTitle className="text-lg text-primary">Create Permanent Account</CardTitle>
                  <CardDescription>
                    Create a permanent user account for a network. You can only have one account per
                    network.
                  </CardDescription>
                </View>
              </View>
            </CardHeader>
            <CardContent>
              <View className="gap-4">
                <View className="gap-2">
                  <Label>Network</Label>
                  {instances.length === 0 ? (
                    <View className="rounded-lg border border-border bg-muted/30 p-4">
                      <Text className="text-center text-sm text-muted-foreground">
                        You already have permanent accounts for all available networks.
                      </Text>
                    </View>
                  ) : (
                    <Select value={selectedInstance} onValueChange={handleInstanceChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a network" />
                      </SelectTrigger>
                      <SelectContent insets={contentInsets} className="w-full">
                        <NativeSelectScrollView>
                          <SelectGroup>
                            <SelectLabel>Available Networks ({instances.length})</SelectLabel>
                            {instances.map((instance) => (
                              <SelectItem
                                key={instance.id}
                                label={instance.name}
                                value={instance.id.toString()}>
                                {instance.name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </NativeSelectScrollView>
                      </SelectContent>
                    </Select>
                  )}
                </View>

                <View className="gap-2">
                  <Label>Username</Label>
                  <Input
                    placeholder="Username for the WiFi network"
                    value={username}
                    onChangeText={setUsername}
                    editable={!creating}
                  />
                </View>

                <View className="gap-2">
                  <Label>Password</Label>
                  <Input
                    placeholder="Password for the WiFi network"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    editable={!creating}
                  />
                </View>

                {error && (
                  <View className="rounded-lg bg-destructive/10 p-3">
                    <Text className="text-sm text-destructive">{error}</Text>
                  </View>
                )}

                <Button
                  className="w-full"
                  onPress={handleCreate}
                  disabled={creating || !selectedInstance || instances.length === 0}>
                  {creating ? (
                    <View className="flex-row items-center gap-2">
                      <View className="pointer-events-none animate-spin">
                        <Icon as={Loader2} className="size-4" />
                      </View>
                      <Text>Creating...</Text>
                    </View>
                  ) : (
                    <Text>Create Account</Text>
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
