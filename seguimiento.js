// Datos de la orden actual
let currentOrder = null;
let countdownInterval = null;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadOrderData();
    initTrackingPage();
    startCountdown();
    simulateOrderProgress();
});

// Cargar datos de la orden
function loadOrderData() {
    const savedOrder = localStorage.getItem('gorrasPulcoCurrentOrder');
    if (savedOrder) {
        currentOrder = JSON.parse(savedOrder);
    } else {
        // Datos de ejemplo para demostración
        currentOrder = {
            id: 'GP-2025001',
            date: new Date().toISOString(),
            items: [
                {
                    id: 1,
                    name: "Gorra New Era Flag 9FORTY Ajustable Azul",
                    price: 599,
                    quantity: 1,
                    size: "M",
                    image: "img/Gorra New Era Flag 9FORTY Ajustable Azul/1.png"
                },
                {
                    id: 3,
                    name: "Gorra Tonal 9FORTY Ajustable Negra New Era",
                    price: 649,
                    quantity: 2,
                    size: "L",
                    image: "img/Gorra Tonal 9FORTY Ajustable Negra New Era/1.png"
                }
            ],
            shipping: {
                nombre: "Juan Pérez García",
                telefono: "7441234567",
                email: "juan.perez@email.com",
                direccion: "Av. Costera Miguel Alemán 123, Col. Centro",
                ciudad: "Acapulco",
                estado: "Guerrero",
                cp: "39300",
                instrucciones: "Llamar antes de entregar"
            },
            payment: {
                method: "tarjeta"
            },
            total: 1546.84
        };
    }
}

// Inicializar página de seguimiento
function initTrackingPage() {
    updateOrderInfo();
    updateTimelineDates();
    setupEventListeners();
}

// Actualizar información de la orden
function updateOrderInfo() {
    if (!currentOrder) return;
    
    document.getElementById('order-id').textContent = currentOrder.id;
    document.getElementById('order-date').textContent = formatDate(currentOrder.date);
    document.getElementById('tracking-total').textContent = `$${currentOrder.total.toFixed(2)} MXN`;
    document.getElementById('tracking-address').textContent = 
        `${currentOrder.shipping.direccion}, ${currentOrder.shipping.ciudad}, ${currentOrder.shipping.estado}, CP: ${currentOrder.shipping.cp}`;
    document.getElementById('tracking-name').textContent = currentOrder.shipping.nombre;
    document.getElementById('tracking-phone').textContent = currentOrder.shipping.telefono;
    document.getElementById('tracking-email').textContent = currentOrder.shipping.email;
    
    updateOrderItems();
}

// Actualizar items de la orden
function updateOrderItems() {
    const itemsContainer = document.getElementById('tracking-order-items');
    itemsContainer.innerHTML = '';
    
    currentOrder.items.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'tracking-order-item';
        itemElement.innerHTML = `
            <div class="item-image">
                <img src="${item.image}" alt="${item.name}" onerror="handleImageError(this)">
            </div>
            <div class="item-info">
                <div class="item-name">${item.name}</div>
                <div class="item-details">Talla: ${item.size} | Cantidad: ${item.quantity}</div>
                <div class="item-price">$${(item.price * item.quantity).toFixed(2)} MXN</div>
            </div>
        `;
        itemsContainer.appendChild(itemElement);
    });
}

// Actualizar fechas de la línea de tiempo
function updateTimelineDates() {
    const orderDate = new Date(currentOrder.date);
    
    // Paso 1: Pedido confirmado (mismo día)
    document.getElementById('step-1-time').textContent = formatDateTime(orderDate);
    
    // Paso 2: En proceso (1 día después)
    const processDate = new Date(orderDate);
    processDate.setDate(processDate.getDate() + 1);
    document.getElementById('step-2-time').textContent = formatDateTime(processDate);
    
    // Paso 3: En camino (2 días después)
    const shippingDate = new Date(orderDate);
    shippingDate.setDate(shippingDate.getDate() + 2);
    document.getElementById('step-3-time').textContent = formatDateTime(shippingDate);
    
    // Paso 4: En reparto (4 días después)
    const deliveryDate = new Date(orderDate);
    deliveryDate.setDate(deliveryDate.getDate() + 4);
    document.getElementById('step-4-time').textContent = formatDateTime(deliveryDate);
    
    // Paso 5: Entregado (5 días después)
    const deliveredDate = new Date(orderDate);
    deliveredDate.setDate(deliveredDate.getDate() + 5);
    document.getElementById('step-5-time').textContent = formatDateTime(deliveredDate);
    
    // Fecha estimada de entrega
    document.getElementById('estimated-delivery-date').textContent = formatDate(deliveredDate);
}

// Configurar event listeners
function setupEventListeners() {
    // Botón de rastrear en paquetería
    document.getElementById('track-package-btn').addEventListener('click', function() {
        window.open('https://www.estafeta.com/Herramientas/Rastreo', '_blank');
    });
    
    // Botón de nueva orden
    document.getElementById('new-order-btn')?.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = 'index.html';
    });
    
    // Auto-refresh cada 30 segundos
    setInterval(updateTrackingStatus, 30000);
}

// Iniciar contador de entrega
function startCountdown() {
    const deliveryDate = new Date(currentOrder.date);
    deliveryDate.setDate(deliveryDate.getDate() + 5); // Entrega en 5 días
    
    updateCountdown(deliveryDate);
    
    countdownInterval = setInterval(() => {
        updateCountdown(deliveryDate);
    }, 1000);
}

// Actualizar contador
function updateCountdown(deliveryDate) {
    const now = new Date();
    const timeRemaining = deliveryDate - now;
    
    if (timeRemaining <= 0) {
        clearInterval(countdownInterval);
        document.getElementById('days').textContent = '00';
        document.getElementById('hours').textContent = '00';
        document.getElementById('minutes').textContent = '00';
        document.getElementById('seconds').textContent = '00';
        return;
    }
    
    const days = Math.floor(timeRemaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000);
    
    document.getElementById('days').textContent = days.toString().padStart(2, '0');
    document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
    document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
    document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');
}

// Simular progreso de la orden (para demostración)
function simulateOrderProgress() {
    const steps = document.querySelectorAll('.timeline-step');
    let currentStep = 1;
    
    // Simular progreso cada 10 segundos (en producción esto vendría del servidor)
    const progressInterval = setInterval(() => {
        if (currentStep <= steps.length) {
            steps.forEach((step, index) => {
                step.classList.remove('completed', 'active');
                if (index < currentStep - 1) {
                    step.classList.add('completed');
                } else if (index === currentStep - 1) {
                    step.classList.add('active');
                }
            });
            currentStep++;
        } else {
            clearInterval(progressInterval);
        }
    }, 10000); // Cambia cada 10 segundos para la demo
}

// Actualizar estado de seguimiento
function updateTrackingStatus() {
    // En una implementación real, aquí se haría una petición al servidor
    // para obtener el estado actual del pedido
    console.log('Actualizando estado de seguimiento...');
}

// Funciones de utilidad
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-MX', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function handleImageError(img) {
    img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjOTk5Ij5JbWFnZW4gbm8gZGlzcG9uaWJsZTwvdGV4dD48L3N2Zz4=';
    img.alt = 'Imagen no disponible';
}