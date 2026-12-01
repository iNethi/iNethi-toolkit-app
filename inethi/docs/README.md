# Documentation

## Tech Stack

- **Framework**: Expo with React Native
- **Language**: TypeScript
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **UI Components**: React Native Reusables
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Storage**: AsyncStorage
- **Navigation**: Expo Router

## Authentication Flow

1. **Login**: Users can sign in with username and password
2. **Registration**: New users can create accounts with full profile information
3. **Token Management**: Automatic token refresh and persistence
4. **Protected Routes**: Authentication state determines navigation

## Wallet Functionality

### Features

- **Wallet Creation**: Create new cryptocurrency wallets with custom names
- **Balance Checking**: View current wallet balance
- **Wallet Details**: Display wallet address, name, and token information
- **QR Code**: Generate QR codes for wallet addresses
- **Token Operations**: Send tokens to other addresses or usernames

## Development

- **Type Checking**: `npx tsc --noEmit`

## Environment Variables

- `EXPO_PUBLIC_BACKEND_URL`: Backend API base URL
