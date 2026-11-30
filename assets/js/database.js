(() => {
    const SETTINGS_KEY = 'madar-site-settings';
    const BOOKINGS_KEY = 'madar-bookings';
    const SESSION_KEY = 'madar-admin-session';
    const USERS_KEY = 'madar-admin-users';
    const CURRENT_USER_KEY = 'madar-admin-user';
    const ADMIN_USERNAME = 'nour';
    const ADMIN_EMAIL = 'nour@madartech.ps';
    const ADMIN_PASSWORD = '123123';

    const defaultSettings = {
        content: {
            siteName: 'MADAR TECH',
            heroBadge: 'البيئة المثالية للإبداع والتطوير',
            heroTitleMain: 'مساحتك الخاصة للعمل',
            heroTitleHighlight: 'والابتكار التكنولوجي',
            heroDesc: 'نجمع بين بيئة العمل المشتركة المجهزة بأحدث التقنيات، والقهوة الاختصاص، والتدريب التكنولوجي المتقدم لتمكين الشباب والشركات الناشئة.',
            aboutMission: 'تقديم خدمات مساحات العمل المشتركة وتطوير المهارات الرقمية بأعلى معايير الجودة، مع توفير بيئة مريحة تدعم الابتكار والنمو المهني المستمر.',
            aboutVision: 'أن نكون المركز الإقليمي الرائد في دعم وتطوير الكفاءات التكنولوجية وتوفير المساحات الإبداعية للرياديين والمستقلين.',
            heroImg: '../assets/images/hero-img.jpeg',
            contactAddress: 'فلسطين - قطاع غزة - المركز الرئيسي',
            contactPhone: '+970 59 000 0000',
            contactEmail: 'info@madartech.ps',
            whatsappNumber: '970590000000'
        },
        colors: {}
    };

    function readJson(key, fallback) {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    }

    function readUsers() {
        const savedUsers = readJson(USERS_KEY, []);
        if (!Array.isArray(savedUsers)) throw new Error('تعذر قراءة بيانات الحسابات.');

        const usersByEmail = new Map();
        savedUsers.forEach(user => {
            if (!user || typeof user.email !== 'string') {
                throw new Error('بيانات أحد الحسابات غير صالحة.');
            }
            const email = user.email.trim().toLowerCase();
            if (email && !usersByEmail.has(email)) {
                usersByEmail.set(email, {
                    ...user,
                    email,
                    role: email === ADMIN_EMAIL ? 'admin' : 'user'
                });
            }
        });

        usersByEmail.set(ADMIN_EMAIL, {
            ...usersByEmail.get(ADMIN_EMAIL),
            name: ADMIN_USERNAME,
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD,
            role: 'admin'
        });

        const users = Array.from(usersByEmail.values());
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        return users;
    }

    function getCurrentUser(users) {
        if (sessionStorage.getItem(SESSION_KEY) !== 'true') return null;
        const savedCurrentUser = sessionStorage.getItem(CURRENT_USER_KEY);
        const currentUser = savedCurrentUser ? JSON.parse(savedCurrentUser) : null;
        if (!currentUser || typeof currentUser.email !== 'string') return null;
        return users.find(user => user.email === currentUser.email.trim().toLowerCase()) || null;
    }

    window.MadarDatabase = {
        getBookings: async () => readJson(BOOKINGS_KEY, []),
        addBooking: async booking => {
            const bookings = readJson(BOOKINGS_KEY, []);
            bookings.unshift({ ...booking, createdAt: new Date().toISOString() });
            localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
            return booking;
        },
        getSettings: async () => {
            const saved = readJson(SETTINGS_KEY, {});
            return {
                ...defaultSettings,
                ...saved,
                content: {
                    ...defaultSettings.content,
                    ...(saved.content || {})
                }
            };
        },
        saveSettings: async settings => {
            const users = readUsers();
            const currentUser = getCurrentUser(users);
            if (!currentUser || currentUser.role !== 'admin') {
                throw new Error('ليس لديك صلاحية تعديل محتوى الموقع.');
            }
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
            return settings;
        },
        isAuthenticated: async () => Boolean(getCurrentUser(readUsers())),
        getCurrentUser: async () => {
            const user = getCurrentUser(readUsers());
            return user
                ? {
                    name: user.role === 'admin' ? 'admin' : user.name,
                    email: user.email,
                    role: user.role
                }
                : null;
        },
        isAdmin: async () => {
            const currentUser = getCurrentUser(readUsers());
            return Boolean(currentUser && currentUser.role === 'admin');
        },
        login: async (email, password) => {
            const users = readUsers();
            const normalizedEmail = email.trim().toLowerCase();
            const accountEmail = normalizedEmail === ADMIN_USERNAME ? ADMIN_EMAIL : normalizedEmail;
            const user = users.find(item =>
                item.email.toLowerCase() === accountEmail && item.password === password
            );
            if (!user) throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
            sessionStorage.setItem(SESSION_KEY, 'true');
            sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify({
                name: user.name,
                email: user.email
            }));
            return user;
        },
        register: async (name, email, password) => {
            const users = readUsers();
            const normalizedEmail = email.trim().toLowerCase();
            if (!name.trim()) throw new Error('يرجى إدخال الاسم.');
            if (password.length < 6) throw new Error('يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.');
            if (normalizedEmail === ADMIN_EMAIL || normalizedEmail === ADMIN_USERNAME) {
                throw new Error('هذا البريد مخصص لمدير الموقع.');
            }
            if (users.some(item => item.email === normalizedEmail)) {
                throw new Error('يوجد حساب مسجل بهذا البريد الإلكتروني بالفعل.');
            }

            const user = { name: name.trim(), email: normalizedEmail, password, role: 'user' };
            users.push(user);
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
            sessionStorage.setItem(SESSION_KEY, 'true');
            sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify({
                name: user.name,
                email: user.email
            }));
            return user;
        },
        logout: async () => {
            sessionStorage.removeItem(SESSION_KEY);
            sessionStorage.removeItem(CURRENT_USER_KEY);
        }
    };
})();
