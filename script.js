// ================= J'DORE HOME APPLIANCES - GROUP PROJECT
// Group Members: Jamie-Lee Foreman (2203352), Aafiyah Walker (2202260) and Kristen Barham (2202368)


let cart = [];

// ================= SAFE CART LOADING =================
function loadCart() {
    const saved = localStorage.getItem('cart');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
                cart = parsed;
            } else {
                cart = [];
            }
        } catch (e) {
            console.error("Corrupted cart data. Resetting...");
            cart = [];
        }
    }
}
loadCart();

// ================= TOAST NOTIFICATION =================
function showToast(msg, color = "#2e7d32") {
    const toast = document.createElement('div');
    toast.textContent = msg;
    toast.style.cssText = `
        position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
        background: ${color}; color: white; padding: 1rem 2.5rem; border-radius: 12px;
        font-weight: bold; z-index: 9999; box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        font-size: 1.1rem; min-width: 200px; text-align: center;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ================= UPDATE CART BADGE =================
function updateCartBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll('.cart-badge').forEach(badge => {
        badge.textContent = totalItems;
        badge.style.display = totalItems > 0 ? 'inline-block' : 'none';
    });
}

// Question 2d: Each Product should have an 'add to cart' button
// ================= ADD TO CART BUTTONS =================
function attachAddToCartButtons() {
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.onclick = function () {
            const item = {
                id: this.dataset.id,
                name: this.dataset.name,
                price: Number(this.dataset.price),
                quantity: 1
            };

            const existing = cart.find(x => x.id === item.id);
            if (existing) {
                existing.quantity++;
                showToast(`${item.name} quantity updated!`, "#1976d2");
            } else {
                cart.push(item);
                showToast(`${item.name} added to cart!`, "#2e7d32");
            }

            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartBadge();
        };
    });
}

//Question 3a: Create a shopping cart page that lists the item's name, price etc
// ================= RENDER CART PAGE =================
function renderCart() {
    const tbody = document.getElementById('cart-items');
    const grandTotalEl = document.getElementById('grand-total');
    if (!tbody) return;

    if (cart.length === 0) {
        document.getElementById('cart-container').innerHTML = `
            <p style="text-align:center;padding:5rem;color:#777;font-size:1.4rem;">
                Your cart is empty. <a href="products.html" style="color:#8B4513;">Continue Shopping</a>
            </p>`;
        if (grandTotalEl) grandTotalEl.textContent = "0.00";
        return;
    }

    let html = "";
    let grandTotal = 0;

    cart.forEach((item, index) => {
        const subtotal = item.price * item.quantity;
        const discount = subtotal * 0.10;
        const tax = (subtotal - discount) * 0.165;
        const total = subtotal - discount + tax;
        grandTotal += total;

        html += `<tr>
            <td>${item.name}</td>
            <td>$${item.price.toFixed(2)}</td>
            <td><input type="number" min="1" value="${item.quantity}" class="qty-input" data-index="${index}"></td>
            <td>$${subtotal.toFixed(2)}</td>
            <td>-$${discount.toFixed(2)}</td>
            <td>+$${tax.toFixed(2)}</td>
            <td><strong>$${total.toFixed(2)}</strong></td>
            <td><button class="remove-btn" data-index="${index}">Remove</button></td>
        </tr>`;
    });

    tbody.innerHTML = html;
    if (grandTotalEl) grandTotalEl.textContent = grandTotal.toFixed(2);

    // Quantity update
    document.querySelectorAll('.qty-input').forEach(input => {
        input.onchange = function () {
            const idx = this.dataset.index;
            const qty = Math.max(1, parseInt(this.value) || 1);
            cart[idx].quantity = qty;
            localStorage.setItem('cart', JSON.stringify(cart));
            renderCart();
            updateCartBadge();
        };
    });

    // Question 3b: Allow users to remove items from cart
    // Remove item
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.onclick = function () {
            const idx = this.dataset.index;
            const itemName = cart[idx].name;
            cart.splice(idx, 1);
            localStorage.setItem('cart', JSON.stringify(cart));
            renderCart();
            updateCartBadge();
            showToast(`${itemName} removed from cart`);
        };
    });
}

//Question 3d: Clear all items from shopping cart
// ================= CLEAR CART =================
function clearCart() {
    if (confirm("Are you sure you want to clear your cart?")) {
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
        updateCartBadge();
        showToast("Cart cleared");
    }
}

//Question 4a: Show summary of the shopping cart
// ================= RENDER CHECKOUT SUMMARY =================
function renderCheckout() {
    const tbody = document.getElementById('checkout-items');
    const totalEl = document.getElementById('checkout-total');
    const paymentInput = document.getElementById('payment-amount');
    if (!tbody) return;

    if (cart.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:3rem;color:#999;">Cart is empty</td></tr>`;
        if (totalEl) totalEl.textContent = "0.00";
        return;
    }

    let html = "";
    let grandTotal = 0;

    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        const discount = subtotal * 0.10;
        const tax = (subtotal - discount) * 0.165;
        const total = subtotal - discount + tax;
        grandTotal += total;

        html += `<tr>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>$${item.price.toFixed(2)}</td>
            <td>$${subtotal.toFixed(2)}</td>
            <td>-$${discount.toFixed(2)}</td>
            <td>+$${tax.toFixed(2)}</td>
            <td><strong>$${total.toFixed(2)}</strong></td>
        </tr>`;
    });

    tbody.innerHTML = html;
    const totalStr = grandTotal.toFixed(2);
    if (totalEl) totalEl.textContent = totalStr;
    if (paymentInput) paymentInput.value = totalStr;
}

// Question 4b,c: Allow the user to enter their shipping details, then generate invoice
// ================= RENDER INVOICE PAGE =================
function renderInvoicePage() {
    const container = document.getElementById('invoice-content');
    if (!container) return;

    const invoice = JSON.parse(localStorage.getItem('lastInvoice'));
    if (!invoice) {
        container.innerHTML = `<p style="text-align:center;padding:5rem;color:#999;font-size:1.4rem;">
            No invoice found. Please complete a purchase first.
        </p>`;
        return;
    }

    let itemsHtml = "";
    invoice.items.forEach(item => {
        const subtotal = item.price * item.quantity;
        const discount = subtotal * 0.10;
        const tax = (subtotal - discount) * 0.165;
        const total = subtotal - discount + tax;

        itemsHtml += `<tr>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>$${item.price.toFixed(2)}</td>
            <td>$${subtotal.toFixed(2)}</td>
            <td>-$${discount.toFixed(2)}</td>
            <td>+$${tax.toFixed(2)}</td>
            <td><strong>$${total.toFixed(2)}</strong></td>
        </tr>`;
    });

    container.innerHTML = `
        <div style="text-align:center;margin-bottom:3rem;">
            <h1>Thank You For Shopping With J'dore!</h1>
            <p style="font-size:1.3rem;color:#666;">Your official invoice</p>
        </div>
        <div class="invoice-details">
            <p><strong>Invoice ID:</strong> #${invoice.id}</p>
            <p><strong>Date:</strong> ${invoice.date} | <strong>Time:</strong> ${invoice.time}</p>
            <p><strong>Customer:</strong> ${invoice.shipping.name}</p>
            <p><strong>Address:</strong> ${invoice.shipping.address}</p>
            <p><strong>Phone:</strong> ${invoice.shipping.phone}</p>
        </div>
        <table class="invoice-table" style="width:100%;margin:2rem 0;">
            <thead><tr>
                <th>Item</th><th>Qty</th><th>Price</th><th>Subtotal</th>
                <th>Discount (10%)</th><th>Tax (16.5%)</th><th>Total</th>
            </tr></thead>
            <tbody>${itemsHtml}</tbody>
            <tfoot>
                <tr class="total-row">
                    <td colspan="6"><strong>GRAND TOTAL:</strong></td>
                    <td><strong>$${Number(invoice.total).toFixed(2)}</strong></td>
                </tr>
            </tfoot>
        </table>
        <div style="text-align: center; margin-top: 3rem; color: #2e7d32; font-size: 1.6rem; font-weight: bold;">
            Payment Received - Thank You!
        </div>
    `;
}

//Question 1b: Login Page: i, ii, iii: visitors can login and their credentials validated
// ================= LOGIN SYSTEM =================
function handleLogin(e) {
    e.preventDefault();
    const trn = document.getElementById('trn').value.trim();
    const password = document.getElementById('password').value;

    if (!trn || !password) {
        document.getElementById('login-error').textContent = "Please fill in all fields";
        return;
    }

    const users = JSON.parse(localStorage.getItem('RegistrationData') || '[]');
    const user = users.find(u => u.trn === trn && u.password === password);

    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        showToast("Login successful! Welcome back", "#2e7d32");
        setTimeout(() => location.href = 'products.html', 1000);
    } else {
        document.getElementById('login-error').textContent = "Invalid TRN or Password";
    }
}

// Questions 1ai-v: Users can register and all fields are validated
// ================= REGISTER SYSTEM =================
function handleRegister(e) {
    e.preventDefault();
    const user = {
        name: document.getElementById('name').value.trim(),
        trn: document.getElementById('trn').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        gender: document.getElementById('gender').value,
        dob: document.getElementById('dob').value,
        password: document.getElementById('password').value,
        invoices: []
    };

    if (!user.name || !user.trn || !user.password) {
        showToast("Please fill all required fields", "#d32f2f");
        return;
    }

    let users = JSON.parse(localStorage.getItem('RegistrationData') || '[]');
    if (users.some(u => u.trn === user.trn)) {
        showToast("TRN already registered!", "#d32f2f");
        return;
    }

    users.push(user);
    localStorage.setItem('RegistrationData', JSON.stringify(users));
    showToast("Registration successful! Please log in.", "#2e7d32");
    setTimeout(() => location.href = 'index.html', 1500); 
    }

// Question 5a, b: Invoice details after user checks oout
// ================= CHECKOUT PAYMENT =================
function handleCheckout(e) {
    e.preventDefault();

    if (cart.length === 0) {
        showToast("Your cart is empty!", "#d32f2f");
        return;
    }

    const grandTotal = Number(cart.reduce((sum, item) => {
        const subtotal = item.price * item.quantity;
        const discount = subtotal * 0.10;
        const tax = (subtotal - discount) * 0.165;
        return sum + (subtotal - discount + tax);
    }, 0).toFixed(2));

    const paid = Number(document.getElementById('payment-amount').value);

    if (isNaN(paid) || Math.abs(paid - grandTotal) > 0.01) {
        showToast(`Please enter exactly $${grandTotal.toFixed(2)}`, "#d32f2f");
        return;
    }

    const invoice = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}),
        items: JSON.parse(JSON.stringify(cart)),
        shipping: {
            name: document.getElementById('shipping-name').value,
            address: document.getElementById('shipping-address').value,
            phone: document.getElementById('shipping-phone').value
        },
        total: grandTotal
    };

    // Save invoice to user's account
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        let users = JSON.parse(localStorage.getItem('RegistrationData') || '[]');
        const userIdx = users.findIndex(u => u.trn === currentUser.trn);
        if (userIdx !== -1) {
            if (!users[userIdx].invoices) users[userIdx].invoices = [];
            users[userIdx].invoices.push(invoice);
            localStorage.setItem('RegistrationData', JSON.stringify(users));
            localStorage.setItem('currentUser', JSON.stringify(users[userIdx]));
        }
    }

    localStorage.setItem('lastInvoice', JSON.stringify(invoice));
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));

    showToast("Payment Successful! Generating invoice...", "#2e7d32");
    setTimeout(() => location.href = 'invoices.html', 2000);
}

// Question 6: Show user's frequency based on gender, age and display all invoices
// ================= ADMIN DASHBOARD FUNCTIONS =================

//  Show User Frequency by Gender & Age Group
function showUserFrequency() {
    const users = JSON.parse(localStorage.getItem('RegistrationData') || '[]');
    if (users.length === 0) {
        document.getElementById('gender-stats').innerHTML = '<tr><td colspan="2">No users registered yet</td></tr>';
        document.getElementById('age-stats').innerHTML = '<tr><td colspan="2">No users registered yet</td></tr>';
        return;
    }

    // Gender Stats
    const genderCount = { Male: 0, Female: 0, Other: 0, "Rather not say": 0 };
    const ageGroups = { "18-25": 0, "26-35": 0, "36-50": 0, "50+": 0 };

    users.forEach(user => {
        // Gender
        if (genderCount.hasOwnProperty(user.gender)) {
            genderCount[user.gender]++;
        }

        // Age calculation
        if (user.dob) {
            const birthDate = new Date(user.dob);
            const today = new Date();
            const age = today.getFullYear() - birthDate.getFullYear();
            const m = today.getMonth() - birthDate.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }

            if (age >= 18 && age <= 25) ageGroups["18-25"]++;
            else if (age <= 35) ageGroups["26-35"]++;
            else if (age <= 50) ageGroups["36-50"]++;
            else if (age > 50) ageGroups["50+"]++;
        }
    });

    // Display Gender
    let genderHtml = '';
    for (const [gender, count] of Object.entries(genderCount)) {
        genderHtml += `<tr><td>${gender}</td><td><strong>${count}</strong></td></tr>`;
    }
    document.getElementById('gender-stats').innerHTML = genderHtml;

    // Display Age Groups
    let ageHtml = '';
    for (const [group, count] of Object.entries(ageGroups)) {
        ageHtml += `<tr><td>${group}</td><td><strong>${count}</strong></td></tr>`;
    }
    document.getElementById('age-stats').innerHTML = ageHtml;
}

// Show ALL invoices in console
function showAllInvoices() {
    const users = JSON.parse(localStorage.getItem('RegistrationData') || '[]');
    let allInvoices = [];

    users.forEach(user => {
        if (user.invoices && user.invoices.length > 0) {
            user.invoices.forEach(inv => {
                allInvoices.push({
                    invoiceId: inv.id,
                    date: inv.date,
                    time: inv.time,
                    customer: user.name,
                    trn: user.trn,
                    total: inv.total,
                    itemsCount: inv.items.length
                });
            });
        }
    });

    if (allInvoices.length === 0) {
        console.log("No invoices found in the system.");
    } else {
        console.clear();
        console.log(`%c TOTAL INVOICES: ${allInvoices.length} `, 'background:#8B4513;color:white;font-size:16px;padding:10px;');
        console.table(allInvoices);
    }
}

//  Get invoices for a specific TRN (and show on page)
function getUserInvoices() {
    const trnInput = document.getElementById('trn-search').value.trim();
    if (!trnInput) {
        showToast("Please enter a TRN", "#d32f2f");
        return;
    }

    const users = JSON.parse(localStorage.getItem('RegistrationData') || '[]');
    const user = users.find(u => u.trn === trnInput);

    const resultsDiv = document.getElementById('search-results');
    if (!user || !user.invoices || user.invoices.length === 0) {
        resultsDiv.innerHTML = `<p style="color:#d32f2f; text-align:center;">No invoices found for TRN: <strong>${trnInput}</strong></p>`;
        return;
    }

    let html = `<h3 style="color:#8B4513;">Invoices for ${user.name} (TRN: ${user.trn})</h3>`;
    html += `<p><strong>Total Invoices:</strong> ${user.invoices.length}</p>`;

    user.invoices.forEach(inv => {
        html += `
            <div style="background:#f9f9f9; padding:1rem; margin:1rem 0; border-radius:8px; border-left:5px solid #8B4513;">
                <p><strong>Invoice #${inv.id}</strong> | ${inv.date} ${inv.time}</p>
                <p>Items: ${inv.items.length} | Total: <strong>$${Number(inv.total).toFixed(2)}</strong></p>
                <p>Shipping: ${inv.shipping.name}, ${inv.shipping.phone}</p>
            </div>`;
    });

    resultsDiv.innerHTML = html;
    showToast(`Found ${user.invoices.length} invoice(s)`, "#2e7d32");
}

// Run dashboard stats when page loads
if (window.location.pathname.includes('dashboard.html')) {
    document.addEventListener('DOMContentLoaded', showUserFrequency);
}

// ================= ON PAGE LOAD =================
document.addEventListener('DOMContentLoaded', function () {
    updateCartBadge();
    attachAddToCartButtons();
    renderCart();
    renderCheckout();
    renderInvoicePage();

    // Attach forms safely
    const loginForm = document.getElementById('login-form');
    if (loginForm) loginForm.onsubmit = handleLogin;

    const registerForm = document.getElementById('register-form');
    if (registerForm) registerForm.onsubmit = handleRegister;

    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) checkoutForm.onsubmit = handleCheckout;

    // Make clearCart available globally
    window.clearCart = clearCart;
});