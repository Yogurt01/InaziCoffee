import { supabase } from '../lib/supabase.js';

document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('orders-container');
    
    // Using a reliable ding sound from Soundjay (which allows hotlinking for public apps)
    const notificationSound = new Audio('https://www.soundjay.com/buttons/sounds/button-09.mp3');

    document.getElementById('test-audio').addEventListener('click', () => {
        notificationSound.play().catch(e => console.error(e));
    });

    async function loadOrders() {
        const { data: orders, error } = await supabase
            .from('orders')
            .select(`
                *,
                order_items (
                    quantity,
                    products ( name )
                ),
                customers ( phone_number, full_name )
            `)
            .eq('status', 'pending')
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error loading orders:', error);
            container.innerHTML = `<p class="text-red-600 font-bold p-4 bg-white neo-border neo-shadow">Error: ${error.message}</p>`;
            return;
        }

        renderOrders(orders);
    }

    function renderOrders(orders) {
        if (!orders || orders.length === 0) {
            container.innerHTML = '<div class="col-span-full text-center p-12 bg-white neo-border neo-shadow-lg"><p class="text-2xl font-black uppercase tracking-widest text-slate-400">No Pending Orders</p></div>';
            return;
        }

        container.innerHTML = orders.map(order => `
            <div class="bg-white neo-border neo-shadow-lg p-6 flex flex-col justify-between" id="order-${order.id}">
                <div>
                    <div class="flex justify-between items-start mb-4 pb-4 border-b-3 border-black">
                        <h3 class="text-3xl font-black uppercase tracking-tighter">#${order.id.split('-')[0]}</h3>
                        <span class="bg-neo-beige text-black px-3 py-1 font-bold text-xs uppercase neo-border">${order.payment_method}</span>
                    </div>
                    
                    <div class="mb-4">
                        <p class="font-bold text-lg uppercase">${order.customers?.full_name || 'Guest'}</p>
                        <p class="text-sm font-bold text-slate-500">${order.customers?.phone_number}</p>
                    </div>

                    <ul class="space-y-2 mb-6 font-bold text-lg">
                        ${order.order_items.map(item => `
                            <li class="flex items-center gap-2">
                                <span class="bg-black text-white px-2 py-0.5 text-sm neo-border">${item.quantity}x</span>
                                <span>${item.products.name}</span>
                            </li>
                        `).join('')}
                    </ul>
                </div>
                
                <div class="flex items-center justify-between pt-4 border-t-3 border-black">
                    <span class="text-2xl font-black">$${order.total_amount.toFixed(2)}</span>
                    <button class="bg-primary text-black px-6 py-3 font-black uppercase neo-border neo-shadow-active hover:bg-primary/80 transition-all confirm-btn" data-id="${order.id}">
                        Confirm
                    </button>
                </div>
            </div>
        `).join('');

        document.querySelectorAll('.confirm-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.target.getAttribute('data-id');
                const originalText = e.target.innerText;
                
                e.target.innerText = "WAIT...";
                e.target.disabled = true;
                
                const { error } = await supabase
                    .from('orders')
                    .update({ status: 'preparing' })
                    .eq('id', id);

                if (error) {
                    console.error("Error updating order:", error);
                    alert("Failed to confirm: " + error.message);
                    e.target.innerText = originalText;
                    e.target.disabled = false;
                } else {
                    document.getElementById(`order-${id}`).remove();
                    if (container.children.length === 0) {
                        renderOrders([]); // Trigger empty state
                    }
                }
            });
        });
    }

    // Subscribe to new orders
    supabase
      .channel('public:orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, payload => {
          if (payload.new.status === 'pending') {
              notificationSound.play().catch(e => console.log("Autoplay blocked, user must interact first."));
              loadOrders();
          }
      })
      .subscribe();

    loadOrders();
});
