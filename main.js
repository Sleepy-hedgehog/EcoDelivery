// Modal Functions
function openModal(type) {
    const overlay = document.getElementById('modal-overlay');
    const allModals = document.querySelectorAll('.modal-content');
    
    // Hide all modals first
    allModals.forEach(modal => modal.classList.add('hidden'));
    overlay.classList.remove('hidden');
    
    // Show specific modal
    if (type === 'order') {
        document.getElementById('modal-order').classList.remove('hidden');
    } else if (type === 'login') {
        document.getElementById('modal-login').classList.remove('hidden');
    } else if (type === 'register') {
        // For demo, show info modal with different text
        showInfoModal('Регистрация', 'Регистрация нового пользователя. Форма в разработке.');
    } else if (type === 'catalog') {
        showInfoModal('Каталог', 'Полный каталог продуктов доступен после регистрации. Скидка 10% на первый заказ!');
    } else if (type === 'social') {
        showInfoModal('Социальные сети', 'Мы в Instagram, Twitter и Facebook. Подпишитесь, чтобы следить за акциями!');
    } else if (type === 'privacy') {
        showInfoModal('Политика конфиденциальности', 'Мы защищаем ваши данные. Никакого спама, только полезная информация об экологии.');
    } else if (type === 'terms') {
        showInfoModal('Условия использования', 'Используя наш сервис, вы заботитесь о планете. Спасибо!');
    } else {
        showInfoModal('Информация', 'Раздел в разработке');
    }
    
    // Re-init icons for modal
    if (window.lucide) {
        lucide.createIcons();
    }
}

function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    const allModals = document.querySelectorAll('.modal-content');
    
    overlay.classList.add('hidden');
    allModals.forEach(modal => modal.classList.add('hidden'));
}

function switchModal(type) {
    closeModal();
    setTimeout(() => openModal(type), 100);
}

function showInfoModal(title, text) {
    document.getElementById('info-title').textContent = title;
    document.getElementById('info-text').textContent = text;
    document.getElementById('modal-info').classList.remove('hidden');
}

// Close modal on outside click
document.getElementById('modal-overlay').addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// Mobile Menu
function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    menu.classList.toggle('hidden');
}

// Cart Functions
let cart = [];

function addToCart(productName) {
    cart.push(productName);
    showToast(`${productName} добавлен в корзину!`);
    
    // Update cart icon if exists
    const cartBadge = document.getElementById('cart-count');
    if (cartBadge) {
        cartBadge.textContent = cart.length;
    }
}

// ==========================================
// КОНФИГУРАЦИЯ: Получите бесплатный ключ на https://web3forms.com/
// Вставьте ключ ниже (200 писем/месяц бесплатно, работает в РФ)
const WEB3FORMS_ACCESS_KEY = '4b30a79c-a105-41b6-bde1-52159a1b45e1'; 
// ==========================================

// Form Handlers
function handleOrder(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    
    // Add order details
    const orderDetails = cart.length > 0 ? cart.join(', ') : 'Не выбраны продукты из каталога';
    const date = new Date().toLocaleString('ru-RU');
    const name = formData.get('name') || '';
    const phone = formData.get('phone') || '';
    const address = formData.get('address') || '';
    
    // Если ключ настроен (не дефолтный) - используем Web3Forms API
    if (WEB3FORMS_ACCESS_KEY && WEB3FORMS_ACCESS_KEY !== '4b30a79c-a105-41b6-bde1-52159a1b45e1') {
        // Подготовка данных для Web3Forms
        const web3Data = new FormData();
        web3Data.append('access_key', WEB3FORMS_ACCESS_KEY);
        web3Data.append('subject', `Новый заказ EcoDelivery от ${name}`);
        web3Data.append('from_name', 'EcoDelivery Website');
        web3Data.append('to', 'brodiana0@gmail.com');
        web3Data.append('name', name);
        web3Data.append('phone', phone);
        web3Data.append('address', address);
        web3Data.append('order_details', orderDetails);
        web3Data.append('order_time', date);
        web3Data.append('message', `
Новый заказ с сайта EcoDelivery:

👤 Имя: ${name}
📞 Телефон: ${phone}
📍 Адрес: ${address}
🛒 Заказ: ${orderDetails}
🕐 Время: ${date}

---
Отправлено с сайта EcoDelivery
        `);
        
        // Отправка через Web3Forms (работает в РФ без VPN)
        fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            body: web3Data
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                closeModal();
                showToast('Заказ успешно отправлен на brodiana0@gmail.com!');
                cart = []; // Clear cart
                form.reset();
                
                setTimeout(() => {
                    showToast('Мы свяжемся с вами в ближайшее время 📞');
                }, 3000);
            } else {
                throw new Error(data.message || 'Ошибка отправки');
            }
        })
        .catch(error => {
            console.error('Web3Forms error:', error);
            // Fallback на mailto если API не сработал
            sendViaMailto(name, phone, address, orderDetails, date);
        });
    } else {
        // Если ключ не настроен - используем mailto fallback (100% работает в РФ)
        sendViaMailto(name, phone, address, orderDetails, date);
    }
}

// Fallback функция - открывает почтовый клиент пользователя с заполненным письмом
function sendViaMailto(name, phone, address, orderDetails, date) {
    const subject = encodeURIComponent(`Новый заказ EcoDelivery от ${name}`);
    const body = encodeURIComponent(
`Новый заказ с сайта EcoDelivery:

👤 Имя: ${name}
📞 Телефон: ${phone}
📍 Адрес: ${address}
🛒 Заказ: ${orderDetails}
🕐 Время: ${date}

---
Пожалуйста, свяжитесь с клиентом для подтверждения заказа.`
    );
    
    // Открываем почтовый клиент пользователя
    window.location.href = `mailto:brodiana0@gmail.com?subject=${subject}&body=${body}`;
    
    closeModal();
    showToast('Открываем ваш почтовый клиент...');
    
    setTimeout(() => {
        showToast('Нажмите "Отправить" в открывшемся окне почты 📧');
    }, 2000);
    
    cart = []; // Clear cart
}

function handleLogin(e) {
    e.preventDefault();
    closeModal();
    showToast('Добро пожаловать! Вы успешно вошли.');
}

// Toast Notification
function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    
    toastMessage.textContent = message;
    toast.classList.remove('translate-y-20');
    
    setTimeout(() => {
        toast.classList.add('translate-y-20');
    }, 3000);
}

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            // Close mobile menu if open
            document.getElementById('mobile-menu').classList.add('hidden');
        }
    });
});

// Navbar scroll effect
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('nav');
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.classList.add('shadow-md');
    } else {
        navbar.classList.remove('shadow-md');
    }
    
    lastScroll = currentScroll;
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animateElements = document.querySelectorAll('.group');
    animateElements.forEach(el => {
        el.style.opacity = '0.9';
        el.style.transform = 'translateY(10px)';
        el.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        observer.observe(el);
    });
});