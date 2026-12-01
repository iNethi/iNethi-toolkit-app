import { SocialConnections } from '@/components/social-connections';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import * as React from 'react';
import { Pressable, TextInput, View, Alert } from 'react-native';
import { createAndLoginUser, parseApiError } from '@/lib/auth';
import { useContext, useState, useRef } from 'react';
import { AuthContext } from '@/lib/context';
import { UserContext } from '@/lib/userContext';
import { SignUpFormData } from '@/lib/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

interface SignUpFormProps {
  onPressLogin: () => void;
  onAuthenticate: (data: SignUpFormData) => void;
}

export function SignUpForm({ onPressLogin, onAuthenticate }: SignUpFormProps) {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  
  const [imsiFour, setImsiFour] = useState('');
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);

  const authCtx = useContext(AuthContext);
  const userCtx = useContext(UserContext);
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);

  const handleCloseErrorDialog = () => {
    setError(false);
    setErrorMessages([]);
  };

  const handlePhoneInputChange = (input: string) => {
    // Remove all whitespace and non-digit characters
    const strippedInput = input.replace(/\D/g, '');
    setPhone(strippedInput);
  };
  
  const handleImsiFourInputChange = (input: string) => {
    // Remove all whitespace and non-digit characters
    const strippedInput = input.replace(/\D/g, '');
    setImsiFour(strippedInput);
  };

  const handlePressRegister = async () => {
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      Alert.alert('Email Error', 'Please enter a valid email address.');
      return;
    }
    
    if((imsiFour.length < 4)&&(imsiFour.length > 0)){
        Alert.alert('Username Error', 'Needs the last 4 digits '+imsiFour.length+' given');
        return;
    }

    if (username.length < 3) {
      Alert.alert('Username Error', 'Please ensure your username is at least 3 characters.');
      return;
    } else if (firstName.length < 1) {
      Alert.alert('First Name Error', 'Please ensure your first name is filled in.');
      return;
    } else if (lastName.length < 1) {
      Alert.alert('Last Name Error', 'Please ensure your last name is filled in.');
      return;
    } else if (password.length < 5) {
      Alert.alert('Password Error', 'Please ensure your password is at least 5 characters.');
      return;
    } else if (confirmPassword !== password) {
      Alert.alert('Password Error', 'Your passwords do not match.');
      return;
    }

    setErrorMessages([]);
    setError(false);
    setIsLoading(true);

    try {
      const logInData = await createAndLoginUser(
        email || '', // Send an empty string if email is not filled
        password,
        firstName,
        lastName,
        username,
        phone || '',
        imsiFour || ''
      );

      authCtx.authenticate(logInData.token, logInData.refresh_token, logInData.expires_in);

      // Set user context data
      userCtx.setUserFirstName(firstName);
      userCtx.setUserLastName(lastName);
      userCtx.setUserUsername(username);
      userCtx.setUserEmail(email || '');

      onAuthenticate({
        email: email || '',
        username,
        firstName,
        lastName,
        phone: phone || '',
        password,
        confirmPassword,
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      if (error.response && error.response.status === 400) {
        const errors = parseApiError(error);
        setErrorMessages(errors);
        setError(true);
      } else {
        console.error('An unexpected error occurred:', error);
        setErrorMessages(['An unexpected error occurred']);
        setError(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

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
              Create your account
            </CardTitle>
            <CardDescription className="text-center text-foreground sm:text-left">
              Welcome! Please fill in the details to get started.
            </CardDescription>
          </CardHeader>
          <CardContent className="gap-4">
            <View className="gap-4">
              <View className="gap-1">
                <Label htmlFor="email" className="text-base font-semibold text-foreground">
                  Email (Optional)
                </Label>
                <Input
                  id="email"
                  placeholder="m@example.com"
                  placeholderTextColor="#6b7280"
                  keyboardType="email-address"
                  autoComplete="email"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                  editable={!isLoading}
                  className="border-2 border-border bg-background text-foreground"
                />
              </View>
              <View className="gap-1">
                <Label htmlFor="username" className="text-base font-semibold text-foreground">
                  Username
                </Label>
                <Input
                  id="username"
                  placeholder="Enter your username"
                  placeholderTextColor="#6b7280"
                  autoComplete="username"
                  autoCapitalize="none"
                  value={username}
                  onChangeText={setUsername}
                  editable={!isLoading}
                  className="border-2 border-border bg-background text-foreground"
                />
              </View>
              <View className="gap-1">
                <Label htmlFor="firstName" className="text-base font-semibold text-foreground">
                  First Name
                </Label>
                <Input
                  id="firstName"
                  placeholder="Enter your first name"
                  placeholderTextColor="#6b7280"
                  autoComplete="given-name"
                  value={firstName}
                  onChangeText={setFirstName}
                  editable={!isLoading}
                  className="border-2 border-border bg-background text-foreground"
                />
              </View>
              <View className="gap-1">
                <Label htmlFor="lastName" className="text-base font-semibold text-foreground">
                  Last Name
                </Label>
                <Input
                  id="lastName"
                  placeholder="Enter your last name"
                  placeholderTextColor="#6b7280"
                  autoComplete="family-name"
                  value={lastName}
                  onChangeText={setLastName}
                  editable={!isLoading}
                  className="border-2 border-border bg-background text-foreground"
                />
              </View>
              <View className="gap-1">
                <Label htmlFor="phone" className="text-base font-semibold text-foreground">
                  Phone (Optional)
                </Label>
                <Input
                  id="phone"
                  placeholder="Example: 0835550132"
                  placeholderTextColor="#6b7280"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={handlePhoneInputChange}
                  editable={!isLoading}
                  maxLength={10}  
                  className="border-2 border-border bg-background text-foreground"
                />
              </View>           
              <View className="gap-1">
                <Label htmlFor="imsiFour" className="text-base font-semibold text-foreground">
                  Last 4 Digits of IMSI (Optional) 
                </Label>
                <Input
                  id="imsiFour"
                  placeholder="Example: 0251"
                  placeholderTextColor="#6b7280"
                  keyboardType="phone-pad"
                  value={imsiFour}
                  onChangeText={handleImsiFourInputChange}
                  editable={!isLoading}
                  maxLength={4} 
                  className="border-2 border-border bg-background text-foreground"
                />
              </View>            
              <View className="gap-1">
                <Label htmlFor="password" className="text-base font-semibold text-foreground">
                  Password
                </Label>
                <View className="relative">
                    <Input
                        id="password"
                        secureTextEntry={!showPassword}
                        placeholder="Enter your password"
                        placeholderTextColor="#6b7280"
                        value={password}
                        onChangeText={setPassword}
                        editable={!isLoading}
                        className="border-2 border-border bg-background text-foreground"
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
                {/*<Input
                  id="password"
                  secureTextEntry={!showPassword}
                  placeholder="Enter your password"
                  placeholderTextColor="#6b7280"
                  value={password}
                  onChangeText={setPassword}
                  editable={!isLoading}
                  className="border-2 border-border bg-background text-foreground"
                />*/}
              </View>
              <View className="gap-1">
                <Label
                  htmlFor="confirmPassword"
                  className="text-base font-semibold text-foreground">
                  Confirm Password
                </Label>
                <View className="relative">
                    <Input
                        id="confirmPassword"
                        secureTextEntry={!showConfirm}
                        placeholder="Confirm your password"
                        placeholderTextColor="#6b7280"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        editable={!isLoading}
                        className="border-2 border-border bg-background text-foreground"
                    />
                                    
                    <TouchableOpacity
                        onPress={() => setShowConfirm(!showConfirm)}
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                        disabled={isLoading}
                      >
                        <Ionicons
                          name={showConfirm ? "eye-off" : "eye"}
                          size={22}
                          color="#6b7280"
                        />
                    </TouchableOpacity>
                </View>
                {/*<Input
                  id="confirmPassword"
                  secureTextEntry
                  placeholder="Confirm your password"
                  placeholderTextColor="#6b7280"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  editable={!isLoading}
                  className="border-2 border-border bg-background text-foreground"
                />*/}
              </View>
              <Button className="w-full" onPress={handlePressRegister} disabled={isLoading}>
                <Text>{isLoading ? 'Creating account...' : 'Create Account'}</Text>
              </Button>
            </View>
            <Text className="text-center text-sm text-foreground">
              Already have an account?{' '}
              <Text 
                onPress={onPressLogin}
                className="text-center text-sm text-highlight underline underline-offset-2"
              >
                Sign in
              </Text>
            </Text>
          </CardContent>
        </Card>
      </View>
    </KeyboardAwareScrollView>
  );
}
