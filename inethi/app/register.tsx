import { SafeAreaView, View } from 'react-native';
import { SignUpForm } from '@/components/sign-up-form';
import { Stack, useRouter } from 'expo-router';
import { useContext } from 'react';
import { AuthContext } from '@/lib/context';
import { SignUpFormData } from '@/lib/types';
import { useColorScheme } from 'nativewind';
import { ThemeToggle } from '@/components/theme-toggle';
import Animated from 'react-native-reanimated';
import { screenFadeIn, nativeEntering } from '@/lib/animations';
import { getScreenOptions } from '@/lib/theme';

export default function RegisterPage() {
  const { colorScheme } = useColorScheme();
  const router = useRouter();
  const authCtx = useContext(AuthContext);

  const handlePressLogin = () => {
    router.replace('/login');
  };

  const handleAuthenticate = (data: SignUpFormData) => {
    // Navigate to the main app after successful registration
    router.replace('/');
  };

  const screenOpts = {
    ...getScreenOptions(colorScheme ?? 'light', ''),
    headerRight: () => <ThemeToggle />,
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen options={screenOpts} />
      <Animated.View className="flex-1 justify-center p-4" entering={nativeEntering(screenFadeIn)}>
        <SignUpForm onPressLogin={handlePressLogin} onAuthenticate={handleAuthenticate} />
      </Animated.View>
    </SafeAreaView>
  );
}
