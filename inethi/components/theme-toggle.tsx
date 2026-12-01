import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { MoonStarIcon, SunIcon } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import * as React from 'react';
import { Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

const THEME_ICONS = {
  light: SunIcon,
  dark: MoonStarIcon,
};

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const rotation = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const handleToggle = () => {
    rotation.value = withSpring(rotation.value + 180, { damping: 15, stiffness: 150 });
    toggleColorScheme();
  };

  const iconElement = <Icon as={THEME_ICONS[colorScheme ?? 'light']} className="size-5" />;

  return (
    <Button
      onPressIn={handleToggle}
      size="icon"
      variant="ghost"
      className={`rounded-full web:mx-4 ${className || ''}`}>
      {Platform.OS === 'web' ? (
        iconElement
      ) : (
        <Animated.View style={animatedStyle}>{iconElement}</Animated.View>
      )}
    </Button>
  );
}
