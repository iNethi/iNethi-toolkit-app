import React, { useState } from 'react';
import { View, StyleSheet, Platform, Alert, Modal, StatusBar } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { X, Camera, CameraOff } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface QRScannerProps {
  visible: boolean;
  onQRCodeScanned: (data: string) => void;
  onClose: () => void;
}

export function QRScanner({ visible, onQRCodeScanned, onClose }: QRScannerProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const insets = useSafeAreaInsets();

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;

    setScanned(true);

    // Validate that the scanned data looks like a wallet address
    // Basic validation - wallet addresses are typically long alphanumeric strings
    if (data && data.length > 20 && /^[a-zA-Z0-9]+$/.test(data)) {
      onQRCodeScanned(data);
      onClose();
    } else {
      Alert.alert(
        'Invalid QR Code',
        'The scanned QR code does not appear to contain a valid wallet address.',
        [
          {
            text: 'Try Again',
            onPress: () => setScanned(false),
          },
          {
            text: 'Cancel',
            onPress: onClose,
          },
        ]
      );
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}>
      <StatusBar hidden />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Text className="text-lg font-semibold">
            {!permission ? 'QR Scanner' : !permission.granted ? 'QR Scanner' : 'Scan QR Code'}
          </Text>
          <Button variant="ghost" size="icon" onPress={onClose} className="bg-red-500">
            <Icon as={X} className="size-6" />
          </Button>
        </View>

        {!permission ? (
          // Camera permissions are still loading
          <View style={styles.centerContent}>
            <Text>Loading camera permissions...</Text>
          </View>
        ) : !permission.granted ? (
          // Camera permissions are not granted yet
          <View style={styles.centerContent}>
            <View style={styles.permissionContent}>
              <Icon as={CameraOff} className="mb-4 size-16 text-muted-foreground" />
              <Text className="mb-2 text-lg font-semibold">Camera Permission Required</Text>
              <Text className="mb-6 text-center text-muted-foreground">
                We need access to your camera to scan QR codes for wallet addresses.
              </Text>
              <Button onPress={requestPermission} className="w-full">
                <View className="flex-row items-center gap-2">
                  <Icon as={Camera} className="size-4" />
                  <Text>Grant Camera Permission</Text>
                </View>
              </Button>
            </View>
          </View>
        ) : (
          // Camera is ready, show scanner
          <>
            <View style={styles.cameraContainer}>
              <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{
                  barcodeTypes: ['qr'],
                }}
                onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
              />

              {/* Overlay with scanning frame */}
              <View style={styles.overlay}>
                <View style={styles.scanFrame}>
                  <View style={[styles.corner, styles.topLeft]} />
                  <View style={[styles.corner, styles.topRight]} />
                  <View style={[styles.corner, styles.bottomLeft]} />
                  <View style={[styles.corner, styles.bottomRight]} />
                </View>
              </View>
            </View>

            <View style={styles.footer}>
              <Text className="text-center text-muted-foreground">
                Position the QR code within the frame to scan
              </Text>
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  permissionContent: {
    alignItems: 'center',
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#2a4d7f',
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  footer: {
    paddingHorizontal: 32,
    paddingVertical: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
});
