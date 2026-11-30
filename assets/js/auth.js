document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const logoutMessage = document.getElementById('logoutMessage');
    const tabs = document.querySelectorAll('[data-auth-tab]');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const mode = tab.dataset.authTab;
            tabs.forEach(item => item.classList.toggle('active', item === tab));
            document.querySelectorAll('.auth-form').forEach(form => {
                form.classList.toggle('active', form.id === `${mode}Form`);
            });
        });
    });

    document.querySelectorAll('.password-toggle').forEach(button => {
        button.addEventListener('click', () => {
            const input = document.getElementById(button.dataset.passwordFor);
            if (!input) return;
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            button.textContent = show ? 'إخفاء' : 'عرض';
            button.setAttribute('aria-label', show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور');
        });
    });

    if (loginForm) {
        loginForm.addEventListener('submit', async event => {
            event.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;
            const message = document.getElementById('loginMessage');
            const submitButton = loginForm.querySelector('button[type="submit"]');

            message.textContent = '';
            message.classList.remove('form-message-error');
            submitButton.disabled = true;
            try {
                await window.MadarDatabase.login(email, password);
                window.location.href = '../dashboard/dashboard.html';
            } catch (error) {
                message.textContent = error.message;
                message.classList.add('form-message-error');
            } finally {
                submitButton.disabled = false;
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async event => {
            event.preventDefault();
            const name = document.getElementById('registerName').value.trim();
            const email = document.getElementById('registerEmail').value.trim();
            const password = document.getElementById('registerPassword').value;
            const message = document.getElementById('registerMessage');
            const submitButton = registerForm.querySelector('button[type="submit"]');

            message.textContent = '';
            message.classList.remove('form-message-error');
            submitButton.disabled = true;
            try {
                await window.MadarDatabase.register(name, email, password);
                window.location.href = '../dashboard/dashboard.html';
            } catch (error) {
                message.textContent = error.message;
                message.classList.add('form-message-error');
            } finally {
                submitButton.disabled = false;
            }
        });
    }

    if (logoutMessage) {
        window.MadarDatabase.logout()
            .then(() => {
                logoutMessage.textContent = 'تم تسجيل الخروج بنجاح.';
            })
            .catch(error => {
                logoutMessage.textContent = error.message;
                logoutMessage.classList.add('form-message-error');
            });
    }
});
