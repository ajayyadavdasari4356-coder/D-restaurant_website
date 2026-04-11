// Simple cart functionality using localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let cartCount = document.getElementById('cart-count');
let totalElement = document.getElementById('total');
let cartItemsElement = document.getElementById('cart-items');
let orderSummaryElement = document.getElementById('order-summary');
let upiPaymentConfirmed = false;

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

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<p>${message}</p>`;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('visible'));
    setTimeout(() => {
        toast.classList.remove('visible');
        toast.addEventListener('transitionend', () => toast.remove(), { once: true });
    }, 3000);
}

function bumpCartCount() {
    if (!cartCount) return;
    cartCount.classList.add('bump');
    cartCount.addEventListener('animationend', () => cartCount.classList.remove('bump'), { once: true });
}

function addToCart(name, price) {
    cart.push({ name, price });
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    bumpCartCount();
    showToast(`${name} added to cart`);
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

function initializeHeroSlider() {
    const track = document.querySelector('.slider-track');
    if (!track) return;
    const slides = Array.from(track.querySelectorAll('.slide'));
    if (slides.length === 0) return;
    let currentIndex = 0;

    function updateSlidePosition() {
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
    }

    slides.forEach(slide => {
        slide.addEventListener('click', () => {
            openHeroSlide(slide.dataset.image, slide.dataset.title);
        });
    });

    updateSlidePosition();
    setInterval(() => {
        currentIndex = (currentIndex + 1) % slides.length;
        updateSlidePosition();
    }, 4500);
}

function openHeroSlide(src, title) {
    const modal = document.getElementById('image-modal');
    const modalImg = document.getElementById('modal-img');
    const modalTitle = document.getElementById('modal-title');
    if (!modal || !modalImg || !modalTitle) return;
    modalImg.src = src;
    modalImg.alt = title;
    modalTitle.textContent = title;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
}

function closeImageModal() {
    const modal = document.getElementById('image-modal');
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
}

function updateUPIAmount() {
    const upiAmount = document.getElementById('upi-amount');
    const upiQr = document.getElementById('upi-qr');
    if (upiAmount && upiQr) {
        const total = cart.reduce((sum, item) => sum + item.price, 0);
        upiAmount.textContent = total.toFixed(2);
        const qrData = `upi://pay?pa=9704278736@fam&pn=Delicious%20Bites&am=${total.toFixed(2)}&cu=INR`;
        upiQr.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;
        updateUPILinks(total);
    }
}

function getUPILink(app, amount) {
    const base = `pa=9704278736@fam&pn=Delicious%20Bites&am=${amount.toFixed(2)}&cu=INR`;
    switch (app) {
        case 'gpay':
            return `tez://upi/pay?${base}`;
        case 'phonepe':
            return `phonepe://upi/pay?${base}`;
        case 'paytm':
            return `paytmmp://pay?${base}`;
        default:
            return `upi://pay?${base}`;
    }
}

function updateUPILinks(amount) {
    const gpayLink = document.getElementById('gpay-link');
    const phonepeLink = document.getElementById('phonepe-link');
    const paytmLink = document.getElementById('paytm-link');
    if (gpayLink) gpayLink.href = getUPILink('gpay', amount);
    if (phonepeLink) phonepeLink.href = getUPILink('phonepe', amount);
    if (paytmLink) paytmLink.href = getUPILink('paytm', amount);
}

function isCheckoutDetailsComplete() {
    const fields = ['name', 'address', 'phone', 'email', 'mobile'];
    return fields.every(id => {
        const field = document.getElementById(id);
        return field && field.value.trim() !== '';
    });
}

function toggleUPIAppVisibility() {
    const selectedPayment = document.querySelector('input[name="payment"]:checked');
    const upiAppLinks = document.querySelector('.upi-app-links');
    const confirmPaymentButton = document.getElementById('confirm-payment');
    const paymentNotice = document.getElementById('payment-notice');
    if (!upiAppLinks || !confirmPaymentButton || !paymentNotice) return;

    if (selectedPayment && selectedPayment.value === 'upi') {
        const detailsComplete = isCheckoutDetailsComplete();
        if (detailsComplete) {
            upiAppLinks.style.display = 'flex';
            confirmPaymentButton.style.display = 'inline-block';
            paymentNotice.style.display = 'block';
            paymentNotice.innerHTML = '<p>UPI apps are visible. Tap one to pay, then confirm payment.</p>';
            updateUPIAmount();
        } else {
            upiAppLinks.style.display = 'none';
            confirmPaymentButton.style.display = 'none';
            paymentNotice.style.display = 'block';
            paymentNotice.innerHTML = '<p>Enter delivery details and your UPI mobile number to show the payment app buttons.</p>';
        }
    } else {
        upiAppLinks.style.display = 'none';
        confirmPaymentButton.style.display = 'none';
        paymentNotice.style.display = 'none';
    }
}

function showNotification(message, type = 'info') {
    const notice = document.getElementById('payment-notice') || document.getElementById('upi-notification');
    if (!notice) return;
    notice.textContent = message;
    notice.className = `payment-notice ${type}`;
}

function setFrontNotificationFromLastOrder() {
    const lastOrder = JSON.parse(localStorage.getItem('lastOrderNotification') || 'null');
    const notice = document.getElementById('upi-notification');
    const paymentCard = document.getElementById('payment-notification');
    if (notice) {
        if (lastOrder) {
            notice.innerHTML = `<strong>${lastOrder.title}</strong><p>${lastOrder.message}</p>`;
            notice.className = `payment-notice ${lastOrder.type}`;
        } else {
            notice.innerHTML = `<p>Use Google Pay, PhonePe, or Paytm for instant UPI checkout.</p>`;
            notice.className = 'payment-notice info';
        }
    }
    if (paymentCard) {
        if (lastOrder) {
            paymentCard.innerHTML = `<strong>${lastOrder.title}</strong><br><p>${lastOrder.message}</p>`;
            paymentCard.className = `payment-status-card ${lastOrder.type}`;
        } else {
            paymentCard.innerHTML = `<p>No recent payments. Make a payment to see status here.</p>`;
            paymentCard.className = 'payment-status-card info';
        }
    }
}

function collectOrderFormData() {
    const nameEl = document.getElementById('name');
    const addressEl = document.getElementById('address');
    const phoneEl = document.getElementById('phone');
    const emailEl = document.getElementById('email');
    if (!nameEl || !addressEl || !phoneEl || !emailEl) return null;
    if (!nameEl.value || !addressEl.value || !phoneEl.value || !emailEl.value) return null;
    return {
        name: nameEl.value,
        address: addressEl.value,
        phone: phoneEl.value,
        email: emailEl.value
    };
}

function placeOrder(paymentMethod, paymentDetails) {
    if (!cart.length) {
        alert('Your cart is empty. Add items before placing an order.');
        return;
    }
    const customer = collectOrderFormData();
    if (!customer) {
        alert('Please fill in your delivery details before placing the order.');
        return;
    }
    const orderId = 'ORD' + Date.now();
    const order = {
        id: orderId,
        date: new Date().toLocaleString(),
        customer,
        items: [...cart],
        total: cart.reduce((sum, item) => sum + item.price, 0),
        payment: paymentDetails,
        status: paymentMethod === 'upi' ? 'Confirmed' : 'Processing'
    };
    const orderHistory = JSON.parse(localStorage.getItem('orderHistory')) || [];
    orderHistory.push(order);
    localStorage.setItem('orderHistory', JSON.stringify(orderHistory));
    localStorage.setItem('lastOrderNotification', JSON.stringify({
        title: 'Payment received',
        message: `Your order ${orderId} has been confirmed and will be prepared shortly.`,
        type: 'success'
    }));
    alert(`Order placed successfully! Order ID: ${orderId}\n${paymentDetails}\nThank you for ordering from Delicious Bites.`);
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    window.location.href = 'orders.html';
}

function simulateUPIPayment() {
    const amount = cart.reduce((sum, item) => sum + item.price, 0);
    if (!amount) {
        showNotification('Add items to cart before paying with UPI.', 'error');
        return;
    }
    const selectedPayment = document.querySelector('input[name="payment"]:checked');
    if (!selectedPayment || selectedPayment.value !== 'upi') {
        showNotification('Select UPI payment before confirming.', 'error');
        return;
    }
    const customer = collectOrderFormData();
    if (!customer) {
        showNotification('Fill in delivery details before confirming UPI payment.', 'error');
        return;
    }
    upiPaymentConfirmed = true;
    const mobile = document.getElementById('mobile')?.value || 'UPI payment';
    const paymentDetails = `UPI: ${mobile}`;
    document.getElementById('confirm-payment').disabled = true;
    document.getElementById('confirm-payment').textContent = 'Payment received';
    showNotification(`Payment of ₹${amount.toFixed(2)} received. Your order is being placed automatically.`, 'success');
    placeOrder('upi', paymentDetails);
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
    if (!document.getElementById('toast-container')) {
        const toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        document.body.appendChild(toastContainer);
    }
    updateCartDisplay();
    displayOrderHistory();
    initializeHeroSlider();
    
    const imageModal = document.getElementById('image-modal');
    if (imageModal) {
        imageModal.addEventListener('click', event => {
            if (event.target === imageModal || event.target.classList.contains('modal-close')) {
                closeImageModal();
            }
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                closeImageModal();
            }
        });
    }
    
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
                document.getElementById('mobile').required = false;
                toggleUPIAppVisibility();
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
                toggleUPIAppVisibility();
            }
        });
    }

    const detailInputs = ['name', 'address', 'phone', 'email', 'mobile'];
    detailInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', toggleUPIAppVisibility);
        }
    });

    const confirmPaymentButton = document.getElementById('confirm-payment');
    if (confirmPaymentButton) {
        confirmPaymentButton.addEventListener('click', simulateUPIPayment);
    }

    toggleUPIAppVisibility();
    setFrontNotificationFromLastOrder();
});

if (document.getElementById('checkout-form')) {
    document.getElementById('checkout-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const paymentMethodElement = document.querySelector('input[name="payment"]:checked');
        if (!paymentMethodElement) {
            alert('Please choose a payment method.');
            return;
        }
        const paymentMethod = paymentMethodElement.value;
        if (paymentMethod === 'upi' && !upiPaymentConfirmed) {
            alert('Please complete your UPI payment and tap "I have paid" before placing the order.');
            return;
        }
        let paymentDetails = '';
        if (paymentMethod === 'card') {
            paymentDetails = `Card: ${document.getElementById('card-number').value}`;
        } else {
            paymentDetails = `UPI: ${document.getElementById('mobile').value}`;
        }
        placeOrder(paymentMethod, paymentDetails);
    });
}
