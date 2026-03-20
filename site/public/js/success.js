document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('order_id');
    const points = urlParams.get('points');
    const totalPoints = urlParams.get('total_points');

    if (orderId) {
        const orderIdDisplay = document.getElementById('order-id-display');
        if (orderIdDisplay) {
            orderIdDisplay.innerText = '#' + orderId.split('-')[0].toUpperCase();
        }
    }

    if (points !== null && totalPoints !== null) {
        const container = document.getElementById('loyalty-points-container');
        if (container) {
            container.classList.remove('hidden');
            document.getElementById('earned-points').innerText = points;
            document.getElementById('total-points').innerText = totalPoints;
        }
    }
});
