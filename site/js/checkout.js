import { supabase } from '../lib/supabase.js';
import { getCart, saveCart, emptyCart } from './cart.js';

document.addEventListener('DOMContentLoaded', () => {
    const cartContainer = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('cart-total-price');
    const orderBtn = document.getElementById('place-order-btn');
    const phoneInput = document.getElementById('checkout-phone');
    const nameInput = document.getElementById('checkout-name');

    let processing = false;

    function renderCart() {
        if (!cartContainer) return;
        const cart = getCart();
        let total = 0;

        if (cart.length === 0) {
            cartContainer.innerHTML = '<p class="p-4 font-bold text-slate-500">Your cart is empty.</p>';
            totalEl.innerText = '$0.00';
            orderBtn.disabled = true;
            orderBtn.classList.add('opacity-50', 'cursor-not-allowed');
            return;
        }

        orderBtn.disabled = false;
        orderBtn.classList.remove('opacity-50', 'cursor-not-allowed');

        cartContainer.innerHTML = cart.map(item => {
            const itemTotal = item.product.price * item.quantity;
            total += itemTotal;
            return `
            <div class="flex items-center gap-4 bg-white p-4 neo-border neo-shadow">
                <div class="size-20 neo-border overflow-hidden shrink-0 flex items-center justify-center bg-neo-beige">
                    <span class="material-symbols-outlined text-4xl">local_cafe</span>
                </div>
                <div class="flex-1">
                    <h3 class="font-display font-bold text-lg uppercase leading-none">${item.product.name}</h3>
                    <p class="font-body text-slate-600 mt-1">$${item.product.price.toFixed(2)}</p>
                </div>
                <div class="flex items-center neo-border bg-[#f8f6f6]">
                    <button class="size-10 font-bold border-r-3 border-black hover:bg-primary/20" onclick="window.updateQuantity('${item.id}', -1)">-</button>
                    <span class="px-4 font-bold font-display">${item.quantity}</span>
                    <button class="size-10 font-bold border-l-3 border-black hover:bg-primary/20" onclick="window.updateQuantity('${item.id}', 1)">+</button>
                </div>
            </div>
            `;
        }).join('');

        totalEl.innerText = '$' + total.toFixed(2);
    }

    window.updateQuantity = (id, delta) => {
        const cart = getCart();
        const item = cart.find(i => i.id === id);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                cart.splice(cart.indexOf(item), 1);
            }
            saveCart(cart);
            renderCart();
        }
    };

    renderCart();

    if (orderBtn) {
        orderBtn.addEventListener('click', async () => {
            if (processing) return;

            const phone = phoneInput.value.trim();
            const name = nameInput.value.trim();
            
            if (!phone) {
                alert('Please enter your phone number. This is required for loyalty points.');
                phoneInput.focus();
                return;
            }

            processing = true;
            orderBtn.innerText = "Processing...";

            try {
                // 1. Check or Create customer
                let { data: customerData, error: customerError } = await supabase
                    .from('customers')
                    .select('*')
                    .eq('phone_number', phone)
                    .single();

                if (customerError && customerError.code === 'PGRST116') {
                    // Not found, create
                    const { data: newCustomer, error: insertError } = await supabase
                        .from('customers')
                        .insert([{ phone_number: phone, full_name: name || 'Guest' }])
                        .select()
                        .single();
                    
                    if (insertError) throw insertError;
                    customerData = newCustomer;
                } else if (customerError) {
                    throw customerError;
                }

                const cart = getCart();
                const total = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

                // 2. Insert Order
                const { data: orderData, error: orderError } = await supabase
                    .from('orders')
                    .insert([{
                        customer_id: customerData.id,
                        total_amount: total,
                        payment_method: 'QR',
                        status: 'pending'
                    }])
                    .select()
                    .single();

                if (orderError) throw orderError;

                // 3. Insert Order Items
                const itemsToInsert = cart.map(item => ({
                    order_id: orderData.id,
                    product_id: item.product.id,
                    quantity: item.quantity,
                    base_price: item.product.price
                }));

                const { error: itemsError } = await supabase
                    .from('order_items')
                    .insert(itemsToInsert);

                if (itemsError) throw itemsError;

                // 4. Wait for Barista Confirmation
                emptyCart();
                orderBtn.innerText = "Awaiting Barista Confirmation...";
                
                supabase.channel(`order-${orderData.id}`)
                  .on(
                    'postgres_changes',
                    {
                      event: 'UPDATE',
                      schema: 'public',
                      table: 'orders',
                      filter: `id=eq.${orderData.id}`
                    },
                    (payload) => {
                      if (payload.new.status === 'preparing') {
                         window.location.href = `success.html?order_id=${orderData.id}&points=${Math.floor(total/10000)}&total_points=${customerData.loyalty_points}`;
                      }
                    }
                  )
                  .subscribe();

            } catch (err) {
                console.error(err);
                alert('Failed to place order: ' + err.message);
                processing = false;
                orderBtn.innerText = "Place Order";
            }
        });
    }
});
