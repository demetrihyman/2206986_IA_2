var TAX_RATE     = 0.15;
var SHIPPING_FEE = 12.99;

var DISCOUNT_CODES = {
    'Webprogramming': 0.10,
    'Struggle':  0.20,
    'Notsaving':  0.15,
    'freemoney': 1,
};

var appliedDiscount = 0;
var appliedCode     = '';

function getCart() {
    try { return JSON.parse(localStorage.getItem('cybernest-cart')) || []; }
    catch(e) { return []; }
}
function saveCart(cart) {
    localStorage.setItem('cybernest-cart', JSON.stringify(cart));
}

function getUsedCodes() {
    try { return JSON.parse(localStorage.getItem('cybernest-used-codes')) || []; }
    catch(e) { return []; }
}
function markCodeUsed(code) {
    var used = getUsedCodes();
    if (!used.includes(code)) used.push(code);
    localStorage.setItem('cybernest-used-codes', JSON.stringify(used));
}
function isCodeUsed(code) {
    return getUsedCodes().includes(code);
}

function fmt(n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function updateBadge() {
    var cart  = getCart();
    var total = cart.reduce(function(s, i) { return s + i.qty; }, 0);
    var badge = document.getElementById('cart-count-badge');
    if (!badge) return;
    badge.textContent   = total;
    badge.style.display = total > 0 ? 'flex' : 'none';
    var span = document.querySelector('.Cartspan');
    if (span) {
        span.textContent   = total;
        span.style.display = total > 0 ? 'flex' : 'none';
    }
}

function renderCart() {
    var cart        = getCart();
    var emptyMsg    = document.querySelector('.emptycartmsg');
    var cardContent = document.querySelector('.cardcontent');
    var itemCountEl = document.getElementById('itemcartCount');
    var tbody       = document.getElementById('cartItems');
    var totalQty    = cart.reduce(function(s, i) { return s + i.qty; }, 0);

    if (cart.length === 0) {
        emptyMsg.style.display    = 'block';
        cardContent.style.display = 'none';
        appliedDiscount = 0;
        appliedCode     = '';
        updateBadge();
        return;
    }

    emptyMsg.style.display    = 'none';
    cardContent.style.display = 'block';
    itemCountEl.textContent   = totalQty;

    tbody.innerHTML = cart.map(function(item) {
        var sub = item.price * item.qty;
        return (
            '<tr>' +
                '<td class="cart-product-cell">' +
                    '<img src="' + item.image + '" alt="' + item.name + '" class="cart-thumb" />' +
                    '<span class="cart-item-name">' + item.name + '</span>' +
                '</td>' +
                '<td class="cart-price-cell">' + fmt(item.price) + '</td>' +
                '<td class="cart-qty-cell">' +
                    '<div class="qty-control">' +
                        '<button class="qty-btn" onclick="changeQty(' + item.id + ', -1)">\u2212</button>' +
                        '<span class="qty-num">' + item.qty + '</span>' +
                        '<button class="qty-btn" onclick="changeQty(' + item.id + ', 1)">+</button>' +
                    '</div>' +
                '</td>' +
                '<td class="cart-sub-cell">' + fmt(sub) + '</td>' +
                '<td class="cart-remove-cell">' +
                    '<button class="remove-btn" onclick="removeItem(' + item.id + ')" aria-label="Remove">\u2715</button>' +
                '</td>' +
            '</tr>'
        );
    }).join('');

    updateSummary(cart);
    updateBadge();
    bindCartEvents();
}

function bindCartEvents() {
    var clearBtn = document.querySelector('.cartclearbtn');
    if (clearBtn) {
        clearBtn.onclick = function() {
            if (!confirm('Clear your entire cart?')) return;
            saveCart([]);
            appliedDiscount = 0;
            appliedCode     = '';
            document.querySelector('.codefeedback').innerHTML = '';
            renderCart();
        };
    }

    var applyBtn = document.getElementById('applyDiscount');
    if (applyBtn) {
        applyBtn.onclick = function() {
            var input    = document.getElementById('discountCode');
            var code     = discountCode.value.trim();
            var feedback = document.querySelector('.codefeedback');
            var cart     = getCart();

            if (appliedCode) {
                feedback.innerHTML = '<span class="discount-error">&#10005; A discount is already applied.</span>';
                return;
            }
            if (DISCOUNT_CODES[code] === undefined) {
                feedback.innerHTML = '<span class="discount-error">&#10005; Invalid discount code.Try Webprogramming,Struggle,Notsaving,freemoney</span>';
                return;
            }
            if (isCodeUsed(code)) {
                feedback.innerHTML = '<span class="discount-error">&#10005; This code has already been used.</span>';
                return;
            }

            appliedDiscount    = DISCOUNT_CODES[code];
            appliedCode        = code;
            markCodeUsed(code);
            input.value        = '';
            feedback.innerHTML = '<span class="discount-success">&#10003; Code applied &mdash; ' + (appliedDiscount * 100) + '% off!</span>';
            updateSummary(cart);
        };
    }
}

function updateSummary(cart) {
    var subtotal  = cart.reduce(function(s, i) { return s + i.price * i.qty; }, 0);
    var discount  = subtotal * appliedDiscount;
    var afterDisc = subtotal - discount;
    var tax       = afterDisc * TAX_RATE;
    var shipping  = cart.length > 0 ? SHIPPING_FEE : 0;
    var total     = afterDisc + tax + shipping;

    document.getElementById('subtotalAmount').textContent   = fmt(subtotal);
    document.getElementById('discountAmount').textContent   = discount > 0 ? '-' + fmt(discount) : '$0.00';
    document.getElementById('summary-tax').textContent      = fmt(tax);
    document.getElementById('summary-shipping').textContent = fmt(shipping);
    document.getElementById('totalAmount').textContent      = fmt(total);

    var tag = document.getElementById('active-discount-tag');
    if (tag) {
        if (appliedCode) {
            tag.style.display = 'flex';
            tag.querySelector('.discount-tag-label').textContent =
                appliedCode + ' (\u2212' + (appliedDiscount * 100) + '%)';
        } else {
            tag.style.display = 'none';
        }
    }
}

function changeQty(id, delta) {
    var cart = getCart();
    var item = cart.find(function(i) { return i.id === id; });
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(function(i) { return i.id !== id; });
    saveCart(cart);
    renderCart();
}

function removeItem(id) {
    saveCart(getCart().filter(function(i) { return i.id !== id; }));
    renderCart();
}

function removeDiscount() {
    appliedDiscount = 0;
    appliedCode     = '';
    document.querySelector('.codefeedback').innerHTML =
        '<span class="discount-muted">Discount removed.</span>';
    updateSummary(getCart());
}
/* this should clear the discound when page is reloaded*/
localStorage.removeItem('cybernest-used-codes');

renderCart();