Proximity: The Local Inventory Scanner

A real-world project to help small, local businesses compete with e-commerce giants by making their in-store inventory discoverable online.

1. The Real-World Problem

We all want to "shop local," but it's incredibly inconvenient. When I need a specific item right now (like a specific battery, a charging cable, or a particular brand of tea), my only reliable option is to search Amazon.

Amazon has a search bar. My local mom-and-pop shop does not.

This project solves this "information gap" by giving small businesses a dead-simple way to put their inventory online, making it searchable for local customers.

2. The Solution

This is a two-part system:

1. The Merchant App (This PoC): A simple mobile app for the business owner. They don't need a computer or a complex POS system. They just:

Scan a product's barcode.

Enter the quantity and price.

Hit "Submit." That's it. The item is now in their public database.

2. The Customer App (Web/Mobile): A simple search website for customers. They type "AA Batteries" and see a list of local stores that have them in stock right now, sorted by distance.

3. Current Status: Proof-of-Concept (PoC)

This repository contains the initial PoC for the Merchant App, built in React Native (Expo).

Functionality: The app successfully requests camera permissions, opens the camera (using expo-camera), and actively scans for real-world barcodes.

Result: Upon a successful scan, it confirms the scan and displays the barcode data.

This proves the core technical challenge—a fast, reliable, and mobile-first scanning system—is 100% viable.

4. Planned Tech Stack

Frontend (Mobile): React Native (Expo) - Chosen for rapid, cross-platform (iOS/Android) development.

Backend: Firebase (Firestore) - Chosen for its real-time database, generous free tier, and easy integration with React Native. A real-time DB is perfect for inventory.

Search/Customer UI: A simple React or Next.js web app that queries the public-facing Firestore collection.

5. Next Steps

The immediate next step is to connect this scanner to a Firebase backend.

Add a "Quantity" and "Price" input field.

On "Submit," take the scannedData + quantity + price and POST it to a Firestore database.

Build the public-facing search page to query that data.

How to Run This PoC

Clone this repository:

git clone [https://github.com/YourUsername/local-inventory-app.git](https://github.com/YourUsername/local-inventory-app.git)


Navigate to the project directory:

cd local-inventory-app/scanner-poc


Install dependencies:

npm install


Run the app:

npx expo start


Scan the QR code with the Expo Go app on your physical iOS or Android device.