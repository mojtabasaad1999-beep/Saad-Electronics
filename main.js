
(function() {
    'use strict';

    // State
    let currentLanguage = localStorage.getItem('language') || 'ar';
    let isMobileMenuOpen = false;

    // DOM Elements
    const html = document.documentElement;
    const langToggle = document.getElementById('langToggle');
    const langToggleMobile = document.getElementById('langToggleMobile');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const navbar = document.getElementById('navbar');
    const contactForm = document.getElementById('contactForm');
    const currentYearEl = document.getElementById('currentYear');

    // Initialize
    function init() {
        setLanguage(currentLanguage);
        setupEventListeners();
        setCurrentYear();
        setupSmoothScrolling();
        setupNavbarScroll();
        setupActiveNavigation();
    }

    // Set current year in footer
    function setCurrentYear() {
        if (currentYearEl) {
            currentYearEl.textContent = new Date().getFullYear();
        }
    }

    // Language System
    function setLanguage(lang) {
        currentLanguage = lang;
        localStorage.setItem('language', lang);

        // Update HTML attributes
        html.lang = lang;
        html.dir = lang === 'ar' ? 'rtl' : 'ltr';

        // Update all translatable elements
        document.querySelectorAll('[data-ar][data-en]').forEach(el => {
            el.textContent = el.getAttribute(`data-${lang}`);
        });

        // Update placeholders
        document.querySelectorAll('[data-placeholder-ar][data-placeholder-en]').forEach(el => {
            el.placeholder = el.getAttribute(`data-placeholder-${lang}`);
        });

        // Update language toggle buttons
        if (langToggle) {
            langToggle.textContent = lang === 'ar' ? 'EN' : 'عربي';
        }
        if (langToggleMobile) {
            langToggleMobile.textContent = lang === 'ar' ? 'English' : 'عربي';
        }
    }

    function toggleLanguage() {
        const newLang = currentLanguage === 'ar' ? 'en' : 'ar';
        setLanguage(newLang);
    }

    // Mobile Menu
    function toggleMobileMenu() {
        isMobileMenuOpen = !isMobileMenuOpen;
        
        const menuIcon = mobileMenuBtn.querySelector('.menu-icon');
        const closeIcon = mobileMenuBtn.querySelector('.close-icon');

        if (isMobileMenuOpen) {
            mobileMenu.classList.remove('hidden');
            menuIcon.classList.add('hidden');
            closeIcon.classList.remove('hidden');
        } else {
            mobileMenu.classList.add('hidden');
            menuIcon.classList.remove('hidden');
            closeIcon.classList.add('hidden');
        }
    }

    function closeMobileMenu() {
        if (isMobileMenuOpen) {
            toggleMobileMenu();
        }
    }

    // Navbar scroll effect
    function setupNavbarScroll() {
        let lastScroll = 0;

        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            
            if (currentScroll > 100) {
                navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
            } else {
                navbar.style.boxShadow = 'none';
            }

            lastScroll = currentScroll;
        });
    }

    // Smooth scrolling for anchor links
    function setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    const navbarHeight = navbar.offsetHeight;
                    const targetPosition = targetElement.offsetTop - navbarHeight;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });

                    // Close mobile menu if open
                    closeMobileMenu();

                    // Update active nav link
                    updateActiveNav(targetId);
                }
            });
        });
    }

    // Active navigation highlighting
    function setupActiveNavigation() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link, .mobile-link');

        function updateOnScroll() {
            const scrollPosition = window.scrollY + navbar.offsetHeight + 100;

            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                const sectionId = '#' + section.getAttribute('id');

                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    updateActiveNav(sectionId);
                }
            });
        }

        window.addEventListener('scroll', updateOnScroll);
        updateOnScroll();
    }

    function updateActiveNav(targetId) {
        document.querySelectorAll('.nav-link, .mobile-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === targetId) {
                link.classList.add('active');
            }
        });
    }

    // Contact Form Handler
    function handleFormSubmit(e) {
        e.preventDefault();

        const formData = new FormData(contactForm);
        const name = formData.get('name');
        const phone = formData.get('phone');
        const service = formData.get('service');
        const message = formData.get('message');

        // Get service name in current language
        const serviceSelect = document.getElementById('serviceSelect');
        const selectedOption = serviceSelect.options[serviceSelect.selectedIndex];
        const serviceName = selectedOption.getAttribute(`data-${currentLanguage}`) || service;

        // Construct WhatsApp message
        let whatsappMessage;
        if (currentLanguage === 'ar') {
            whatsappMessage = `مرحباً، أنا ${name}
رقم الهاتف: ${phone}
الخدمة المطلوبة: ${serviceName}
الرسالة: ${message}`;
        } else {
            whatsappMessage = `Hello, I am ${name}
Phone: ${phone}
Service needed: ${serviceName}
Message: ${message}`;
        }

        // Open WhatsApp with pre-filled message
        const whatsappUrl = `https://wa.me/96170748154?text=${encodeURIComponent(whatsappMessage)}`;
        window.open(whatsappUrl, '_blank');

        // Show success feedback
        showToast(
            currentLanguage === 'ar' ? 'تم فتح واتساب' : 'WhatsApp Opened',
            currentLanguage === 'ar' ? 'سيتم توجيهك إلى واتساب لإكمال الرسالة' : 'You will be redirected to WhatsApp to complete the message'
        );
    }

    // Toast notification
    function showToast(title, message) {
        // Create toast element
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `
            <div class="toast-content">
                <strong>${title}</strong>
                <p>${message}</p>
            </div>
        `;

        // Add styles
        toast.style.cssText = `
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            left: 2rem;
            max-width: 400px;
            margin-left: auto;
            background: hsl(230, 20%, 15%);
            border: 1px solid hsla(43, 96%, 58%, 0.3);
            border-radius: 0.75rem;
            padding: 1rem 1.5rem;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
            z-index: 9999;
            animation: slideIn 0.3s ease;
        `;

        // Update position for RTL
        if (currentLanguage === 'ar') {
            toast.style.right = 'auto';
            toast.style.left = '2rem';
        }

        // Add animation keyframes if not exists
        if (!document.getElementById('toast-styles')) {
            const style = document.createElement('style');
            style.id = 'toast-styles';
            style.textContent = `
                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                @keyframes slideOut {
                    from {
                        opacity: 1;
                        transform: translateY(0);
                    }
                    to {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                }
                .toast-content strong {
                    display: block;
                    color: hsl(60, 9%, 98%);
                    margin-bottom: 0.25rem;
                }
                .toast-content p {
                    color: hsl(230, 10%, 60%);
                    font-size: 0.875rem;
                    margin: 0;
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(toast);

        // Remove toast after 4 seconds
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 4000);
    }

    // Event Listeners
    function setupEventListeners() {
        // Language toggles
        if (langToggle) {
            langToggle.addEventListener('click', toggleLanguage);
        }
        if (langToggleMobile) {
            langToggleMobile.addEventListener('click', toggleLanguage);
        }

        // Mobile menu
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', toggleMobileMenu);
        }

        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (isMobileMenuOpen && 
                !mobileMenu.contains(e.target) && 
                !mobileMenuBtn.contains(e.target)) {
                closeMobileMenu();
            }
        });

        // Contact form
        if (contactForm) {
            contactForm.addEventListener('submit', handleFormSubmit);
        }

        // Close mobile menu on window resize
        window.addEventListener('resize', () => {
            if (window.innerWidth >= 768 && isMobileMenuOpen) {
                closeMobileMenu();
            }
        });
    }

    // Run initialization when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
