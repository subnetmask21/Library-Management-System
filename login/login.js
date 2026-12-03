const username = document.getElementById('username').value;
const password = document.getElementById('password').value;
const loginBtn = document.getElementById('loginButton')

loginBtn.addEventListener('click', function() {
    alert('this is working')
    if(username === '' || password === '') {
        alert('the js is working');
    }
});
