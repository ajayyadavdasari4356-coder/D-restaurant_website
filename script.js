// Simple cart functionality using localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let cartCount = document.getElementById('cart-count');
let totalElement = document.getElementById('total');
let cartItemsElement = document.getElementById('cart-items');
let orderSummaryElement = document.getElementById('order-summary');

function updateCartDisplay() {
    if (cartCount) cartCount.textContent = cart.length;
    if (totalElement) {
        let total = cart.reduce((sum, item) => sum + item.price, 0);
        totalElement.textContent = total.toFixed(2);
    }
    if (cartItemsElement) {
        cartItemsElement.innerHTML = '';
        cart.forEach((item, index) => {
            let div = document.createElement('div');
            div.innerHTML = `<p>${item.name} - ₹${item.price.toFixed(2)} <button onclick="removeFromCart(${index})">Remove</button></p>`;
            cartItemsElement.appendChild(div);
        });
    }
    if (orderSummaryElement) {
        orderSummaryElement.innerHTML = '';
        cart.forEach(item => {
            let p = document.createElement('p');
            p.textContent = `${item.name} - ₹${item.price.toFixed(2)}`;
            orderSummaryElement.appendChild(p);
        });
        let totalP = document.createElement('p');
        totalP.textContent = `Total: ₹${cart.reduce((sum, item) => sum + item.price, 0).toFixed(2)}`;
        orderSummaryElement.appendChild(totalP);
    }
}

function addToCart(name, price) {
    cart.push({ name, price });
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    alert(`${name} added to cart!`);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
}

function updateSearchResults(count, query) {
    const results = document.getElementById('search-results');
    if (!results) return;
    if (!query) {
        results.textContent = 'Search for a menu item to see results here.';
    } else if (count === 0) {
        results.textContent = `No items found for "${query}". Try another name.`;
    } else {
        results.textContent = `${count} item${count === 1 ? '' : 's'} found for "${query}".`;
    }
}

function filterMenu(query) {
    const terms = query.trim().toLowerCase();
    const menuCategories = document.querySelectorAll('#menu .menu-category');
    const dishes = Array.from(document.querySelectorAll('#menu .dish'));
    let visibleCount = 0;
    dishes.forEach(dish => {
        const name = dish.dataset.name || dish.querySelector('h4')?.innerText || dish.querySelector('h3')?.innerText || '';
        const match = !terms || name.toLowerCase().includes(terms);
        dish.style.display = match ? 'inline-block' : 'none';
        if (match) visibleCount += 1;
    });
    menuCategories.forEach(category => {
        const visibleDish = Array.from(category.querySelectorAll('.dish')).some(dish => dish.style.display !== 'none');
        category.style.display = visibleDish ? 'block' : 'none';
    });
    updateSearchResults(visibleCount, query);
}

function startVoiceSearch() {
    const searchInput = document.getElementById('menu-search');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert('Voice search is not supported in this browser.');
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.start();

    recognition.addEventListener('result', event => {
        const transcript = event.results[0][0].transcript;
        searchInput.value = transcript;
        filterMenu(transcript);
    });

    recognition.addEventListener('speechend', () => {
        recognition.stop();
    });

    recognition.addEventListener('error', () => {
        alert('Voice recognition failed. Try again.');
    });
}

function updateUPIAmount() {
    const upiAmount = document.getElementById('upi-amount');
    const upiQr = document.getElementById('upi-qr');
    if (upiAmount && upiQr) {
        const total = cart.reduce((sum, item) => sum + item.price, 0);
        upiAmount.textContent = total.toFixed(2);
        const qrData = `upi://pay?pa=9704278736@fam&pn=Delicious%20Bites&am=${total.toFixed(2)}&cu=INR`;
        upiQr.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;
    }
}

function displayOrderHistory() {
    const orderHistory = JSON.parse(localStorage.getItem('orderHistory')) || [];
    const historyDiv = document.getElementById('order-history');
    if (!historyDiv) return;
    if (orderHistory.length === 0) {
        historyDiv.innerHTML = '<p>No orders yet.</p>';
        return;
    }
    historyDiv.innerHTML = orderHistory.map(order => `
        <div class="order">
            <h3>Order ID: ${order.id}</h3>
            <p>Date: ${order.date}</p>
            <p>Items: ${order.items.map(item => `${item.name} (₹${item.price.toFixed(2)})`).join(', ')}</p>
            <p>Total: ₹${order.total.toFixed(2)}</p>
            <p>Payment: ${order.payment}</p>
            <p>Status: ${order.status}</p>
        </div>
    `).join('');
}

document.addEventListener('DOMContentLoaded', function() {
    updateCartDisplay();
    displayOrderHistory();
    
    // Menu search and voice recognition
    const menuSearch = document.getElementById('menu-search');
    const voiceSearchButton = document.getElementById('voice-search');
    if (menuSearch) {
        menuSearch.addEventListener('input', () => filterMenu(menuSearch.value));
    }
    if (voiceSearchButton) {
        voiceSearchButton.addEventListener('click', startVoiceSearch);
    }
    
    // Payment method toggle
    const cardRadio = document.getElementById('card');
    const upiRadio = document.getElementById('upi');
    const cardFields = document.getElementById('card-fields');
    const upiFields = document.getElementById('upi-fields');
    
    if (cardRadio && upiRadio) {
        cardRadio.addEventListener('change', function() {
            if (this.checked) {
                cardFields.style.display = 'block';
                upiFields.style.display = 'none';
                document.getElementById('card-number').required = true;
                document.getElementById('expiry').required = true;
                document.getElementById('cvv').required = true;
                document.getElementById('upi-id').required = false;
            }
        });
        
        upiRadio.addEventListener('change', function() {
            if (this.checked) {
                cardFields.style.display = 'none';
                upiFields.style.display = 'block';
                document.getElementById('card-number').required = false;
                document.getElementById('expiry').required = false;
                document.getElementById('cvv').required = false;
                document.getElementById('mobile').required = true;
                updateUPIAmount();
            }
        });
    }
});

if (document.getElementById('checkout-form')) {
    document.getElementById('checkout-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
        let paymentDetails = '';
        if (paymentMethod === 'card') {
            paymentDetails = `Card: ${document.getElementById('card-number').value}`;
        } else {
            paymentDetails = `UPI: ${document.getElementById('mobile').value}`;
        }
        const orderId = 'ORD' + Date.now();
        const order = {
            id: orderId,
            date: new Date().toLocaleString(),
            items: [...cart],
            total: cart.reduce((sum, item) => sum + item.price, 0),
            payment: paymentDetails,
            status: 'Processing'
        };
        const orderHistory = JSON.parse(localStorage.getItem('orderHistory')) || [];
        orderHistory.push(order);
        localStorage.setItem('orderHistory', JSON.stringify(orderHistory));
        alert(`Order placed successfully! Order ID: ${orderId}\n${paymentDetails}\nThank you for ordering from Delicious Bites.`);
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartDisplay();
        window.location.href = 'orders.html';
    });
}