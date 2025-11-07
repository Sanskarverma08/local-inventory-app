Proximo: A Multi-Merchant Local Inventory Platform

Proximo is a complete, end-to-end platform that solves a major real-world problem: local store inventory is invisible online.

While e-commerce giants like Amazon provide real-time search, local kirana stores, pharmacies, and electronics shops have no simple way to show customers what they have in stock. Proximo fixes this.

This project is a multi-tenant system with two main parts:

A React Native Merchant App: A mobile app for store owners to register, log in, and easily scan their products to build a digital inventory.

A Customer Web App: A public-facing website where customers can browse a directory of local stores and search their specific inventory in real-time.

1. The Merchant App (scanner-poc)

A cross-platform (iOS/Android) app built with React Native (Expo).

Features:

Secure Authentication: Merchants can create a secure account (Email/Password) or log in. This is powered by Firebase Auth.

Store Registration: On signup, a new store document is created in the Firestore database, linking the merchant's user ID to their "Store Name."

Rapid Barcode Scanning: Uses expo-camera to create a fast, native scanning experience.

Professional API Integration (Auto-Fill):

When a barcode is scanned, the app calls the barcodelookup.com API to find the product.

If found, the "Product Name" field is auto-filled, saving the merchant time.

Hybrid Fallback: If the product is a local item and not in the global database, the app correctly handles the "Not Found" case and allows for manual entry.

Cloud Sync: The final product (with store_id, product name, and price) is saved to the products collection in Firestore.

2. The Customer Web App (customer-web)

A fast, responsive website built with HTML, CSS, and vanilla JavaScript.

Features:

Store Directory (index.html): The homepage queries the stores collection in Firestore and displays a list of all registered merchants.

Dynamic Store Pages (store.html):

Clicking a store passes its unique ID (store_id) via a URL parameter.

The store page queries the products collection in Firestore for all documents where("store_id", "==", storeId).

Real-Time Search: A live search bar filters the store's inventory by product name or barcode, all client-side.

Deployment: The website is deployed and live on Firebase Hosting.

Technical Stack

Mobile App: React Native (Expo)

Website: HTML5, CSS3, Vanilla JavaScript

Backend & Database: Firebase (Auth, Firestore, Hosting)

Third-Party APIs: barcodelookup.com (for product data)

How to Run This Project

1. Run the Customer Web App

Navigate to the customer-web folder.

Add your firebaseConfig object to the top of app.js and store.js.

Open index.html in your browser.

(This project is also deployed live at [YOUR FIREBASE URL])

2. Run the Merchant Mobile App

Navigate to the scanner-poc folder.

Run npm install.

Add your firebaseConfig keys and your barcodelookup.com API key to App.js.

Run npx expo start -c and scan the QR code with the Expo Go app.