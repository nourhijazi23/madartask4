const contentFields = {
    siteName: 'settingSiteName',
    heroBadge: 'settingHeroBadge',
    heroTitleMain: 'settingHeroTitleMain',
    heroTitleHighlight: 'settingHeroTitleHighlight',
    heroDesc: 'settingHeroDesc',
    heroImg: 'settingHeroImg',
    aboutMission: 'settingAboutMission',
    aboutVision: 'settingAboutVision',
    contactAddress: 'settingAddress',
    contactPhone: 'settingPhone',
    contactEmail: 'settingEmail',
    whatsappNumber: 'settingWhatsapp'
};

function showDashboardNotice(message, isError = false) {
    const notice = document.getElementById('dashboardNotice');
    if (!notice) return;
    notice.textContent = message;
    notice.classList.toggle('form-message-error', isError);
}

function setSaveStatus(isDirty) {
    const status = document.getElementById('saveStatus');
    if (!status) return;
    status.classList.toggle('is-dirty', isDirty);
    status.innerHTML = isDirty
        ? '<i class="fas fa-circle-exclamation"></i> توجد تغييرات غير محفوظة'
        : '<i class="fas fa-circle-check"></i> لا توجد تغييرات غير محفوظة';
}

document.addEventListener('DOMContentLoaded', async () => {
    let canEdit = false;
    try {
        if (!(await window.MadarDatabase.isAuthenticated())) {
            window.location.replace('../login/login.html');
            return;
        }

        canEdit = await window.MadarDatabase.isAdmin();
        const user = await window.MadarDatabase.getCurrentUser();
        if (user) {
            document.getElementById('editorUserName').textContent = user.name;
            document.getElementById('editorUser').hidden = false;
        }
        const settings = await window.MadarDatabase.getSettings();
        Object.entries(contentFields).forEach(([key, id]) => {
            document.getElementById(id).value = settings.content[key] || '';
        });
        setSaveStatus(false);
        updateHeroPreview();
        if (!canEdit) {
            document.querySelectorAll('#contentForm input, #contentForm textarea').forEach(field => {
                field.readOnly = true;
            });
            document.getElementById('saveSettings').hidden = true;
            document.getElementById('saveStatus').hidden = true;
            document.getElementById('dashboardMode').textContent = 'معاينة المحتوى';
            document.querySelector('.editor-page-heading h1').textContent = 'معاينة محتوى الموقع';
            showDashboardNotice('أنت مسجل كمستخدم عرض فقط، ولا يمكنك تعديل محتوى الموقع.');
        }
    } catch (error) {
        showDashboardNotice(error.message || 'تعذر تحميل محتوى الموقع.', true);
    }

    document.getElementById('contentForm').addEventListener('submit', async event => {
        event.preventDefault();
        if (!canEdit) {
            showDashboardNotice('ليس لديك صلاحية تعديل محتوى الموقع.', true);
            return;
        }
        const saveButton = document.getElementById('saveSettings');
        saveButton.disabled = true;
        try {
            const settings = await window.MadarDatabase.getSettings();
            const content = { ...settings.content };
            Object.entries(contentFields).forEach(([key, id]) => {
                content[key] = document.getElementById(id).value.trim();
            });
            content.whatsappNumber = content.whatsappNumber.replace(/\D/g, '');

            await window.MadarDatabase.saveSettings({ ...settings, content });
            setSaveStatus(false);
            showDashboardNotice('تم حفظ التغييرات. افتح الموقع أو حدّثه لمشاهدة المحتوى الجديد.');
        } catch (error) {
            showDashboardNotice(error.message || 'تعذر حفظ التغييرات.', true);
        } finally {
            saveButton.disabled = false;
        }
    });

    document.getElementById('logoutButton').addEventListener('click', async () => {
        try {
            await window.MadarDatabase.logout();
            window.location.replace('../login/logout.html');
        } catch (error) {
            showDashboardNotice(error.message || 'تعذر تسجيل الخروج.', true);
        }
    });

    document.querySelectorAll('#contentForm input, #contentForm textarea').forEach(field => {
        field.addEventListener('input', () => setSaveStatus(true));
    });

    document.getElementById('settingHeroImg').addEventListener('input', updateHeroPreview);

    document.querySelectorAll('.admin-nav a, .editor-nav a').forEach(link => {
        link.addEventListener('click', () => {
            document.querySelectorAll('.admin-nav a, .editor-nav a').forEach(item => item.classList.remove('active'));
            link.classList.add('active');
        });
    });
});

function updateHeroPreview() {
    const input = document.getElementById('settingHeroImg');
    const preview = document.getElementById('heroImagePreview');
    if (input && preview && input.value.trim()) preview.src = input.value.trim();
}
