// Datos del carrito (simulados desde localStorage o sessionStorage)
let cartItems = [];
let currentStep = 1;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadCartItems();
    initCheckoutProcess();
    updateOrderSummary();
    initEventListeners();
});

// Cargar items del carrito
function loadCartItems() {
    // En una implementación real, esto vendría de localStorage o una API
    const savedCart = localStorage.getItem('gorrasPulcoCart');
    if (savedCart) {
        cartItems = JSON.parse(savedCart);
    } else {
        // Datos de ejemplo para demostración
        cartItems = [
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
        ];
    }
}

// Inicializar proceso de checkout
function initCheckoutProcess() {
    showStep(1);
    updateProgressBar();
}

// Mostrar paso actual
function showStep(step) {
    // Ocultar todos los pasos
    document.querySelectorAll('.form-step').forEach(step => {
        step.classList.remove('active');
    });
    
    // Mostrar paso actual
    document.getElementById(`step-${step}`).classList.add('active');
    currentStep = step;
    
    // Actualizar barra de progreso
    updateProgressBar();
}

// Actualizar barra de progreso
function updateProgressBar() {
    const steps = document.querySelectorAll('.progress-step');
    steps.forEach((step, index) => {
        step.classList.remove('active');
        if (index + 1 <= currentStep) {
            step.classList.add('active');
        }
    });
}

// Inicializar event listeners
function initEventListeners() {
    // Botones de siguiente paso
    document.querySelectorAll('.next-step-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const nextStep = parseInt(this.getAttribute('data-next'));
            if (validateStep(currentStep)) {
                showStep(nextStep);
                if (nextStep === 3) {
                    updateConfirmationStep();
                }
            }
        });
    });
    
    // Botones de paso anterior
    document.querySelectorAll('.prev-step-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const prevStep = parseInt(this.getAttribute('data-prev'));
            showStep(prevStep);
        });
    });
    
    // Métodos de pago
    document.querySelectorAll('.payment-method').forEach(method => {
        method.addEventListener('click', function() {
            document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('active'));
            this.classList.add('active');
            
            const methodType = this.getAttribute('data-method');
            document.querySelectorAll('.payment-form').forEach(form => form.style.display = 'none');
            document.getElementById(`${methodType}-form`).style.display = 'block';
        });
    });
    
    // Formato de número de tarjeta
    document.getElementById('numero-tarjeta').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formattedValue;
    });
    
    // Formato de fecha de vencimiento
    document.getElementById('fecha-vencimiento').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\//g, '').replace(/[^0-9]/gi, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        e.target.value = value;
    });
    
    // Solo números para CVV
    document.getElementById('cvv').addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/[^0-9]/gi, '');
    });
    
    // Confirmar compra
    document.getElementById('confirm-purchase').addEventListener('click', processPayment);
    
    // Nueva orden
    document.getElementById('new-order-btn')?.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = 'index.html';
    });
}

// Validar paso actual
function validateStep(step) {
    switch(step) {
        case 1:
            return validateShippingInfo();
        case 2:
            return validatePaymentInfo();
        case 3:
            return validateConfirmation();
        default:
            return true;
    }
}

// Validar información de envío
function validateShippingInfo() {
    const requiredFields = ['nombre', 'telefono', 'email', 'direccion', 'ciudad', 'estado', 'cp'];
    let isValid = true;
    
    requiredFields.forEach(field => {
        const input = document.getElementById(field);
        if (!input.value.trim()) {
            input.style.borderColor = 'var(--danger)';
            isValid = false;
        } else {
            input.style.borderColor = '#ddd';
        }
    });
    
    if (!isValid) {
        alert('Por favor, completa todos los campos obligatorios.');
    }
    
    return isValid;
}

// Validar información de pago
function validatePaymentInfo() {
    const selectedMethod = document.querySelector('.payment-method.active').getAttribute('data-method');
    
    if (selectedMethod === 'tarjeta') {
        const cardNumber = document.getElementById('numero-tarjeta').value.replace(/\s/g, '');
        const expiryDate = document.getElementById('fecha-vencimiento').value;
        const cvv = document.getElementById('cvv').value;
        const cardName = document.getElementById('nombre-tarjeta').value;
        
        if (cardNumber.length !== 16 || !/^\d+$/.test(cardNumber)) {
            alert('Por favor, ingresa un número de tarjeta válido (16 dígitos).');
            return false;
        }
        
        if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
            alert('Por favor, ingresa una fecha de vencimiento válida (MM/AA).');
            return false;
        }
        
        if (cvv.length !== 3 || !/^\d+$/.test(cvv)) {
            alert('Por favor, ingresa un CVV válido (3 dígitos).');
            return false;
        }
        
        if (!cardName.trim()) {
            alert('Por favor, ingresa el nombre que aparece en la tarjeta.');
            return false;
        }
    }
    
    return true;
}

// Validar confirmación
function validateConfirmation() {
    if (!document.getElementById('accept-terms').checked) {
        alert('Debes aceptar los términos y condiciones para continuar.');
        return false;
    }
    return true;
}

// Actualizar resumen del pedido
function updateOrderSummary() {
    const orderItems = document.getElementById('order-items');
    orderItems.innerHTML = '';
    
    let subtotal = 0;
    
    cartItems.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const itemElement = document.createElement('div');
        itemElement.className = 'order-item';
        itemElement.innerHTML = `
            <div class="item-image">
                <img src="${item.image}" alt="${item.name}" onerror="handleImageError(this)">
            </div>
            <div class="item-details">
                <div class="item-name">${item.name}</div>
                <div class="item-size">Talla: ${item.size}</div>
                <div class="item-quantity">Cantidad: ${item.quantity}</div>
            </div>
            <div class="item-price">$${itemTotal} MXN</div>
        `;
        orderItems.appendChild(itemElement);
    });
    
    const shipping = 50.00;
    const taxes = subtotal * 0.16; // 16% IVA
    const total = subtotal + shipping + taxes;
    
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)} MXN`;
    document.getElementById('shipping-cost').textContent = `$${shipping.toFixed(2)} MXN`;
    document.getElementById('taxes').textContent = `$${taxes.toFixed(2)} MXN`;
    document.getElementById('grand-total').textContent = `$${total.toFixed(2)} MXN`;
}

// Actualizar paso de confirmación
function updateConfirmationStep() {
    const nombre = document.getElementById('nombre').value;
    const direccion = document.getElementById('direccion').value;
    const ciudad = document.getElementById('ciudad').value;
    const estado = document.getElementById('estado').value;
    const cp = document.getElementById('cp').value;
    
    document.getElementById('shipping-address').textContent = `${nombre}, ${direccion}, ${ciudad}, ${estado}, ${cp}`;
    
    // Actualizar resumen en confirmación
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 50.00;
    const taxes = subtotal * 0.16;
    const total = subtotal + shipping + taxes;
    
    document.getElementById('summary-products').textContent = `$${subtotal.toFixed(2)} MXN`;
    document.getElementById('summary-shipping').textContent = `$${shipping.toFixed(2)} MXN`;
    document.getElementById('summary-taxes').textContent = `$${taxes.toFixed(2)} MXN`;
    document.getElementById('summary-total').textContent = `$${total.toFixed(2)} MXN`;
}

// Procesar pago
function processPayment() {
    // Simular procesamiento de pago
    const submitBtn = document.getElementById('confirm-purchase');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
    submitBtn.disabled = true;
    
    // Simular delay de procesamiento
    setTimeout(() => {
        // Guardar información de la orden
        saveOrderData();
        
        // Redirigir a página de seguimiento
        window.location.href = 'seguimiento.html';
    }, 2000);
}

// Guardar datos de la orden
function saveOrderData() {
    const orderData = {
        id: 'GP-' + Date.now(),
        date: new Date().toISOString(),
        items: cartItems,
        shipping: {
            nombre: document.getElementById('nombre').value,
            telefono: document.getElementById('telefono').value,
            email: document.getElementById('email').value,
            direccion: document.getElementById('direccion').value,
            ciudad: document.getElementById('ciudad').value,
            estado: document.getElementById('estado').value,
            cp: document.getElementById('cp').value,
            instrucciones: document.getElementById('instrucciones').value
        },
        payment: {
            method: document.querySelector('.payment-method.active').getAttribute('data-method')
        },
        total: calculateTotal()
    };
    
    localStorage.setItem('gorrasPulcoCurrentOrder', JSON.stringify(orderData));
    localStorage.removeItem('gorrasPulcoCart'); // Limpiar carrito
}

// Calcular total
function calculateTotal() {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 50.00;
    const taxes = subtotal * 0.16;
    return subtotal + shipping + taxes;
}

// Función para manejar imágenes faltantes
function handleImageError(img) {
    img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjOTk5Ij5JbWFnZW4gbm8gZGlzcG9uaWJsZTwvdGV4dD48L3N2Zz4=';
    img.alt = 'Imagen no disponible';
}