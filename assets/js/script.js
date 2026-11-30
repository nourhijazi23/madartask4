const DEFAULT_WHATSAPP = '970590000000';
let activeWhatsapp = DEFAULT_WHATSAPP;

async function saveBooking(name, phone, target, source, message = '') {
    await window.MadarDatabase.addBooking({
        name: name.trim(),
        phone: phone.trim(),
        target,
        source,
        message: message.trim(),
        date: new Date().toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' })
    });
}

function showContactMessage(text, isError = false) {
    let status = document.getElementById('contactMessage');
    const form = document.getElementById('mainContactForm');
    if (!status && form) {
        status = document.createElement('p');
        status.id = 'contactMessage';
        status.className = 'form-message';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        form.appendChild(status);
    }
    if (status) {
        status.textContent = text;
        status.classList.toggle('form-message-error', isError);
    }
}

function openModal(targetName = 'حجز مساحة عمل') {
    const modal = document.getElementById('bookingModal');
    const target = document.getElementById('modalTarget');
    if (!modal || !target) return;

    target.value = targetName;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    document.getElementById('modalName').focus();
}

function closeModal() {
    const modal = document.getElementById('bookingModal');
    if (!modal) return;

    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
}

function openWhatsApp(text) {
    const number = activeWhatsapp.replace(/\D/g, '');
    if (!number) {
        showContactMessage('تعذر فتح واتساب: رقم التواصل غير مضبوط في الإعدادات.', true);
        return;
    }
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
}

async function sendToWhatsApp(event) {
    event.preventDefault();
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const service = document.getElementById('service').value;
    const message = document.getElementById('message').value;

    if (!name.trim() || !phone.trim()) {
        showContactMessage('يرجى إدخال الاسم ورقم التواصل.', true);
        return;
    }

    const text = `مرحباً مدار تك،\nأنا: ${name}\nرقم التواصل: ${phone}\nمهتم بـ: ${service}\nملاحظات: ${message}`;
    openWhatsApp(text);
    try {
        await saveBooking(name, phone, service, 'نموذج التواصل', message);
        showContactMessage('تم حفظ طلبك في قاعدة بيانات هذا المتصفح وفتح واتساب لإتمام الإرسال.');
    } catch (error) {
        console.error('تعذر حفظ طلب التواصل.', error);
        showContactMessage('تعذر حفظ طلبك في قاعدة البيانات. يرجى المحاولة مجددًا.', true);
    }
}

async function sendModalToWhatsApp(event) {
    event.preventDefault();
    const name = document.getElementById('modalName').value;
    const phone = document.getElementById('modalPhone').value;
    const target = document.getElementById('modalTarget').value;

    openWhatsApp(`مرحباً مدار تك،\nأرغب بحجز: ${target}\nالاسم: ${name}\nرقم التواصل: ${phone}`);
    try {
        await saveBooking(name, phone, target, 'حجز سريع');
        closeModal();
    } catch (error) {
        console.error('تعذر حفظ الحجز.', error);
        showContactMessage('تعذر حفظ الحجز في قاعدة البيانات. يرجى المحاولة مجددًا.', true);
    }
}

function applySavedSiteSettings(saved) {
    if (!saved || typeof saved !== 'object') return;

    const content = saved.content || {};
    if (typeof content.siteName === 'string' && content.siteName.trim()) {
        document.querySelectorAll('.logo-text').forEach(element => {
            element.textContent = content.siteName;
        });
    }
    const textBindings = [
        ['.hero-badge', content.heroBadge],
        ['.hero-content > p', content.heroDesc],
        ['.about-box:first-child p', content.aboutMission],
        ['.about-box.vision p', content.aboutVision]
    ];

    textBindings.forEach(([selector, value]) => {
        const element = document.querySelector(selector);
        if (element && typeof value === 'string') element.textContent = value;
    });

    if (content.heroTitleMain || content.heroTitleHighlight) {
        const heading = document.querySelector('.hero-content h1');
        if (heading) {
            heading.replaceChildren(document.createTextNode(content.heroTitleMain || ''));
            if (content.heroTitleHighlight) {
                const highlight = document.createElement('span');
                highlight.textContent = content.heroTitleHighlight;
                heading.appendChild(highlight);
            }
        }
    }

    if (content.heroImg) {
        const image = document.querySelector('.hero-image img');
        if (image) image.src = content.heroImg;
    }

    if (content.contactAddress || content.contactEmail || content.contactPhone) {
        const contactValues = document.querySelectorAll('.contact-info .info-card p');
        if (contactValues[0] && content.contactAddress) contactValues[0].textContent = content.contactAddress;
        if (contactValues[1] && content.contactPhone) contactValues[1].textContent = content.contactPhone;
        if (contactValues[2] && content.contactEmail) contactValues[2].textContent = content.contactEmail;
        const topInfo = document.querySelectorAll('.top-info span');
        if (topInfo[0] && content.contactAddress) {
            topInfo[0].lastChild.textContent = ` ${content.contactAddress}`;
        }
        if (topInfo[1] && content.contactEmail) {
            topInfo[1].lastChild.textContent = ` ${content.contactEmail}`;
        }
        const topPhone = document.querySelector('.top-social span');
        if (topPhone && content.contactPhone) {
            topPhone.lastChild.textContent = ` ${content.contactPhone}`;
        }
    }

    if (typeof content.whatsappNumber === 'string') activeWhatsapp = content.whatsappNumber;

    if (saved.colors && typeof saved.colors === 'object') {
        const colorBindings = {
            primary: '--site-navy',
            secondary: '--site-lime',
            lightBg: '--site-paper'
        };
        Object.entries(colorBindings).forEach(([key, variable]) => {
            if (typeof saved.colors[key] === 'string') {
                document.documentElement.style.setProperty(variable, saved.colors[key]);
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const saved = await window.MadarDatabase.getSettings();
        applySavedSiteSettings(saved);
    } catch (error) {
        console.error('تعذر تحميل إعدادات الموقع.', error);
    }

    try {
        const user = await window.MadarDatabase.getCurrentUser();
        if (user) {
            document.getElementById('loginNavItem').hidden = true;
            document.getElementById('accountNavItem').hidden = false;
            document.getElementById('accountDisplayName').textContent = user.name;
        }
    } catch (error) {
        console.error('تعذر تحميل بيانات الحساب.', error);
    }

    document.querySelectorAll('.menu-toggle').forEach(button => {
        button.addEventListener('click', () => {
            const nav = document.querySelector('.nav-links');
            if (!nav) return;
            const expanded = button.getAttribute('aria-expanded') === 'true';
            button.setAttribute('aria-expanded', String(!expanded));
            nav.classList.toggle('is-open', !expanded);
        });
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            const nav = link.closest('.nav-links');
            const toggle = document.querySelector('.menu-toggle');
            if (nav) nav.classList.remove('is-open');
            if (toggle) toggle.setAttribute('aria-expanded', 'false');
        });
    });

    const modal = document.getElementById('bookingModal');
    if (modal) {
        modal.addEventListener('click', event => {
            if (event.target === modal) closeModal();
        });
    }

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeModal();
    });

    document.querySelectorAll('.course-btn').forEach(button => {
        button.addEventListener('click', () => {
            const heading = button.closest('.course-card')?.querySelector('h3')?.textContent;
            openModal(button.dataset.course || heading || 'حجز دورة');
        });
    });

    document.querySelectorAll('[data-open-booking]').forEach(button => {
        button.addEventListener('click', () => openModal(button.dataset.openBooking || 'حجز مساحة عمل'));
    });
});
