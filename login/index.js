
// LOGIN
const loginForm = document.querySelector('.form-container form');
const loginPassword = document.getElementById('password');
const toggleLoginPassword = document.getElementById('toggleLoginPassword');

toggleLoginPassword.addEventListener('click', () => {
    const showPassword = loginPassword.type === 'password';
    loginPassword.type = showPassword ? 'text' : 'password';
    toggleLoginPassword.textContent = showPassword ? 'Hide' : 'Show';
    toggleLoginPassword.setAttribute('aria-pressed', String(showPassword));
});

// LOGIN FORM SUBMIT
loginForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    console.log('Login button is clicked');

    // GET USER INPUT
    const studentNo = document.getElementById('studentNo').value.trim();
    const password = document.getElementById('password').value;

    console.log('Student Number:', studentNo);

    // VALIDATE INPUT
    if (!studentNo || !password) {
        alert('Please enter your student number and password.');
        return;
    }

    try {

        // SEND LOGIN DATA TO BACKEND
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: studentNo,
                password: password
            })
        });

        const data = await response.json();

        console.log('Server response:', data);

        
        if (response.ok && data.success) {

            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.access_token);

            alert('Login successful!');

            if (data.user.role === 'admin') {
                window.location.href = '/admin.html';
            } else if (data.user.role === 'member') {
                window.location.href = '/member/member.html';
            } else {
                alert('Unknown account role.');
            }

        }


    } catch (error) {

        console.error('Login request failed:', error);

        alert('Unable to connect to the server. Please try again.');

    }

});
