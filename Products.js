var Products = [
    { id: 1, brand: 'Apple',  name: 'MacBook Pro 16" M3 Pro', price: 2499.99, Image: '../Assets/Apple.jpg',  specs: ['M3 Pro',     '18GB RAM', '512GB SSD', '16" Liquid Retina XDR'] },
    { id: 2, brand: 'Lenovo', name: 'Legion Pro 7i Gen 9',    price: 1549.99, Image: '../Assets/Lenovo.jpg', specs: ['Intel i9',   'RTX 4080', '32GB RAM',  '1TB SSD'] },
    { id: 3, brand: 'Asus',   name: 'VivoBook Pro 16 OLED',   price: 1299.99, Image: '../Assets/Asus.jpg',   specs: ['Intel i7',   'RTX 4070', '16GB RAM',  '512GB SSD'] },
    { id: 4, brand: 'Msi',    name: 'Titan GT77 HX',          price: 2999.99, Image: '../Assets/MSi.jpg',    specs: ['AMD Ryzen 9','RTX 4090', '64GB RAM',  '2TB SSD'] },
    { id: 5, brand: 'Acer',   name: 'ConceptD 5 Pro',         price: 1799.99, Image: '../Assets/Acer.jpg',   specs: ['Intel i5',   'RTX 4060', '16GB RAM',  '512GB SSD'] },
];

var currentFilter = 'all';
var currentSort   = 'default';
var currentSearch = '';

function formatPrice(n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function getCart() {
    try { return JSON.parse(localStorage.getItem('cybernest-cart')) || []; }
    catch(e) { return []; }
}

function saveCart(cart) {
    localStorage.setItem('cybernest-cart', JSON.stringify(cart));
}

function updateBadge() {
    var cart  = getCart();
    var total = cart.reduce(function(sum, item) { return sum + item.qty; }, 0);
    var badge = document.getElementById('cart-count-badge');
    if (!badge) return;
    badge.textContent = total;
    badge.style.display = total > 0 ? 'flex' : 'none';
}

function buildProductCard(p) {
    var specsHTML = p.specs.map(function(s) {
        return '<span class="spec-tag">' + s + '</span>';
    }).join('');

    var idx = Products.findIndex(function(x) { return x.id === p.id; });

    return (
        '<div class="product-card">' +
            '<div class="product-img-wrap">' +
                '<img src="' + p.Image + '" alt="' + p.name + '" loading="lazy" />' +
            '</div>' +
            '<div class="product-info">' +
                '<div class="product-brand">' + p.brand + '</div>' +
                '<div class="product-name">'  + p.name  + '</div>' +
                '<div class="product-specs">' + specsHTML + '</div>' +
                '<div class="product-price-row">' +
                    '<div class="product-price">' + formatPrice(p.price) + '</div>' +
                    '<button class="add-cart-btn" onclick="addToCart(Products[' + idx + '])">+ Cart</button>' +
                '</div>' +
            '</div>' +
        '</div>'
    );
}

function renderProducts() {
    var filtered = Products.filter(function(p) {
        var brandMatch  = (currentFilter === 'all') || (p.brand === currentFilter);
        var searchLower = currentSearch.toLowerCase();
        var searchMatch = !currentSearch ||
            p.name.toLowerCase().includes(searchLower)  ||
            p.brand.toLowerCase().includes(searchLower) ||
            p.specs.some(function(s) { return s.toLowerCase().includes(searchLower); });
        return brandMatch && searchMatch;
    });

    if      (currentSort === 'price-asc')  filtered.sort(function(a,b){ return a.price - b.price; });
    else if (currentSort === 'price-desc') filtered.sort(function(a,b){ return b.price - a.price; });
    else if (currentSort === 'name-asc')   filtered.sort(function(a,b){ return a.name.localeCompare(b.name); });

    var grid      = document.getElementById('productgrid');
    var noResults = document.getElementById('no-results');
    var countEl   = document.getElementById('ProductCount');

    countEl.textContent = filtered.length;

    if (filtered.length === 0) {
        grid.innerHTML = '';
        noResults.classList.remove('hidden');
    } else {
        noResults.classList.add('hidden');
        grid.innerHTML = filtered.map(buildProductCard).join('');
    }
}

function addToCart(product) {
    var cart    = getCart();
    var existing = cart.find(function(i) { return i.id === product.id; });

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id: product.id, name: product.name, price: product.price, image: product.Image, qty: 1 });
    }

    saveCart(cart);
    updateBadge();

    var btn = event && event.target;
    if (btn) {
        var orig = btn.textContent;
        btn.textContent = '✓ Added';
        btn.style.background = 'var(--cyan)';
        btn.style.color      = '#000';
        setTimeout(function() {
            btn.textContent        = orig;
            btn.style.background   = '';
            btn.style.color        = '';
        }, 1200);
    }
}

var filterBar = document.getElementById('filter-bar');
filterBar.addEventListener('click', function(e) {
    if (e.target.classList.contains('filter-btn')) {
        filterBar.querySelectorAll('.filter-btn').forEach(function(b){ b.classList.remove('active'); });
        e.target.classList.add('active');
        currentFilter = e.target.getAttribute('data-filter');
        renderProducts();
    }
});

document.getElementById('search-input').addEventListener('input', function(e) {
    currentSearch = e.target.value;
    renderProducts();
});

document.getElementById('sort-select').addEventListener('change', function(e) {
    currentSort = e.target.value;
    renderProducts();
});

function resetFilters() {
    currentFilter = 'all';
    currentSort   = 'default';
    currentSearch = '';
    document.getElementById('search-input').value = '';
    document.getElementById('sort-select').value  = 'default';
    filterBar.querySelectorAll('.filter-btn').forEach(function(b){ b.classList.remove('active'); });
    filterBar.querySelectorAll('.filter-btn')[0].classList.add('active');
    renderProducts();
}

updateBadge();
renderProducts();