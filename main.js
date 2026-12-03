// ═══════════════════════════════════════
// TIRAZ — Main JavaScript (Optimized)
// ═══════════════════════════════════════

const navigationEntry = performance.getEntriesByType('navigation')[0];
const isPageReload = navigationEntry
    ? navigationEntry.type === 'reload'
    : performance.navigation && performance.navigation.type === 1;

if (isPageReload) {
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }

    window.addEventListener('pageshow', () => {
        setTimeout(() => {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            if ('scrollRestoration' in history) {
                history.scrollRestoration = 'auto';
            }
        }, 50);
    }, { once: true });
}

// ── Preloader Removal (Immediate & Fail-safe) ──
const removePreloader = () => {
    try {
        if (!document.body.classList.contains('loaded')) {
            document.body.classList.add('loaded');
            // Trigger reveals once preloader is gone
            if (typeof reveal === 'function') setTimeout(reveal, 150);
        }
    } catch (e) {
        console.warn('Preloader removal failed', e);
    }
};

// Start preloader removal triggers
document.addEventListener('DOMContentLoaded', () => { setTimeout(removePreloader, 300); });
window.addEventListener('load', removePreloader);
setTimeout(removePreloader, 2500); // 2.5s Absolute fallback

// Initialize Lucide Icons safely
try {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
} catch (e) {
    console.warn('Lucide icons failed to load');
}

// ── Header Scroll Effect ──
const header = document.getElementById('main-header');
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

// ── Mobile Menu ──
const initMobileMenu = () => {
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navBackdrop = document.getElementById('nav-backdrop');
    const sidebarClose = document.getElementById('sidebar-close');

    if (!menuToggle || !navMenu) return;

    const openMenu = () => {
        navMenu.classList.add('active');
        navBackdrop?.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeMenu = () => {
        navMenu.classList.remove('active');
        navBackdrop?.classList.remove('active');
        document.body.style.overflow = '';
    };

    menuToggle.addEventListener('click', openMenu);
    sidebarClose?.addEventListener('click', closeMenu);
    navBackdrop?.addEventListener('click', closeMenu);

    // Close on any link click
    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });
};

// ── Reveal on Scroll ──
const reveal = () => {
    const reveals = document.querySelectorAll('.reveal');
    const wh = window.innerHeight;
    reveals.forEach(el => {
        if (el.getBoundingClientRect().top < wh - 150) {
            el.classList.add('active');
        }
    });
};
window.addEventListener('scroll', reveal, { passive: true });
reveal();


// ── Collections Dropdown ──
const collectionsToggle = document.getElementById('collections-toggle');
const collectionsSubmenu = document.getElementById('collections-submenu');
if (collectionsToggle && collectionsSubmenu) {
    const toggleIcon = collectionsToggle.querySelector('i');
    if (toggleIcon) {
        toggleIcon.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            collectionsToggle.classList.toggle('open');
            collectionsSubmenu.classList.toggle('open');
        });
    }
}

// ── Care Cards Mobile Snap ──
const initCarouselSnap = () => {
    const careCards = document.querySelectorAll('.care-card');
    const observerOptions = {
        root: document.querySelector('.care-cards-premium'),
        rootMargin: '0px',
        threshold: 0.6
    };
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            entry.target.classList.toggle('in-view', entry.isIntersecting);
        });
    }, observerOptions);

    const handleResize = () => {
        if (window.innerWidth <= 768) {
            careCards.forEach(card => cardObserver.observe(card));
        } else {
            careCards.forEach(card => {
                cardObserver.unobserve(card);
                card.classList.remove('in-view');
            });
        }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
};

// ── Collection Slider ──
const initMegaSlider = () => {
    const track = document.getElementById('slider-track');
    const allCards = Array.from(document.querySelectorAll('.slider-card'));
    const lighting = document.getElementById('slider-lighting');
    const genderToggle = document.getElementById('gender-toggle');

    let visibleCards = [...allCards];
    let currentIndex = 1;
    let total = visibleCards.length;
    let isMoving = false;
    let filterPending = false;

    const updateSlider = (index, animate = true) => {
        if (isMoving || total === 0) return;
        if (animate) {
            isMoving = true;
            track.classList.add('sliding');
        }

        const prevIndex = (index - 1 + total) % total;
        const nextIndex = (index + 1) % total;

        visibleCards.forEach((card, i) => {
            card.classList.remove('active', 'prev', 'next');
            card.style.transform = '';
            if (i === index) card.classList.add('active');
            else if (i === prevIndex && total > 1) card.classList.add('prev');
            else if (i === nextIndex && total > 1) card.classList.add('next');
        });

        const activeCategory = visibleCards[index].getAttribute('data-category');
        lighting.className = `slider-bg-lighting ${activeCategory}-light`;

        if (animate) {
            setTimeout(() => {
                track.classList.remove('sliding');
                isMoving = false;
                if (filterPending) {
                    filterPending = false;
                    filterCards();
                }
            }, 800);
        }
    };

    const filterCards = () => {
        if (isMoving) {
            filterPending = true;
            return;
        }

        const isFemale = genderToggle && genderToggle.checked;
        visibleCards = allCards.filter(card => {
            const gender = card.getAttribute('data-gender');
            if (isFemale && gender === 'male') {
                card.style.display = 'none';
                return false;
            }
            if (!isFemale && gender === 'female') {
                card.style.display = 'none';
                return false;
            }

            // Dynamic renaming for Shatush card
            if (card.getAttribute('data-category') === 'shatush') {
                const header = card.querySelector('.card-mega-header');
                if (header) {
                    const lang = document.documentElement.lang || 'en';
                    if (isFemale) {
                        header.textContent = translations[lang].slider_womens_shawls;
                    } else {
                        header.textContent = translations[lang].slider_shatush;
                    }
                }
            }

            card.style.display = '';
            return true;
        });
        total = visibleCards.length;
        currentIndex = 0;
        allCards.forEach(card => card.classList.remove('active', 'prev', 'next'));
        updateSlider(currentIndex, false);
    };

    if (genderToggle) genderToggle.addEventListener('change', filterCards);

    const goNext = () => { if (!isMoving) { currentIndex = (currentIndex + 1) % total; updateSlider(currentIndex); } };
    const goPrev = () => { if (!isMoving) { currentIndex = (currentIndex - 1 + total) % total; updateSlider(currentIndex); } };

    // Swipe
    let touchStartX = 0, touchTarget = null;
    track.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; touchTarget = e.target; }, { passive: true });
    track.addEventListener('touchend', e => {
        if (isMoving) return;
        if (touchTarget && touchTarget.closest('.card-action-bar')) return;
        const diff = touchStartX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 50) { diff > 0 ? goNext() : goPrev(); }
    }, { passive: true });

    updateSlider(currentIndex);

    // Globalize filterCards to be callable on language change
    window.filterCardsGlobal = filterCards;
};

// ── Modal Logic ──
function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) { modal.classList.add('active'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) { modal.classList.remove('active'); document.body.style.overflow = ''; }
}
// ── Contact Modal Logic ──
function openContact() {
    const overlay = document.getElementById('contact-overlay');
    if (overlay) {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock scrolling
        
        // Close mobile menu if it was open
        const navMenu = document.getElementById('nav-menu');
        const navBackdrop = document.getElementById('nav-backdrop');
        if (navMenu?.classList.contains('active')) {
            navMenu.classList.remove('active');
            navBackdrop?.classList.remove('active');
            const menuToggle = document.getElementById('menu-toggle');
            if (menuToggle) menuToggle.innerHTML = '<i data-lucide="menu"></i>';
            lucide.createIcons();
        }

        // Reset all reveals first
        document.querySelectorAll('#contact-overlay .reveal-up').forEach(el => el.classList.remove('active'));
        
        // Trigger Reveal Animations with a sophisticated staggered delay
        setTimeout(() => {
            const reveals = document.querySelectorAll('#contact-overlay .reveal-up');
            reveals.forEach((el, index) => {
                setTimeout(() => {
                    el.classList.add('active');
                }, index * 150);
            });
        }, 600);
    }
}

function openMindfulness() {
    const overlay = document.getElementById('mindfulness-overlay');
    if (overlay) {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Close mobile menu if it was open
        const navMenu = document.getElementById('nav-menu');
        const navBackdrop = document.getElementById('nav-backdrop');
        if (navMenu?.classList.contains('active')) {
            navMenu.classList.remove('active');
            navBackdrop?.classList.remove('active');
        }

        // Reset all reveals first
        document.querySelectorAll('#mindfulness-overlay .reveal-up').forEach(el => el.classList.remove('active'));
        
        // Trigger Reveal Animations with a sophisticated staggered delay
        setTimeout(() => {
            const reveals = document.querySelectorAll('#mindfulness-overlay .reveal-up');
            reveals.forEach((el, index) => {
                setTimeout(() => {
                    el.classList.add('active');
                }, index * 150);
            });
        }, 600);
    }
}

function closeMindfulness() {
    const overlay = document.getElementById('mindfulness-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        
        const reveals = document.querySelectorAll('#mindfulness-overlay .reveal-up');
        reveals.forEach(el => el.classList.remove('active'));
    }
}

function closeContact() {
    const overlay = document.getElementById('contact-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = ''; // Unlock scrolling
        
        // Reset reveal animations
        const reveals = document.querySelectorAll('.reveal-up');
        reveals.forEach(el => el.classList.remove('active'));
    }
}

function initContactReveal() {
    const reveals = document.querySelectorAll('.reveal-up');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, {
        threshold: 0.1,
        root: document.querySelector('.contact-modal-scroll-area')
    });

    reveals.forEach(el => observer.observe(el));
}

// Global aliases for inline onclick handlers
function openShatushModal() { openModal('shatush-modal'); }
function closeShatushModal() { closeModal('shatush-modal'); }
function openPashminaModal() { openModal('pashmina-modal'); }
function closePashminaModal() { closeModal('pashmina-modal'); }
function openTurmaModal() { openModal('turma-modal'); }
function closeTurmaModal() { closeModal('turma-modal'); }

Object.assign(window, {
    openContact,
    openMindfulness,
    closeMindfulness,
    closeContact,
    openShatushModal,
    closeShatushModal,
    openPashminaModal,
    closePashminaModal,
    openTurmaModal,
    closeTurmaModal
});

// Close modals/overlays on backdrop click
window.addEventListener('click', (e) => {
    ['shatush-modal', 'pashmina-modal', 'turma-modal'].forEach(id => {
        if (e.target === document.getElementById(id)) closeModal(id);
    });
    
    // Close overlays on backdrop click
    const contactOverlay = document.getElementById('contact-overlay');
    if (e.target === contactOverlay) closeContact();

    const mindfulnessOverlay = document.getElementById('mindfulness-overlay');
    if (e.target === mindfulnessOverlay) closeMindfulness();
});

// ── DOMContentLoaded ──

// ── Translation Data ──
const translations = {
    en: {
        nav_home: "Home",
        nav_about: "About Us",
        nav_collections: "COLLECTIONS",
        nav_mindfulness: "Mindfulness",
        nav_contact: "Contact",
        footer_kicker: "Since 2018",
        footer_tagline: "Where Heritage Meets Elegance",
        footer_description: "A curated collection of heritage shawls, where timeless craftsmanship meets modern elegance.",
        footer_explore_title: "Explore",
        footer_why_link: "Why TIRAZ",
        footer_contact_title: "Get in touch",
        footer_contact_copy: "Questions about a piece? Our team is happy to help.",
        footer_whatsapp: "Chat with us on WhatsApp",
        footer_copyright: "© 2026 TIRAZ. All rights reserved.",
        footer_back_to_top: "Back to top",
        chat_title: "TIRAZ Assistant",
        chat_panel_aria: "TIRAZ site assistant chat",
        chat_status: "Here to help",
        chat_welcome: "Welcome to TIRAZ. Ask me about our collections, care, delivery, or the brand.",
        chat_prompt_about: "About TIRAZ",
        chat_prompt_collections: "Collections",
        chat_prompt_delivery: "Delivery",
        chat_prompt_care: "Care tips",
        chat_input_placeholder: "Ask about TIRAZ...",
        chat_input_aria: "Message to TIRAZ assistant",
        chat_send_aria: "Send message",
        chat_close_aria: "Close assistant",
        chat_toggle_aria: "Open TIRAZ assistant",
        chat_note: "I answer using information published on this site.",
        chat_fallback: "I don't have confirmed details for that yet. Our team can help you on WhatsApp.",
        chat_whatsapp_cta: "Ask TIRAZ on WhatsApp",
        chat_answer_greeting: "Hello! How can I help you with TIRAZ?",
        chat_answer_about: "TIRAZ is a luxury shawl boutique established in 2018, bringing together weaving heritage and modern elegance.",
        chat_answer_collections: "Our collections include Shatush, Pashmina, and Turma shawls. Ask me about any collection for more details.",
        chat_answer_shatush: "Shatush is one of TIRAZ's heritage shawl collections. For current availability and item details, please contact our team on WhatsApp.",
        chat_answer_pashmina: "Our Pashmina collection is known for its soft, lightweight feel and traditional elegance. Contact us on WhatsApp to check current availability.",
        chat_answer_turma: "Turma is a classic shawl choice, valued for its durability and timeless traditional style.",
        chat_answer_care: "For care: hand-wash gently in cold water with a non-alkaline silk wash; never wring. Dry flat in the shade, steam from a distance, and store in a breathable fabric bag.",
        chat_answer_delivery: "TIRAZ offers worldwide delivery. Destinations, costs, and estimated times depend on the order; our team can confirm them on WhatsApp.",
        chat_answer_contact: "You can reach TIRAZ on WhatsApp or call +968 9444 1554. Social media links are also available in the footer.",
        chat_answer_quality: "TIRAZ focuses on carefully selected fibers, traditional craftsmanship, and hand-finished details. Contact us for item-specific authenticity or care information.",
        about_para_1: "At Tiraz: Merging ancient weaving heritage with modern elegance through meticulous craftsmanship and cultural depth.",
        about_para_2: "Established in 2018, we specialize in premium luxury shawls, operating with a professional methodology focused on quality and adherence to traditional standards.",
        heritage_title: "Heritage & Modernity",
        heritage_desc: "At Tiraz: Merging ancient weaving heritage with modern elegance through meticulous craftsmanship and cultural depth.",
        feature_1_title: "Worldwide",
        feature_1_desc: "TIRAZ excellence, delivered to you.",
        feature_2_title: "Unique Handcraft",
        feature_2_desc: "Signature of rare, refined craftsmanship.",
        feature_3_title: "Classic Threads",
        feature_3_desc: "Pure expressions of nature's legacy.",
        products_title: "Our Products",
        btn_inquire: "Inquire Now",
        care_title: "Art of Care",
        care_1_title: "MANUAL CLEANSING",
        care_1_desc: "Immerse in cold water with non-alkaline silk wash. Gently massage the fibers; never wring.",
        care_2_title: "SHADOW DRYING",
        care_2_desc: "Lay flat on a cream towel in a cool, shaded area. Avoid direct sunlight to lock in the vibrant hues.",
        care_3_title: "ETHEREAL STEAM",
        care_3_desc: "Use a vertical steamer from a distance. Let the steam relax the noble fibers naturally.",
        care_4_title: "SACRED STORAGE",
        care_4_desc: "Envelop in breathable TIRAZ cotton bags. Place with cedar balls for eternal freshness.",
        hero_tagline: "WHERE HERITAGE MEETS ELEGANCE",
        modal_highlight: "Collection Highlighting",
        shatush_modal_title: "Shahtoosh Heritage",
        shatush_modal_subtitle: "The \"King of Wools\", Shahtoosh represents the pinnacle of luxury weaving, sourced from the exotic Tibetan Antelope.",
        shatush_fact_1_title: "Ultimate Warmth",
        shatush_fact_1_desc: "Fibers so fine they can pass through a wedding ring, yet provide unparalleled natural warmth.",
        shatush_fact_2_title: "Rare Craftsmanship",
        shatush_fact_2_desc: "Each shawl takes months of dedicated hand-spinning and meticulous weaving by master artisans.",
        pashmina_modal_title: "Pashmina Elegance",
        pashmina_modal_subtitle: "Regarded for centuries as the standard of luxury, our Pashmina is sourced from the finest Himalayan goats.",
        pashmina_fact_1_title: "Weightless Luxury",
        pashmina_fact_1_desc: "Incredibly soft and lightweight texture that feels like a second skin.",
        turma_modal_title: "Turma Tradition",
        turma_modal_subtitle: "A classic choice representing durability and timeless style in traditional weaving.",
        contact_hero_title: "Contact Us",
        contact_hero_subtitle: "We’d love to hear from you",
        contact_phone_title: "Phone",
        contact_whatsapp_title: "WhatsApp",
        contact_whatsapp_cta: "Direct Chat",
        contact_instagram_title: "Instagram",
        contact_tiktok_title: "TikTok",
        contact_snapchat_title: "Snapchat",
        slider_shatush: "Shatush",
        slider_pashmina: "Pashmina",
        slider_turma: "Turma",
        slider_womens_shawls: "WOMEN'S SHAWLS",
        whatsapp_shatush: "Hello TIRAZ, I am interested in the Shatush collection.",
        whatsapp_pashmina: "Hello TIRAZ, I am interested in the Pashmina collection.",
        whatsapp_turma: "Hello TIRAZ, I am interested in the Turma collection.",
        whatsapp_general: "Hello TIRAZ, I'd like a personal recommendation for a luxury shawl.",
        hero_badge: "TIRAZ | Luxury Heritage",
        hero_title: "Expertise.. <br> For a Timeless Elegance",
        hero_desc: "Your Exclusive Boutique for Authentic Pashmina, Shatush & Turma Since 2018",
        hero_btn_primary: "Inquire Now",
        hero_btn_secondary: "Browse Collections",
        why_title: "Why Choose TIRAZ",
        why_1_title: "Heritage Expertise",
        why_1_desc: "We preserve generations of traditional weaving mastery passed down by master artisans.",
        why_2_title: "Premium Quality",
        why_2_desc: "Only the finest high-altitude Himalayan fibers are selected for our exclusive collections.",
        why_3_title: "Certified Authenticity",
        why_3_desc: "Our products meet rigorous standards ensuring the purest origin and authentic craftsmanship.",
        why_4_title: "Art of Care",
        why_4_desc: "We offer professional restoration services to maintain the timeless beauty of your treasures.",
        why_5_title: "Detail Perfection",
        why_5_desc: "Every single pattern is finished by hand with meticulous precision for unparalleled elegance.",
        why_6_title: "Global Delivery",
        why_6_desc: "We deliver our luxury creations to discerning connoisseurs in any corner of the world."
    },
    ar: {
        nav_home: "الرئيسية",
        nav_about: "من نحن",
        nav_collections: "المجموعات",
        nav_mindfulness: "عناية",
        nav_contact: "اتصل بنا",
        footer_kicker: "منذ ٢٠١٨",
        footer_tagline: "حيث يلتقي التراث بالأناقة",
        footer_description: "مجموعة مختارة من الشالات التراثية، تجمع بين الحرفية العريقة والأناقة العصرية.",
        footer_explore_title: "اكتشف طراز",
        footer_why_link: "لماذا طراز",
        footer_contact_title: "تواصل معنا",
        footer_contact_copy: "لديك استفسار عن إحدى القطع؟ يسعدنا مساعدتك.",
        footer_whatsapp: "تواصل معنا عبر واتساب",
        footer_copyright: "© ٢٠٢٦ TIRAZ. جميع الحقوق محفوظة.",
        footer_back_to_top: "العودة للأعلى",
        chat_title: "مساعد طراز",
        chat_panel_aria: "محادثة مساعد طراز",
        chat_status: "متاح لمساعدتك",
        chat_welcome: "مرحبًا بك في طراز. اسألني عن المجموعات أو العناية أو التوصيل أو العلامة.",
        chat_prompt_about: "عن طراز",
        chat_prompt_collections: "المجموعات",
        chat_prompt_delivery: "التوصيل",
        chat_prompt_care: "العناية",
        chat_input_placeholder: "اكتب سؤالك هنا...",
        chat_input_aria: "اكتب رسالتك لمساعد طراز",
        chat_send_aria: "إرسال الرسالة",
        chat_close_aria: "إغلاق المساعد",
        chat_toggle_aria: "افتح مساعد طراز",
        chat_note: "أجيب اعتمادًا على المعلومات المنشورة في هذا الموقع.",
        chat_fallback: "ما عندي تفاصيل مؤكدة عن هذا الموضوع حاليًا. فريقنا يقدر يساعدك عبر واتساب.",
        chat_whatsapp_cta: "اسأل طراز عبر واتساب",
        chat_answer_greeting: "أهلًا بك! كيف أقدر أساعدك بخصوص طراز؟",
        chat_answer_about: "طراز بوتيك متخصص في الشالات الفاخرة، تأسس عام 2018، ويجمع بين تراث النسيج والأناقة العصرية.",
        chat_answer_collections: "تشمل مجموعات طراز شالات الشاتوش والباشمينا والتورما. اسألني عن أي مجموعة لمعرفة المزيد.",
        chat_answer_shatush: "الشاتوش إحدى مجموعات طراز التراثية. لمعرفة التوفر الحالي وتفاصيل القطعة، تواصل مع فريقنا عبر واتساب.",
        chat_answer_pashmina: "تتميز مجموعة الباشمينا بملمسها الناعم والخفيف وأناقتها التراثية. تواصل معنا عبر واتساب للتأكد من التوفر الحالي.",
        chat_answer_turma: "التورما خيار كلاسيكي من الشالات، يتميز بالمتانة والأسلوب التراثي الخالد.",
        chat_answer_care: "للعناية بالشال: اغسله يدويًا برفق بماء بارد ومنظف حرير غير قلوي، ولا تعصره. جففه مسطحًا في الظل، واستخدم البخار من مسافة، واحفظه في كيس قماشي يسمح بالتهوية.",
        chat_answer_delivery: "يوفر طراز التوصيل إلى أنحاء العالم. الوجهات والتكلفة والمدة التقديرية تعتمد على الطلب؛ أكدها مع الفريق عبر واتساب.",
        chat_answer_contact: "تواصل مع طراز عبر واتساب أو اتصل على ‎+968 9444 1554. وتجد روابط حسابات التواصل أسفل الصفحة.",
        chat_answer_quality: "تركز طراز على اختيار الألياف بعناية، والحرفية التقليدية، والتشطيب اليدوي. للاستفسار عن أصالة قطعة أو طريقة العناية بها، تواصل معنا عبر واتساب.",
        about_para_1: "في طراز، نمزج إرث النسيج العريق بالأناقة العصرية، من خلال حرفية متقنة وعمق ثقافي.",
        about_para_2: "تأسسنا عام 2018، ونتخصص في الشالات الفاخرة، ونتبع نهجًا احترافيًا يركز على الجودة والالتزام بالمعايير التقليدية.",
        heritage_title: "التراث والحداثة",
        heritage_desc: "في طراز: ندمج تراث النسيج العريق مع الأناقة الحديثة من خلال الحرفية الدقيقة والعمق الثقافي.",
        feature_1_title: "عالمـي",
        feature_1_desc: "تميز طراز يصل إليكم عالمياً",
        feature_2_title: "حرفية فريدة",
        feature_2_desc: "بصمة فريدة من الحرفية النادرة",
        feature_3_title: "خيوط كلاسيكية",
        feature_3_desc: "أرقى تعبيرات عن أنسجة الطبيعة",
        products_title: "منتجاتنا",
        btn_inquire: "استفسر الآن",
        care_title: "فن العناية",
        care_1_title: "التنظيف اليدوي",
        care_1_desc: "اغمرها في الماء البارد مع غسيل حريري غير قلو؛ دلك الألياف برفق، لا تعصرها أبدًا.",
        care_2_title: "التجفيف في الظل",
        care_2_desc: "ضعها بشكل مسطح على منشفة كريمية في منطقة باردة ومظللة. تجنب أشعة الشمس المباشرة للحفاظ على الألوان.",
        care_3_title: "البخار الأثيري",
        care_3_desc: "استخدم مكواة بخار عمودية عن بعد. اترك البخار يريح الألياف النبيلة بشكل طبيعي.",
        care_4_title: "التخزين المقدس",
        care_4_desc: "غلفها في أكياس طراز القطنية المسامية. ضعها مع كرات الأرز لنضارة دائمة.",
        hero_tagline: "WHERE HERITAGE MEETS ELEGANCE",
        modal_highlight: "تسليط الضوء على المجموعة",
        shatush_modal_title: "تراث الشاهتوش",
        shatush_modal_subtitle: "شاهتوش، الملقب بـ \"ملك الصوف\"، يمثل قمة نسيج الفخامة، مستخلص من ظباء التبت النادرة.",
        shatush_fact_1_title: "دفء استثنائي",
        shatush_fact_1_desc: "ألياف رقيقة جداً يمكنها المرور عبر خاتم زفاف، ومع ذلك توفر دفئاً طبيعياً لا يضاهى.",
        shatush_fact_2_title: "حرفية نادرة",
        shatush_fact_2_desc: "تستغرق كل شال شهوراً من الغزل اليدوي المخصص والنسيج الدقيق على يد كبار الحرفيين.",
        pashmina_modal_title: "أناقة الباشمينا",
        pashmina_modal_subtitle: "تعتبر الباشمينا معياراً للفخامة منذ قرون، وهي مستخلصة من أجود ماعز الهيمالايا.",
        pashmina_fact_1_title: "فخامة خفيفة الوزن",
        pashmina_fact_1_desc: "ملمس ناعم وخفيف الوزن بشكل مذهل يبدو كبشرة ثانية.",
        turma_modal_title: "تقليد تورما",
        turma_modal_subtitle: "خيار كلاسيكي يمثل المتانة والأسلوب الخالد في النسيج التقليدي.",
        contact_hero_title: "تواصل معنا",
        contact_hero_subtitle: "يسعدنا دائماً سماع رأيك",
        contact_phone_title: "الهاتف",
        contact_whatsapp_title: "واتساب",
        contact_whatsapp_cta: "محادثة مباشرة",
        contact_instagram_title: "إنستجرام",
        contact_tiktok_title: "تيك توك",
        contact_snapchat_title: "سناب شات",
        contact_facebook_title: "فيسبوك",
        contact_pinterest_title: "بنترست",
        slider_shatush: "شاتوش",
        slider_pashmina: "باشمينا",
        slider_turma: "تورما",
        slider_womens_shawls: "WOMEN'S SHAWLS",
        whatsapp_shatush: "مرحباً طراز، أنا مهتم بمجموعة شاتوش.",
        whatsapp_pashmina: "مرحباً طراز، أنا مهتم بمجموعة باشمينا.",
        whatsapp_turma: "مرحباً طراز، أنا مهتم بمجموعة تورما.",
        whatsapp_general: "مرحباً طراز، أود الحصول على توصية شخصية لشال فاخر.",
        hero_badge: "TIRAZ | Luxury Heritage",
        hero_title: "خبرة عريقة.. <br> لأناقة خالدة",
        hero_desc: "بوتيكك الخاص لأفخم أنواع شالات الباشمينا، الشاهتوش، والتورما الأصيلة منذ عام 2018",
        hero_btn_primary: "استفسر الآن",
        hero_btn_secondary: "تصفح المجموعات",
        why_title: "لماذا تختار طراز",
        why_1_title: "خبرة متوارثة",
        why_1_desc: "نحن نحافظ على أجيال من خبرة النسيج التقليدي الموروثة عن أمهر الحرفيين عبر السنين.",
        why_2_title: "جودة استثنائية",
        why_2_desc: "يتم اختيار أجود الألياف من أعالي جبال الهيمالايا بعناية فائقة لضمان فخامة مجموعاتنا الحصرية.",
        why_3_title: "أصالة معتمدة",
        why_3_desc: "تلبي منتجاتنا معايير عالمية صارمة تضمن المنشأ النقي والحرفية الأصيلة في كل تفاصيل القطعة.",
        why_4_title: "فن العناية",
        why_4_desc: "نقدم خدمات ترميم احترافية متخصصة للحفاظ على الجمال الخالد لمقتنياتكم الثمينة لتدوم للأجيال.",
        why_5_title: "كمال التفاصيل",
        why_5_desc: "يتم تشطيب كل نمط يدوياً بدقة متناهية لضمان أناقة استثنائية لا تضاهى في أدق التفاصيل.",
        why_6_title: "توصيل عالمي",
        why_6_desc: "نقوم بتوصيل إبداعاتنا الفاخرة إلى عشاق الأناقة والذوق الرفيع في كافة بقاع الأرض بكل فخامة."
    }
};

// ── Translation Logic ──
const updateLanguage = (lang) => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('preferredLang', lang);

    const numberFormatter = new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en', {
        minimumIntegerDigits: 2,
        useGrouping: false
    });
    document.querySelectorAll('.why-num').forEach((el, index) => {
        el.textContent = numberFormatter.format(index + 1);
    });

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang][key]) {
            el.innerHTML = translations[lang][key];
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations[lang][key]) {
            el.setAttribute('placeholder', translations[lang][key]);
        }
    });

    document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
        const key = el.getAttribute('data-i18n-aria-label');
        if (translations[lang][key]) {
            el.setAttribute('aria-label', translations[lang][key]);
        }
    });

    if (typeof window.refreshSiteChatLanguage === 'function') {
        window.refreshSiteChatLanguage();
    }

    // Handle Localized WhatsApp Links
    document.querySelectorAll('[data-whatsapp-token]').forEach(el => {
        const token = el.getAttribute('data-whatsapp-token');
        const messageKey = `whatsapp_${token}`;
        if (translations[lang][messageKey]) {
            const message = translations[lang][messageKey];
            const baseUrl = "https://wa.me/96894441554";
            el.href = `${baseUrl}?text=${encodeURIComponent(message)}`;
        }
    });

    // Re-filter slider to update dynamic titles like "Women's Shawls"
    if (typeof filterCardsGlobal === 'function') {
        filterCardsGlobal();
    }

    // Update active button state
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
};

// Initialize Language Switcher
const initLangSwitcher = () => {
    let savedLang = 'en';
    try {
        savedLang = localStorage.getItem('preferredLang') || 'en';
    } catch (e) {
        console.warn('LocalStorage access denied', e);
    }
    updateLanguage(savedLang);

    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            updateLanguage(lang);
        });
    });
};

const initSiteChat = () => {
    const panel = document.getElementById('siteChatPanel');
    const toggle = document.getElementById('aiChatToggle');
    const closeButton = document.getElementById('siteChatClose');
    const messages = document.getElementById('siteChatMessages');
    const prompts = document.getElementById('siteChatPrompts');
    const form = document.getElementById('siteChatForm');
    const input = document.getElementById('siteChatInput');

    if (!panel || !toggle || !closeButton || !messages || !prompts || !form || !input) {
        console.error('Unable to initialize the TIRAZ assistant: required elements are missing.');
        return;
    }

    let conversationStarted = false;
    const currentLanguage = () => document.documentElement.lang === 'ar' ? 'ar' : 'en';

    const appendMessage = (text, sender, whatsappHref) => {
        const message = document.createElement('div');
        message.className = `site-chat-message ${sender}`;

        const bubble = document.createElement('p');
        bubble.className = 'site-chat-bubble';
        bubble.dir = 'auto';
        bubble.textContent = text;
        message.appendChild(bubble);

        if (whatsappHref) {
            const link = document.createElement('a');
            link.className = 'site-chat-whatsapp-link';
            link.setAttribute('data-i18n', 'chat_whatsapp_cta');
            link.href = whatsappHref;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = translations[currentLanguage()].chat_whatsapp_cta;
            message.appendChild(link);
        }

        messages.appendChild(message);
        messages.scrollTop = messages.scrollHeight;
    };

    const renderWelcome = () => {
        messages.textContent = '';
        appendMessage(translations[currentLanguage()].chat_welcome, 'bot');
    };

    window.refreshSiteChatLanguage = () => {
        if (!conversationStarted && panel.classList.contains('open')) {
            renderWelcome();
        }
    };

    const normalizeText = (value) => value
        .toLowerCase()
        .normalize('NFKC')
        .replace(/[\u064B-\u065F\u0670]/g, '')
        .replace(/[إأآٱ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/[^\w\u0600-\u06FF\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const hasAny = (text, terms) => terms.some(term => text.includes(normalizeText(term)));

    const findAnswerKey = (question) => {
        const text = normalizeText(question);

        if (hasAny(text, ['price', 'prices', 'pricing', 'cost', 'how much', 'سعر', 'اسعار', 'ثمن', 'بكم', 'تكلفه'])) {
            return null;
        }
        if (hasAny(text, ['available', 'availability', 'in stock', 'stock', 'متوفر', 'التوفر', 'موجود'])) {
            return null;
        }
        const words = text.split(' ');
        if (['hello', 'hi', 'hey'].some(word => words.includes(word))
            || hasAny(text, ['مرحبا', 'اهلا', 'السلام عليكم'])) {
            return 'chat_answer_greeting';
        }
        if (hasAny(text, ['care', 'wash', 'clean', 'iron', 'steam', 'غسل', 'اغسل', 'تنظيف', 'عنايه', 'اعتني', 'اهتم', 'الاهتمام', 'اكوي', 'كي'])) {
            return 'chat_answer_care';
        }
        if (hasAny(text, ['delivery', 'deliver', 'shipping', 'ship', 'التوصيل', 'توصيل', 'الشحن', 'شحن', 'يوصل'])) {
            return 'chat_answer_delivery';
        }
        if (hasAny(text, ['contact', 'phone', 'whatsapp', 'call', 'instagram', 'tiktok', 'snapchat', 'تواصل', 'رقم', 'واتساب', 'اتصال', 'انستغرام', 'انستجرام', 'حسابات'])) {
            return 'chat_answer_contact';
        }
        if (hasAny(text, ['shatush', 'shatoosh', 'شاتوش', 'شاتوشه'])) {
            return 'chat_answer_shatush';
        }
        if (hasAny(text, ['pashmina', 'باشمينا', 'كشمير'])) {
            return 'chat_answer_pashmina';
        }
        if (hasAny(text, ['turma', 'ترمه', 'تورما'])) {
            return 'chat_answer_turma';
        }
        if (hasAny(text, ['collection', 'collections', 'product', 'products', 'shawl', 'shawls', 'مجموعة', 'مجموعات', 'منتج', 'منتجات', 'شال', 'شالات'])) {
            return 'chat_answer_collections';
        }
        if (hasAny(text, ['quality', 'craft', 'handmade', 'authentic', 'جوده', 'حرفيه', 'يدوي', 'اصلي', 'اصاله'])) {
            return 'chat_answer_quality';
        }
        if (hasAny(text, ['about', 'brand', 'founded', 'who are you', 'tiraz', 'عن طراز', 'من انتم', 'تأسست', 'علامه'])) {
            return 'chat_answer_about';
        }

        return null;
    };

    const handleQuestion = (question) => {
        conversationStarted = true;
        prompts.hidden = true;
        appendMessage(question, 'user');

        const answerKey = findAnswerKey(question);
        if (answerKey) {
            appendMessage(translations[currentLanguage()][answerKey], 'bot');
            return;
        }

        const lang = currentLanguage();
        const whatsappMessage = lang === 'ar'
            ? `مرحبًا، أحتاج مساعدة بخصوص هذا السؤال: ${question}`
            : `Hello, I need help with this question: ${question}`;
        const whatsappHref = `https://wa.me/96894441554?text=${encodeURIComponent(whatsappMessage)}`;
        appendMessage(translations[lang].chat_fallback, 'bot', whatsappHref);
    };

    const openChat = () => {
        panel.classList.add('open');
        panel.setAttribute('aria-hidden', 'false');
        toggle.setAttribute('aria-expanded', 'true');
        if (messages.childElementCount === 0) renderWelcome();
        if (!window.matchMedia('(pointer: coarse)').matches) input.focus();
    };

    const closeChat = () => {
        panel.classList.remove('open');
        panel.setAttribute('aria-hidden', 'true');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
    };

    toggle.addEventListener('click', () => {
        if (panel.classList.contains('open')) {
            closeChat();
        } else {
            openChat();
        }
    });
    closeButton.addEventListener('click', closeChat);
    form.addEventListener('submit', event => {
        event.preventDefault();
        const question = input.value.trim();
        if (!question) return;
        handleQuestion(question);
        input.value = '';
        input.focus();
    });
    prompts.addEventListener('click', event => {
        const button = event.target instanceof Element
            ? event.target.closest('[data-chat-prompt]')
            : null;
        if (!button) return;
        const key = `chat_prompt_${button.getAttribute('data-chat-prompt')}`;
        const question = translations[currentLanguage()][key];
        if (question) {
            handleQuestion(question);
            input.focus();
        }
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && panel.classList.contains('open')) {
            closeChat();
        }
    });
};

// ── DOMContentLoaded Updates ──
document.addEventListener('DOMContentLoaded', () => {
    initLangSwitcher();
    initMegaSlider();
    initMobileMenu();
    initCarouselSnap();
    initSiteChat();
});
