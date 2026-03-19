// =====================
// Initial Menu Data
// =====================
const defaultMenu = [
    { id: 1, name: 'Idly (2pcs)',     price: 40, category: 'Breakfast',  image: 'assets/images/idly.png' },
    { id: 2, name: 'Puttu',           price: 60, category: 'Breakfast',  image: 'assets/images/puttu.png' },
    { id: 3, name: 'Poori (3pcs)',    price: 70, category: 'Breakfast',  image: 'assets/images/poori.png' },
    { id: 4, name: 'Filter Coffee',   price: 25, category: 'Beverages',  image: 'assets/images/coffee.png' },
    { id: 5, name: 'Plain Dosai',     price: 50, category: 'Breakfast',  image: 'assets/images/dosai.png' },
    { id: 6, name: 'Medu Vada (2pcs)',price: 45, category: 'Breakfast',  image: 'assets/images/vada.png' },
    { id: 7, name: 'Kebab',           price: 20, category: 'Snacks',     image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&q=80&w=800' }
];

// =====================
// App State
// =====================
let menu  = JSON.parse(localStorage.getItem('restaurant_menu'))  || defaultMenu;
let cart  = [];
let sales = JSON.parse(localStorage.getItem('restaurant_sales')) || [];

// =====================
// Initialize
// =====================
document.addEventListener('DOMContentLoaded', () => {
    renderMenu();
    updateCartUI();
    renderAdminMenu();
    renderSalesReport();
});

// =====================
// Menu Functions
// =====================
function renderMenu() {
    const grid = document.getElementById('menu-grid');
    grid.innerHTML = menu.map(item => `
        <div class="menu-card" onclick="addToCart(${item.id})">
            <img
                src="${item.image}"
                alt="${item.name}"
                class="menu-image"
                onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800'"
            >
            <div class="menu-info">
                <p style="color: var(--primary); font-size: 0.7rem; text-transform: uppercase; font-weight: 700; margin-bottom: 0.2rem;">
                    ${item.category}
                </p>
                <h3>${item.name}</h3>
                <div class="menu-footer">
                    <span class="price">₹${item.price}</span>
                    <button class="add-btn"><i class="fas fa-plus"></i></button>
                </div>
            </div>
        </div>
    `).join('');
}

// =====================
// Cart Functions
// =====================
function addToCart(id) {
    const item     = menu.find(m => m.id === id);
    const existing = cart.find(c => c.id === id);

    if (existing) {
        existing.qty++;
    } else {
        cart.push({ ...item, qty: 1 });
    }

    updateCartUI();

    // Show cart sidebar on mobile
    document.getElementById('cart-sidebar').classList.add('active');
}

function updateCartUI() {
    const cartList  = document.getElementById('cart-items');
    const countLabel = document.getElementById('cart-count');

    if (cart.length === 0) {
        cartList.innerHTML = `
            <div style="text-align: center; color: var(--text-muted); padding-top: 2rem;">
                Your cart is empty
            </div>`;
        countLabel.innerText = '0 Items';
    } else {
        cartList.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <span style="color: var(--text-muted)">₹${item.price} × ${item.qty}</span>
                </div>
                <div class="cart-item-qty">
                    <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
                </div>
            </div>
        `).join('');
        countLabel.innerText = `${cart.reduce((a, b) => a + b.qty, 0)} Items`;
    }

    const subtotal = cart.reduce((a, b) => a + b.price * b.qty, 0);
    const tax      = subtotal * 0.05;
    const total    = subtotal + tax;

    document.getElementById('subtotal').innerText    = `₹${subtotal.toFixed(2)}`;
    document.getElementById('tax').innerText         = `₹${tax.toFixed(2)}`;
    document.getElementById('total').innerText       = `₹${total.toFixed(2)}`;
    document.getElementById('modal-total').innerText = `₹${total.toFixed(2)}`;
}

function changeQty(id, delta) {
    const item = cart.find(c => c.id === id);
    item.qty  += delta;
    if (item.qty <= 0) {
        cart = cart.filter(c => c.id !== id);
    }
    updateCartUI();
}

function clearCart() {
    cart = [];
    updateCartUI();
}

// =====================
// Payment & Billing
// =====================
function showPayment() {
    if (cart.length === 0) return alert('Cart is empty!');

    const total  = document.getElementById('total').innerText.replace('₹', '');
    const qrImg  = document.getElementById('qr-img');
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=sridharun@upi%26pn=SRIDHARUN - RESTAURANT%26am=${total}%26cu=INR`;

    document.getElementById('payment-modal').style.display = 'flex';
}

function closePayment() {
    document.getElementById('payment-modal').style.display = 'none';
}

function completePayment() {
    const total = parseFloat(document.getElementById('total').innerText.replace('₹', ''));
    const order = {
        id   : Date.now(),
        date : new Date().toISOString(),
        amount: total,
        items : cart.map(i => `${i.name} (${i.qty})`).join(', ')
    };

    sales.push(order);
    localStorage.setItem('restaurant_sales', JSON.stringify(sales));

    alert('Payment Successful! Thank you.');
    clearCart();
    closePayment();
    renderSalesReport();
}

// =====================
// Print Bill — FIXED
// =====================
function printBill() {
    if (cart.length === 0) return alert('Cart is empty!');

    const itemsHtml = cart.map(i => `
        <tr>
            <td style="padding: 6px 4px; border-bottom: 1px solid #eee;">${i.name}</td>
            <td style="padding: 6px 4px; border-bottom: 1px solid #eee; text-align: center;">${i.qty}</td>
            <td style="padding: 6px 4px; border-bottom: 1px solid #eee; text-align: right;">₹${(i.price * i.qty).toFixed(2)}</td>
        </tr>
    `).join('');

    const subtotal = cart.reduce((a, b) => a + b.price * b.qty, 0);
    const tax      = subtotal * 0.05;
    const total    = subtotal + tax;

    const printable = document.getElementById('printable-bill');

    printable.innerHTML = `
        <div style="max-width: 400px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="text-align: center; border-bottom: 2px dashed #000; padding-bottom: 12px; margin-bottom: 12px;">
                <h1 style="margin: 0; font-size: 24px; letter-spacing: 3px;">SRIDHARUN - RESTAURANT</h1>
                <p style="margin: 4px 0; font-size: 12px;">Premium Dining Experience</p>
                <p style="margin: 4px 0; font-size: 11px; color: #555;">${new Date().toLocaleString()}</p>
            </div>

            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                <thead>
                    <tr style="border-bottom: 2px solid #000;">
                        <th style="padding: 6px 4px; text-align: left;">Item</th>
                        <th style="padding: 6px 4px; text-align: center;">Qty</th>
                        <th style="padding: 6px 4px; text-align: right;">Price</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHtml}
                </tbody>
            </table>

            <div style="border-top: 2px dashed #000; margin-top: 12px; padding-top: 12px; text-align: right; font-size: 13px;">
                <p style="margin: 4px 0;">Subtotal: ₹${subtotal.toFixed(2)}</p>
                <p style="margin: 4px 0;">GST (5%): ₹${tax.toFixed(2)}</p>
                <h2 style="margin: 8px 0 0; font-size: 18px;">Total: ₹${total.toFixed(2)}</h2>
            </div>

            <div style="text-align: center; margin-top: 20px; border-top: 2px dashed #000; padding-top: 12px; font-size: 12px;">
                <p>Thank you for visiting SRIDHARUN!</p>
                <p>Please come again 🙏</p>
            </div>
        </div>
    `;

    // Step 1: Make the bill visible
    printable.style.display = 'block';

    // Step 2: Wait for browser to paint, then print
    setTimeout(() => {
        window.print();

        // Step 3: Hide the bill again after printing
        setTimeout(() => {
            printable.style.display = 'none';
        }, 500);
    }, 150);
}

// =====================
// Admin Functions
// =====================
function toggleAdmin(show) {
    document.getElementById('website-view').style.display = show ? 'none' : 'block';
    document.getElementById('admin-view').style.display   = show ? 'block' : 'none';

    if (show) {
        renderAdminMenu();
        renderSalesReport();
    }
}

function switchTab(tabId, event) {
    document.querySelectorAll('.admin-content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
}

function renderAdminMenu() {
    const tbody = document.getElementById('menu-tbody');
    tbody.innerHTML = menu.map(item => `
        <tr>
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>₹${item.price}</td>
            <td>
                <button
                    class="btn btn-danger"
                    onclick="deleteMenuItem(${item.id})"
                    style="padding: 5px 10px; font-size: 0.8rem;"
                >Delete</button>
            </td>
        </tr>
    `).join('');
}

function addMenuItem() {
    const name     = document.getElementById('new-item-name').value.trim();
    const price    = document.getElementById('new-item-price').value.trim();
    const category = document.getElementById('new-item-category').value;

    if (!name || !price) return alert('Please fill all fields');

    const newItem = {
        id      : Date.now(),
        name,
        price   : parseFloat(price),
        category,
        image   : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800'
    };

    menu.push(newItem);
    localStorage.setItem('restaurant_menu', JSON.stringify(menu));
    renderMenu();
    renderAdminMenu();

    // Reset fields
    document.getElementById('new-item-name').value  = '';
    document.getElementById('new-item-price').value = '';
}

function deleteMenuItem(id) {
    if (!confirm('Delete this item?')) return;
    menu = menu.filter(m => m.id !== id);
    localStorage.setItem('restaurant_menu', JSON.stringify(menu));
    renderMenu();
    renderAdminMenu();
}

function renderSalesReport() {
    const tbody       = document.getElementById('sales-tbody');
    const monthlyTotal = document.getElementById('monthly-total');
    const totalOrders  = document.getElementById('total-orders');

    // Show newest first — avoid mutating the array with reverse()
    const sorted = [...sales].reverse();

    tbody.innerHTML = sorted.map(s => `
        <tr>
            <td>${new Date(s.date).toLocaleDateString()}</td>
            <td>#${s.id.toString().slice(-6)}</td>
            <td>₹${s.amount.toFixed(2)}</td>
            <td style="font-size: 0.8rem; color: var(--text-muted)">${s.items}</td>
        </tr>
    `).join('');

    const total = sales.reduce((a, b) => a + b.amount, 0);
    monthlyTotal.innerText = `₹${total.toFixed(2)}`;
    totalOrders.innerText  = sales.length;

    // Calculate top selling item
    const itemCounts = {};
    sales.forEach(s => {
        s.items.split(', ').forEach(i => {
            const name = i.split(' (')[0];
            itemCounts[name] = (itemCounts[name] || 0) + 1;
        });
    });
    const top = Object.entries(itemCounts).sort((a, b) => b[1] - a[1])[0];
    document.getElementById('top-item').innerText = top ? top[0] : '-';
}