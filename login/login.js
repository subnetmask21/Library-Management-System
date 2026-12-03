
const loginBtn = document.getElementById('loginButton');

loginBtn.addEventListener('click', function() {

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    if (username === '' || password === '') {
        alert('Please enter your username and password!');
    } else {
        alert('Username: ' + username);
        alert('Password entered successfully!');
    }

});
