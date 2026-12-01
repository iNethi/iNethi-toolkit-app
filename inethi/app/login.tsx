import { SafeAreaView, View } from 'react-native';
import { SignInForm } from '@/components/sign-in-form';
import { Stack, useRouter } from 'expo-router';
import { useContext } from 'react';
import { AuthContext } from '@/lib/context';
import { SignInFormData } from '@/lib/types';
import { ThemeToggle } from '@/components/theme-toggle';
import { useColorScheme } from 'nativewind';
import Animated from 'react-native-reanimated';
import { screenFadeIn, nativeEntering } from '@/lib/animations';
import { getScreenOptions } from '@/lib/theme';

export default function LoginPage() {
  const { colorScheme } = useColorScheme();

  const router = useRouter();
  const authCtx = useContext(AuthContext);

  const handlePressRegister = () => {
    router.replace('/register');
  };
  
  const handleAuthenticate = (data: SignInFormData) => {
    // Navigate to the main app after successful authentication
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
        <SignInForm onPressRegister={handlePressRegister} onAuthenticate={handleAuthenticate} />
      </Animated.View>
    </SafeAreaView>
  );
}
