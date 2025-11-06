import React, { useState, useEffect } from 'react';
    import { Text, View, StyleSheet, Button, Alert } from 'react-native';
    import { CameraView, useCameraPermissions } from 'expo-camera';

    export default function App() {
      // This is the new, correct way to get permissions
      const [permission, requestPermission] = useCameraPermissions();
      const [scanned, setScanned] = useState(false);
      const [scannedData, setScannedData] = useState(null);

      // 1. Check if permissions are still loading
      if (!permission) {
        return <View />;
      }

      // 2. Check if permissions are not granted
      if (!permission.granted) {
        // Ask for permission
        return (
          <View style={styles.permissionContainer}>
            <Text style={{ textAlign: 'center', fontSize: 16, margin: 20 }}>
              We need your permission to use the camera
            </Text>
            <Button onPress={requestPermission} title="Grant Permission" />
          </View>
        );
      }

      // 3. Handle the scan event
      const handleBarCodeScanned = ({ type, data }) => {
        setScanned(true);
        setScannedData(data);
        Alert.alert(
          'Scan Successful!',
          `Barcode type ${type} with data ${data} has been scanned!`
        );
      };

      // 4. Render the UI (if permissions are granted)
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Local Inventory Scanner PoC</Text>
          <Text style={styles.instructions}>Scan a product's barcode</Text>

          <View style={styles.scannerContainer}>
            <CameraView
              style={StyleSheet.absoluteFillObject}
              onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
              barcodeScannerSettings={{
                // This tells it to scan for all common barcode types
                barcodeTypes: [
                  "qr", 
                  "ean13", 
                  "ean8", 
                  "codabar", 
                  "code39", 
                  "code93", 
                  "code128", 
                  "datamatrix", 
                  "itf14", 
                  "pdf417", 
                  "upc_e"
                ],
              }}
            />
          </View>

          {scanned && (
            <Button 
              title={'Tap to Scan Again'} 
              onPress={() => {
                setScanned(false);
                setScannedData(null);
              }} 
            />
          )}
          {scannedData && (
             <Text style={styles.dataText}>Scanned Data: {scannedData}</Text>
          )}
        </View>
      );
    }

    // Styles
    const styles = StyleSheet.create({
      container: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        padding: 10,
      },
      permissionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
      },
      title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
      },
      instructions: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
      },
      scannerContainer: {
        width: '90%',
        height: 300,
        borderRadius: 10,
        overflow: 'hidden',
        marginBottom: 20,
      },
      dataText: {
        fontSize: 16,
        marginTop: 20,
        padding: 10,
        backgroundColor: 'white',
        borderRadius: 5,
      }
    });
    