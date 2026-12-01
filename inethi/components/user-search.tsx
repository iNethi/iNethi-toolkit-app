import React, { useState, useEffect, useContext } from 'react';
import { View, ScrollView } from 'react-native';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Search, User, Check, Loader2, ChevronDown } from 'lucide-react-native';
import { AuthContext } from '@/lib/context';
import { searchUsers } from '@/lib/user';
import { User as UserType } from '@/lib/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';

interface UserSearchProps {
  onUserSelected: (user: UserType | null) => void;
  value: UserType | null;
  placeholder?: string;
  disabled?: boolean;
}

export function UserSearch({
  onUserSelected,
  value,
  placeholder = 'Search users...',
  disabled = false,
}: UserSearchProps) {
  const { token } = useContext(AuthContext);
  const insets = useSafeAreaInsets();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [options, setOptions] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const contentInsets = {
    top: insets.top,
    bottom: Platform.select({ ios: insets.bottom, android: insets.bottom + 24 }),
    left: 12,
    right: 12,
  };

  // Debounced search
  useEffect(() => {
    if (searchQuery.length < 2) {
      setOptions([]);
      return;
    }

    let active = true;
    setLoading(true);

    const timerId = setTimeout(async () => {
      try {
        if (!token) {
          console.error('No authentication token found');
          return;
        }

        const usernameData = await searchUsers(token, searchQuery);
        if (active) {
          setOptions(usernameData);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
        if (active) {
          setErrorMessage('Failed to search users. Please try again.');
          setShowErrorDialog(true);
          setOptions([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, 300); // debounce delay in milliseconds

    return () => {
      clearTimeout(timerId);
      active = false;
    };
  }, [searchQuery, token]);

  // Update search query when value changes
  useEffect(() => {
    if (value) {
      setSearchQuery(value.username);
    } else {
      setSearchQuery('');
    }
  }, [value]);

  const handleSelect = (user: UserType) => {
    onUserSelected(user);
    setIsOpen(false);
    setSearchQuery(user.username);
  };

  const handleInputChange = (text: string) => {
    setSearchQuery(text);
    if (!isOpen) setIsOpen(true);

    // Clear selection if user starts typing
    if (value && text !== value.username) {
      onUserSelected(null);
    }
  };

  const handleClear = () => {
    setSearchQuery('');
    onUserSelected(null);
    setOptions([]);
  };

  const formatUserDisplay = (user: UserType) => {
    const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
    return fullName ? `${user.username} (${fullName})` : user.username;
  };

  return (
    <View className="w-full">
      <View className="gap-2">
        <View className="relative">
          <Input
            placeholder={placeholder}
            value={searchQuery}
            onChangeText={handleInputChange}
            editable={!disabled}
            className="pr-10"
          />
          <View className="absolute right-3 top-1/2 -translate-y-1/2">
            {loading ? (
              <View className="pointer-events-none animate-spin">
                <Icon as={Loader2} className="size-4 text-muted-foreground" />
              </View>
            ) : (
              <Icon as={Search} className="size-4 text-muted-foreground" />
            )}
          </View>
        </View>

        {searchQuery.length > 0 && (
          <Button variant="ghost" size="sm" onPress={handleClear} className="self-end">
            <Text className="text-xs">Clear</Text>
          </Button>
        )}
      </View>

      {/* Search Results */}
      {isOpen && searchQuery.length >= 2 && (
        <Card className="mt-2 border border-border bg-card">
          <CardContent className="p-0">
            <ScrollView className="max-h-48">
              {loading ? (
                <View className="p-4">
                  <View className="flex-row items-center justify-center gap-2">
                    <View className="pointer-events-none animate-spin">
                      <Icon as={Loader2} className="size-4" />
                    </View>
                    <Text className="text-sm text-muted-foreground">Searching...</Text>
                  </View>
                </View>
              ) : options.length === 0 ? (
                <View className="p-4">
                  <Text className="text-center text-sm text-muted-foreground">No users found.</Text>
                </View>
              ) : (
                <View className="p-0">
                  {options.map((user) => (
                    <Button
                      key={user.id}
                      variant="ghost"
                      className="w-full justify-start rounded-none border-b border-border last:border-b-0"
                      onPress={() => handleSelect(user)}>
                      <View className="flex-row items-center gap-3">
                        <View className="rounded-full bg-muted p-1">
                          <Icon as={User} className="size-3 text-muted-foreground" />
                        </View>
                        <View className="flex-1 items-start">
                          <Text className="font-medium">{user.username}</Text>
                          {(user.first_name || user.last_name) && (
                            <Text className="text-xs text-muted-foreground">
                              {user.first_name} {user.last_name}
                            </Text>
                          )}
                        </View>
                        {value?.id === user.id && (
                          <Icon as={Check} className="size-4 text-primary" />
                        )}
                      </View>
                    </Button>
                  ))}
                </View>
              )}
            </ScrollView>
          </CardContent>
        </Card>
      )}

      {/* Selected User Display */}
      {value && (
        <View className="mt-2 rounded-lg bg-muted p-3">
          <View className="flex-row items-center gap-2">
            <View className="rounded-full bg-primary p-1">
              <Icon as={User} className="size-3 text-primary-foreground" />
            </View>
            <View className="flex-1">
              <Text className="font-medium">{value.username}</Text>
              {(value.first_name || value.last_name) && (
                <Text className="text-xs text-muted-foreground">
                  {value.first_name} {value.last_name}
                </Text>
              )}
            </View>
            <Button variant="ghost" size="sm" onPress={() => onUserSelected(null)}>
              <Text className="text-xs">Remove</Text>
            </Button>
          </View>
        </View>
      )}

      {/* Error Dialog */}
      <AlertDialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Error</AlertDialogTitle>
            <AlertDialogDescription>{errorMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Close</Text>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}
