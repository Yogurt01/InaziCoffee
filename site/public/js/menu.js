import { supabase } from '../lib/supabase.js';
import { addToCart } from './cart.js';

async function initMenu() {
    const { data: categories } = await supabase.from('categories').select('*').order('name');
    const { data: products } = await supabase.from('products').select('*').order('name');

    const filterContainer = document.getElementById('menu-filters');
    const gridContainer = document.getElementById('menu-grid');
    let activeCategory = 'all';

    function renderFilters() {
        if (!filterContainer) return;
        let html = `<button data-cat="all" class="filter-btn bg-primary neo-border px-8 py-2 font-black uppercase text-sm neo-shadow">All</button>`;
        categories.forEach(c => {
            html += `<button data-cat="${c.id}" class="filter-btn bg-white neo-border px-8 py-2 font-black uppercase text-sm hover:neo-shadow transition-all">${c.name}</button>`;
        });
        filterContainer.innerHTML = html;

        filterContainer.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterContainer.querySelectorAll('.filter-btn').forEach(b => {
                    b.classList.remove('bg-primary', 'neo-shadow');
                    b.classList.add('bg-white');
                });
                e.target.classList.add('bg-primary', 'neo-shadow');
                e.target.classList.remove('bg-white');
                activeCategory = e.target.getAttribute('data-cat');
                renderProducts();
            });
        });
    }

    function renderProducts() {
        if (!gridContainer) return;
        const displayProducts = activeCategory && activeCategory !== 'all' 
            ? products.filter(p => p.category_id === activeCategory)
            : products;

        gridContainer.innerHTML = displayProducts.map(p => `
            <div class="bg-white neo-border neo-shadow-lg p-6 space-y-4 flex flex-col justify-between">
                <div>
                    <div class="aspect-square bg-neo-beige neo-border overflow-hidden flex items-center justify-center font-bold text-slate-400 mb-4">
                        ${p.image_url ? `<img class="w-full h-full object-cover" src="${p.image_url}" />` : '<span class="material-symbols-outlined text-6xl">local_cafe</span>'}
                    </div>
                    <div class="flex justify-between items-start mb-2">
                        <h3 class="text-2xl font-black uppercase">${p.name}</h3>
                        <span class="text-xl font-bold">$${p.price.toFixed(2)}</span>
                    </div>
                    <p class="text-sm text-slate-600">${p.description || ''}</p>
                </div>
                <button data-product='${JSON.stringify({id: p.id, name: p.name, price: p.price})}' class="add-to-cart-btn w-full bg-primary neo-border py-4 font-black uppercase neo-shadow hover:neo-shadow-active transition-all mt-4">Add to Cart</button>
            </div>
        `).join('');

        gridContainer.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const product = JSON.parse(e.target.getAttribute('data-product'));
                addToCart(product, 1);
                
                // Visual feedback
                const originalText = e.target.innerText;
                e.target.innerText = "Added!";
                e.target.classList.remove('bg-primary');
                e.target.classList.add('bg-black', 'text-white');
                setTimeout(() => {
                    e.target.innerText = originalText;
                    e.target.classList.add('bg-primary');
                    e.target.classList.remove('bg-black', 'text-white');
                }, 1000);
            });
        });
    }

    renderFilters();
    renderProducts();
}

document.addEventListener('DOMContentLoaded', initMenu);
