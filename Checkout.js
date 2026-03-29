var TAX_RATE     = 0.15;
var SHIPPING_FEE = 12.99;

/* ── helpers ── */
function getCart() {
    try { return JSON.parse(localStorage.getItem('cybernest-cart')) || []; }
    catch(e) { return []; }
}
function saveCart(cart) {
    localStorage.setItem('cybernest-cart', JSON.stringify(cart));
}
function fmt(n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* ── navbar badge ── */
function updateBadge() {
    var cart  = getCart();
    var total = cart.reduce(function(s, i) { return s + i.qty; }, 0);
    var spans = document.querySelectorAll('.Cartspan');
    spans.forEach(function(span) {
        span.textContent   = total;
        span.style.display = total > 0 ? 'flex' : 'none';
    });
}

/* ── read applied discount that was set in the cart page ── */
function getSavedDiscount() {
    try { return JSON.parse(localStorage.getItem('cybernest-checkout-discount')) || { rate: 0, code: '' }; }
    catch(e) { return { rate: 0, code: '' }; }
}

/* ── populate order summary ── */
function populateSummary() {
    var cart     = getCart();
    var discount = getSavedDiscount();

    var subtotal  = cart.reduce(function(s, i) { return s + i.price * i.qty; }, 0);
    var discAmt   = subtotal * discount.rate;
    var afterDisc = subtotal - discAmt;
    var tax       = afterDisc * TAX_RATE;
    var shipping  = cart.length > 0 ? SHIPPING_FEE : 0;
    var total     = afterDisc + tax + shipping;

    /* ── render each cart item as a line in the summary ── */
    var itemsContainer = document.getElementById('checkout-items-list');
    if (itemsContainer) {
        if (cart.length === 0) {
            itemsContainer.innerHTML = '<p style="color:var(--muted);font-size:0.85rem;">No items in cart.</p>';
        } else {
            itemsContainer.innerHTML = cart.map(function(item) {
                var lineTotal = item.price * item.qty;
                return (
                    '<div class="checkout-item-row">' +
                        '<img src="' + item.image + '" alt="' + item.name + '" class="checkout-item-thumb" />' +
                        '<div class="checkout-item-info">' +
                            '<span class="checkout-item-name">' + item.name + '</span>' +
                            '<span class="checkout-item-meta">' + fmt(item.price) + ' &times; ' + item.qty + '</span>' +
                        '</div>' +
                        '<span class="checkout-item-line-total">' + fmt(lineTotal) + '</span>' +
                    '</div>'
                );
            }).join('');
        }
    }

    /* ── totals ── */
    document.getElementById('subtotalAmount').textContent   = fmt(subtotal);
    document.getElementById('discountAmount').textContent   = discAmt > 0 ? '-' + fmt(discAmt) : '$0.00';
    document.getElementById('summary-tax').textContent      = fmt(tax);
    document.getElementById('summary-shipping').textContent = fmt(shipping);
    document.getElementById('totalAmount').textContent      = fmt(total);

    /* ── show applied discount code label ── */
    var feedback = document.querySelector('.codefeedback');
    if (feedback) {
        feedback.innerHTML = discount.code
            ? '<span class="discount-success">&#10003; Discount applied: <strong>' +
              discount.code + '</strong> (' + (discount.rate * 100) + '% off)</span>'
            : '';
    }

    /* ── pre-fill Amount field ── */
    var amountInput = document.getElementById('Amount');
    if (amountInput) {
        amountInput.value = total > 0 ? total.toFixed(2) : '';
    }

    return total;
}

/* ── form validation ── */
function getField(id)      { return document.getElementById(id); }
function getError(inputEl) { return inputEl.parentElement.querySelector('.error-msg'); }

function clearErrors() {
    document.querySelectorAll('.error-msg').forEach(function(el) { el.textContent = ''; });
    document.querySelectorAll('input').forEach(function(el) { el.classList.remove('input-error'); });
}

function showError(inputEl, msg) {
    inputEl.classList.add('input-error');
    var err = getError(inputEl);
    if (err) err.textContent = msg;
}

function validateForm() {
    clearErrors();
    var ok = true;

    var name    = getField('Name');
    var address = getField('Address');
    var amount  = getField('Amount');
    var cart    = getCart();

    if (!name.value.trim()) {
        showError(name, 'Please enter your full name.');
        ok = false;
    }
    if (!address.value.trim()) {
        showError(address, 'Please enter your delivery address.');
        ok = false;
    }
    if (cart.length === 0) {
        ok = false;
        showConfirmation('error', 'Your cart is empty. Add items before checking out.');
    }

    /* Amount is read-only / pre-filled; validate it exists and is positive */
    var amtVal = parseFloat(amount.value);
    if (!amount.value || isNaN(amtVal) || amtVal <= 0) {
        showError(amount, 'Amount must be greater than $0.00.');
        ok = false;
    }

    return ok;
}

/* ── confirmation message ── */
function showConfirmation(type, message) {
    var existing = document.getElementById('checkout-confirm-banner');
    if (existing) existing.remove();

    var banner = document.createElement('div');
    banner.id = 'checkout-confirm-banner';
    banner.style.cssText =
        'margin:1.5rem auto;max-width:480px;padding:1rem 1.4rem;border-radius:10px;' +
        'font-size:0.95rem;text-align:center;font-weight:600;' +
        (type === 'success'
            ? 'background:rgba(0,230,184,0.12);border:1.5px solid var(--cyan,#00e6b8);color:var(--cyan,#00e6b8);'
            : 'background:rgba(255,80,80,0.10);border:1.5px solid #ff5050;color:#ff5050;');
    banner.textContent = message;

    /* insert above the form card */
    var section = document.querySelector('.Features .Wrapper');
    if (section) {
        section.insertBefore(banner, section.firstChild);
        banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if (type === 'success') {
        setTimeout(function() { if (banner) banner.remove(); }, 6000);
    }
}

/* ── Confirm Order ── */
function confirmOrder() {
    if (!validateForm()) return;

    var cart    = getCart();
    var name    = getField('Name').value.trim();
    var address = getField('Address').value.trim();
    var total   = getField('Amount').value;

    var order = {
        id:      'CN-' + 100 + Math.floor(Math.random() * 900), // simple random ID
        name:    name,
        address: address,
        total:   total,
        items:   cart,
        date:    new Date().toLocaleString()
    };

    /* save order history */
    try {
        var history = JSON.parse(localStorage.getItem('cybernest-orders')) || [];
        history.push(order);
        localStorage.setItem('cybernest-orders', JSON.stringify(history));
    } catch(e) {}

    /* clear cart and discount */
    saveCart([]);
    localStorage.removeItem('cybernest-checkout-discount');
    localStorage.removeItem('cybernest-used-codes');

    updateBadge();
    clearErrors();
    getField('Name').value    = '';
    getField('Address').value = '';
    getField('Amount').value  = '';
    populateSummary();
    document.querySelector('.codefeedback').innerHTML = '';

    showConfirmation(
        'success',
        '✓ Order ' + order.id + ' placed! Thank you, ' + name +
        '. A confirmation has been saved. We\'ll deliver to: ' + address + '.'+
        '.Now buy more .'
    );
}

/* ── Clear All ── */
function clearAll() {
    if (!confirm('Clear all fields and reset the order summary?')) return;
    clearErrors();
    getField('Name').value    = '';
    getField('Address').value = '';
    getField('Amount').value  = '';

    var feedback = document.querySelector('.codefeedback');
    if (feedback) feedback.innerHTML = '';

    var banner = document.getElementById('checkout-confirm-banner');
    if (banner) banner.remove();
}

/* ── wire up buttons ── */
function initCheckout() {
    updateBadge();
    populateSummary();

    /* redirect to products if cart is empty */
    var cart = getCart();
    if (cart.length === 0) {
        showConfirmation('error', 'Your cart is empty. Redirecting to products…');
        setTimeout(function() { window.location.href = 'Products.html'; }, 2500);
        return;
    }

    var confirmBtn = document.getElementById('confirmOrderBtn');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', function(e) {
            e.preventDefault();
            confirmOrder();
        });
    }

    var clearBtn = document.getElementById('clearAllBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', function(e) {
            e.preventDefault();
            clearAll();
        });
    }
}

document.addEventListener('DOMContentLoaded', initCheckout);