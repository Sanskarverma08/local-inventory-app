// -----------------------------------------------------------------
// PASTE YOUR FIREBASE CONFIG OBJECT HERE
// -----------------------------------------------------------------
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
const productsCollection = db.collection("products");
const storesCollection = db.collection("stores");

// Get references to our HTML elements
const searchBar = document.getElementById('search-bar');
const resultsList = document.getElementById('results-list');
const loadingIndicator = document.getElementById('loading-indicator');
const storeNameTitle = document.getElementById('store-name-title');

let allProducts = []; // This will hold all our products

// --- This is the main function ---
// It runs as soon as the page loads
window.onload = async () => {
  try {
    // 1. Get the Store ID from the URL (e.g., ?id=... )
    const urlParams = new URLSearchParams(window.location.search);
    const storeId = urlParams.get('id');

    if (!storeId) {
      document.body.innerHTML = '<h1>Error: No Store ID provided</h1>';
      return;
    }

    // 2. Fetch the Store's details to display its name
    const storeDoc = await storesCollection.doc(storeId).get();
    if (storeDoc.exists) {
      storeNameTitle.innerText = storeDoc.data().name + " - Inventory";
    } else {
      storeNameTitle.innerText = "Store Not Found";
    }

    // 3. Fetch all products *where* the 'store_id' matches
    // This is the most important query!
    const snapshot = await productsCollection.where("store_id", "==", storeId).get();

    // 4. Loop and store products
    snapshot.forEach(doc => {
      allProducts.push({
        id: doc.id,
        ...doc.data()
      });
    });

    // 5. Hide loading and display products
    loadingIndicator.style.display = 'none';
    renderProducts(allProducts);

  } catch (error) {
    console.error("Error fetching products: ", error);
    loadingIndicator.innerHTML = `<article style="background-color: #ffcccc; color: #a00;">Error fetching data.</article>`;
  }
};

// --- This function displays products on the page ---
function renderProducts(productsToRender) {
  // Clear any old results
  resultsList.innerHTML = '';

  if (productsToRender.length === 0) {
    resultsList.innerHTML = '<p>This store has not added any products yet.</p>';
    return;
  }

  // Loop through the products and create an HTML card for each one
  productsToRender.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card';
    
    // Use 'toFixed(2)' to make sure prices like 10 look like 10.00
    const price = product.price ? product.price.toFixed(2) : '0.00';

    card.innerHTML = `
      <h3 class="product-name">${product.productName}</h3>
      <p class="price">₹${price}</p>
      <p class="barcode">Barcode: ${product.barcode}</p>
    `;
    
    // Add the new card to the results list
    resultsList.appendChild(card);
  });
}

// --- This function runs every time you type in the search bar ---
searchBar.addEventListener('input', (e) => {
  const searchTerm = e.target.value.toLowerCase();

  // Filter the 'allProducts' array
  const filteredProducts = allProducts.filter(product => {
    // Check if the search term is in the product name OR the barcode
    return product.productName.toLowerCase().includes(searchTerm) ||
           product.barcode.includes(searchTerm);
  });

  // Re-render the list with only the filtered products
  renderProducts(filteredProducts);
});