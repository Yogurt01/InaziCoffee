export function getCart() {
    return JSON.parse(localStorage.getItem('inazi_cart') || '[]');
}

export function saveCart(cart) {
    localStorage.setItem('inazi_cart', JSON.stringify(cart));
    updateCartCount();
}

export function addToCart(product, quantity = 1, options = [], note = '') {
    const cart = getCart();
    cart.push({
        id: crypto.randomUUID(),
        product,
        quantity,
        options,
        note
    });
    saveCart(cart);
}

export function emptyCart() {
    localStorage.removeItem('inazi_cart');
    updateCartCount();
}

export function updateCartCount() {
    const cart = getCart();
    const countEl = document.getElementById('cart-count');
    if (countEl) {
        countEl.innerText = cart.length;
    }
}

document.addEventListener('DOMContentLoaded', updateCartCount);
