// -----------------------------------------------------------------
// PASTE YOUR FIREBASE CONFIG OBJECT HERE
// -----------------------------------------------------------------
// This is the SAME config from your App.js file
const firebaseConfig = {
  apiKey: "AIzaSyChG3OSEu82HnlMe5Q91GG0Itjl0DUFyuQ",
  authDomain: "proximity-inventory.firebaseapp.com",
  projectId: "proximity-inventory",
  storageBucket: "proximity-inventory.firebasestorage.app",
  messagingSenderId: "179580044241",
  appId: "1:179580044241:web:1a0fb4af5b6977d17716f0",
  measurementId: "G-1Y3H9N0SH9"
};
// -----------------------------------------------------------------

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const storesCollection = db.collection("stores");

// Get references to our HTML elements
const storeList = document.getElementById('store-list');
const loadingIndicator = document.getElementById('loading-indicator');

// Runs as soon as the page loads
window.onload = async () => {
  try {
    loadingIndicator.style.display = 'block';
    
    // Get all documents from the "stores" collection
    const snapshot = await storesCollection.get();
    
    if (snapshot.empty) {
      storeList.innerHTML = '<p>No stores have registered yet.</p>';
      loadingIndicator.style.display = 'none';
      return;
    }

    // Loop through each store and create a card
    snapshot.forEach(doc => {
      const store = doc.data();
      const storeId = doc.id; // This is the user.uid!

      const card = document.createElement('a'); // Make the whole card a link
      
      // This is the link to our new store.html page.
      // We pass the store's ID in the URL
      card.href = `store.html?id=${storeId}`; 
      
      card.className = 'store-card';
      
      card.innerHTML = `
        <article>
          <h3 class="store-name">${store.name}</h3>
          <p class="store-email">${store.email}</p>
        </article>
      `;
      storeList.appendChild(card);
    });

    loadingIndicator.style.display = 'none';

  } catch (error) {
    console.error("Error fetching stores: ", error);
    loadingIndicator.innerHTML = `<article style="background-color: #ffcccc; color: #a00;">Error fetching data.</article>`;
  }
};