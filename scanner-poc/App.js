import React, { useState, useEffect } from 'react';
import { 
  Text, 
  View, 
  StyleSheet, 
  Button, 
  Alert, 
  TextInput, 
  Platform, 
  ActivityIndicator, 
  SafeAreaView, 
  TouchableOpacity 
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

// FIREBASE IMPORTS
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, setDoc, doc } from "firebase/firestore";
// --- NEW SECURE KEY IMPORTS ---
// This imports the keys from your .env file
import { 
  FIREBASE_API_KEY, 
  FIREBASE_AUTH_DOMAIN, 
  FIREBASE_PROJECT_ID,
  FIREBASE_STORAGE_BUCKET,
  FIREBASE_MESSAGING_SENDER_ID,
  FIREBASE_APP_ID,
  BARCODE_API_KEY 
} from '@env';
// --- END OF NEW IMPORTS ---

// -----------------------------------------------------------------
// BUILD THE CONFIG OBJECTS FROM SECURE IMPORTS
// -----------------------------------------------------------------
const firebaseConfig = {
  apiKey: FIREBASE_API_KEY,
  authDomain: FIREBASE_AUTH_DOMAIN,
  projectId: FIREBASE_PROJECT_ID,
  storageBucket: FIREBASE_STORAGE_BUCKET,
  messagingSenderId: FIREBASE_MESSAGING_SENDER_ID,
  appId: FIREBASE_APP_ID
};

// We just assign the imported key to a new constant
// (The variable BARCODE_API_KEY is now available to the whole file)
// -----------------------------------------------------------------

// AUTH IMPORTS
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  onAuthStateChanged 
} from "firebase/auth";

// -----------------------------------------------------------------
// PASTE YOUR FIREBASE CONFIG OBJECT HERE
// -----------------------------------------------------------------

// -----------------------------------------------------------------

// -----------------------------------------------------------------
// PASTE YOUR NEW BARCODE API KEY HERE
// -----------------------------------------------------------------

// -----------------------------------------------------------------


// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
// -----------------------------------------------------------------


// This is the Scanner component
function ScannerComponent({ user }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [barcode, setBarcode] = useState(null);
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false); // For "Save" button
  const [isLookingUp, setIsLookingUp] = useState(false);

  useEffect(() => {
    if (!permission) requestPermission();
  }, [permission, requestPermission]);

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>We need your permission to use the camera</Text>
        <Button onPress={requestPermission} title="Grant Permission" />
      </View>
    );
  }

  // *** THIS IS THE NEW, UPGRADED API FUNCTION ***
  const handleBarCodeScanned = async ({ type, data }) => {
    setScanned(true);
    setBarcode(data);
    setIsLookingUp(true); 

    if (BARCODE_API_KEY === "YOUR_API_KEY_HERE") {
      Alert.alert('API Key Missing', 'Please paste your API key into App.js');
      setIsLookingUp(false);
      return;
    }

    try {
      // 1. Call the new barcodelookup.com API
      const response = await fetch(`https://api.barcodelookup.com/v3/products?barcode=${data}&key=${BARCODE_API_KEY}`);
      const json = await response.json();

      // 2. Check if the product was found
      // This API has a different structure
      if (json.products && json.products.length > 0) {
        // Product FOUND!
        const foundName = json.products[0].title;
        setProductName(foundName); // Auto-fill the product name
        Alert.alert('Product Found!', `Name: ${foundName}\n\nPlease enter your store's price.`);
      } else {
        // Product NOT found in the database
        Alert.alert('Product Not Found', 'This item is not in the public database. Please enter the name manually.');
      }
    } catch (error) {
      console.error("Error fetching product data:", error);
      Alert.alert('API Error', 'Could not look up product. Please enter the name manually.');
    } finally {
      setIsLookingUp(false); // Hide the "Looking up..." spinner
    }
  };

  const handleSubmit = async () => {
    // ... (This function is identical to the last version, no changes)
    if (!barcode || !productName || !price) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }
    setLoading(true); 
    try {
      const docRef = await addDoc(collection(db, "products"), {
        barcode: barcode,
        productName: productName,
        price: parseFloat(price), 
        addedOn: new Date(),
        store_id: user.uid
      });
      Alert.alert('Success!', `Product added!`);
      resetForm();
    } catch (e) {
      console.error("Error adding document: ", e);
      Alert.alert('Error', 'Could not save product.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    // ... (This function is identical to the last version, no changes)
    setScanned(false);
    setBarcode(null);
    setProductName('');
    setPrice('');
  };

  // This function decides what to show on the screen
  const renderContent = () => {
    // ... (This function is identical to the last version, no changes)
    if (!scanned) {
      return (
        <View style={styles.scannerContainer}>
          <CameraView
            style={StyleSheet.absoluteFillObject}
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            barcodeScannerSettings={{ barcodeTypes: ["qr", "ean13", "ean8", "code128"] }}
          />
        </View>
      );
    }
    if (isLookingUp) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007bff" />
          <Text style={styles.loadingText}>Looking up barcode: {barcode}...</Text>
        </View>
      );
    }
    return (
      <View style={styles.formContainer}>
        <Text style={styles.label}>Barcode:</Text>
        <TextInput style={styles.input} value={barcode} editable={false} />
        <Text style={styles.label}>Product Name:</Text>
        <TextInput 
          style={styles.input} 
          placeholder="e.g., 'Parle-G Biscuit'" 
          value={productName}
          onChangeText={setProductName} 
        />
        <Text style={styles.label}>Price (₹):</Text>
        <TextInput 
          style={styles.input} 
          placeholder="e.g., '10.00'" 
          value={price} 
          onChangeText={setPrice} 
          keyboardType="numeric" 
        />
        {loading ? (
          <ActivityIndicator size="large" color="#007bff" />
        ) : (
          <View style={styles.buttonGroup}>
            <Button title="Save Product" onPress={handleSubmit} />
            <Button title="Scan Another" onPress={resetForm} color="#cc5500" />
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.scannerAppContainer}>
      {renderContent()}
    </View>
  );
}


// This is our Login/Register component (No changes)
function AuthComponent() {
  // ... (This entire component is identical to the last version)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [storeName, setStoreName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!storeName) {
      setError('Please enter a store name.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      await setDoc(doc(db, "stores", user.uid), {
        name: storeName,
        email: email,
        createdOn: new Date()
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.authContainer}>
      <Text style={styles.title}>{isRegistering ? 'Register Your Store' : 'Merchant Login'}</Text>
      {isRegistering && (
        <TextInput
          style={styles.input}
          placeholder="Your Store Name"
          value={storeName}
          onChangeText={setStoreName}
          autoCapitalize="words"
        />
      )}
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      {loading ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : (
        <View style={styles.buttonGroup}>
          <Button 
            title={isRegistering ? 'Register' : 'Login'} 
            onPress={isRegistering ? handleRegister : handleLogin} 
          />
          <TouchableOpacity onPress={() => setIsRegistering(!isRegistering)}>
            <Text style={styles.toggleText}>
              {isRegistering ? 'Already have an account? Login' : 'New store? Register here'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}


// Main App component (No changes)
export default function App() {
  // ... (This entire component is identical to the last version)
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (initializing) {
        setInitializing(false);
      }
    });
    return unsubscribe;
  }, [initializing]);

  if (initializing) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {user ? (
        <>
          <Text style={styles.welcomeText}>Welcome, {user.email}</Text>
          <ScannerComponent user={user} />
          <Button title="Sign Out" onPress={() => auth.signOut()} color="#cc5500" />
        </>
      ) : (
        <AuthComponent />
      )}
    </SafeAreaView>
  );
}


// --- All the Styles ---
const styles = StyleSheet.create({
  // ... (All styles are identical to the last version)
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    padding: 20,
    paddingTop: Platform.OS === 'android' ? 50 : 20,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionText: {
    textAlign: 'center', 
    fontSize: 16, 
    margin: 20
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 10,
  },
  scannerAppContainer: {
    flex: 1,
    marginTop: 10,
  },
  scannerContainer: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
  },
  loadingContainer: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#333'
  },
  formContainer: {
    width: '100%',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 5,
    color: '#333',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
  },
  buttonGroup: {
    marginTop: 10,
    gap: 10,
  },
  authContainer: {
    width: '100%',
    justifyContent: 'center',
  },
  toggleText: {
    color: '#007bff',
    textAlign: 'center',
    marginTop: 15,
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 10,
  }
});