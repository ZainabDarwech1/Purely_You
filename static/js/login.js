document.addEventListener('DOMContentLoaded', function () {
    const signupForm = document.getElementById('signupForm');
    const loginForm = document.getElementById('loginForm');

    if (signupForm) {
        signupForm.addEventListener('submit', function (event) {
            event.preventDefault();
            const username = this.querySelector('input[name="txt"]').value;
            const email = this.querySelector('input[name="email"]').value;
            const password = this.querySelector('input[name="pswd"]').value;

            fetch('/api/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('✅ Signup successful! You can now log in.');
                    window.location.href = '/';
                } else {
                    alert(data.message || 'Signup failed. Please try again.');
                }
            })
            .catch(error => {
                console.error('Signup error:', error);
                alert('Error signing up.');
            });
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', function (event) {
            event.preventDefault();
            const email = this.querySelector('input[name="email"]').value;
            const password = this.querySelector('input[name="pswd"]').value;

            fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    // Check if user is admin and redirect accordingly
                    if (data.is_admin) {
                        window.location.href = '/admin';
                    } else {
                        window.location.href = '/home';
                    }
                } else {
                    alert(data.message || 'Incorrect email or password.');
                }
            })
            .catch(error => {
                console.error('Login error:', error);
                alert('Error logging in. Please try again.');
            });
        });
    }
});