import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import * as React from 'react';
import { Pressable, type TextInputInstance, View, Alert } from 'react-native';
import { loginUser } from '@/lib/auth';
import { useContext } from 'react';
import { AuthContext } from '@/lib/context';
import { SignInFormData } from '@/lib/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useState, useRef } from "react";
import { TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

interface SignInFormProps {
  onPressRegister: () => void;
  onAuthenticate: (data: SignInFormData) => void;
}

export function SignInForm({ onPressRegister, onAuthenticate }: SignInFormProps) {
  const insets = useSafeAreaInsets();
  const passwordInputRef = React.useRef<TextInputInstance>(null);
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const authCtx = useContext(AuthContext);
  
  const [showPassword, setShowPassword] = useState(false);

  function onUsernameSubmitEditing() {
    passwordInputRef.current?.focus();
  }

  async function onSubmit() {
    if (username.length < 1) {
      Alert.alert('Username Error', 'Please ensure your username is filled in');
      return;
    } else if (password.length < 1) {
      Alert.alert('Password Error', 'Please ensure your password is filled in');
      return;
    }

    try {
      setIsLoading(true);
      const logInData = await loginUser(username.trim(), password);
      console.log(logInData);
      authCtx.authenticate(logInData.token, logInData.refresh_token, logInData.expires_in);
      onAuthenticate({ username: username.trim(), password });
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Authentication Failed', 'Invalid username and password combination.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
       <KeyboardAwareScrollView
          className="flex-1 px-4 pt-4"
          enableOnAndroid={true}       // <-- MOET HIER WEES VIR EXPO GO ANDROID
          enableAutomaticScroll={true} // <-- Dwing die skerm om te skuif na die aktiewe insetsel
          extraScrollHeight={50}       // <-- Gee ekstra spasie bo die sleutelbord (in pixels)
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingTop: insets.top,
            paddingBottom: insets.bottom + 60, // Bietjie ekstra spasie onder
          }}
          showsVerticalScrollIndicator={false}
      >
      <View className="gap-6">
        <Card className="border-0 bg-card shadow-none">
          <CardHeader>
            <CardTitle className="text-center text-xl text-foreground sm:text-left">
              Sign in
            </CardTitle>
            <CardDescription className="text-center text-foreground sm:text-left">
              Welcome back! Please sign in to continue
            </CardDescription>
          </CardHeader>
          <CardContent className="gap-6">
            <View className="gap-6">
              <View className="gap-1.5">
                <Label htmlFor="username" className="text-base font-semibold text-foreground">
                  Username
                </Label>
                <Input
                  id="username"
                  placeholder="Enter your username"
                  placeholderTextColor="#6b7280"
                  autoComplete="username"
                  textContentType="username" // 
                  autoCapitalize="none"
                  value={username}
                  onChangeText={setUsername}
                  onSubmitEditing={onUsernameSubmitEditing}
                  returnKeyType="next"
                  submitBehavior="submit"
                  editable={!isLoading}
                  className="border-2 border-border bg-background text-foreground"
                />
              </View>
              <View className="gap-1.5">
                <View className="flex-row items-center">
                  <Label htmlFor="password" className="text-base font-semibold text-foreground">
                    Password
                  </Label>
                  {/* <Button
                    variant="link"
                    size="sm"
                    className="ml-auto h-4 px-1 py-0 web:h-fit sm:h-4"
                    onPress={() => {
                      // TODO: Navigate to forgot password screen
                    }}>
                    <Text className="font-normal leading-4">Forgot your password?</Text>
                  </Button> */}
                </View>
                <View className="relative">
                    <Input
                        ref={passwordInputRef}
                        id="password"
                        secureTextEntry={!showPassword}
                        placeholder="Enter your password"
                        placeholderTextColor="#6b7280"
                        value={password}
                        onChangeText={setPassword}
                        
                        autoComplete="password"       
                        textContentType="password"    
                        importantForAutofill="yes"    
                        
                        returnKeyType="send"
                        onSubmitEditing={onSubmit}
                        editable={!isLoading}
                        className="border-2 border-border bg-background text-foreground pr-12"
                    />
                                    
                    <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                        disabled={isLoading}
                      >
                        <Ionicons
                          name={showPassword ? "eye-off" : "eye"}
                          size={22}
                          color="#6b7280"
                        />
                    </TouchableOpacity>
                </View>
              </View>
              <Button className="w-full" onPress={onSubmit} disabled={isLoading}>
                <Text>{isLoading ? 'Signing in...' : 'Continue'}</Text>
              </Button>
            </View>
            <Text className="text-center text-sm text-foreground">
              Don't have an account?{' '}
              <Text 
                onPress={onPressRegister}
                className="text-center text-sm text-highlight underline underline-offset-2"
              >
                Sign up
              </Text>
            </Text>
          </CardContent>
        </Card>
      </View>
    </KeyboardAwareScrollView>
  );
}
