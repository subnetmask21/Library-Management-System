
const loginBtn = document.getElementById('loginButton');

//see password feature

loginBtn.addEventListener('click', function() {

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    //empty value protection
    if (username === '' || password === '') {
        alert('Please enter your username and password!');
        return;
    } 

    //sql injection protection
    if (username.lenght = 50) {
        alert("Error please try again")
        return;
    }

    if (password.lenght = 30) {
        alert("Error please try again")
        return;
    }

    //send the data in the backend for authentication and authorization 


    //data response

    

    

});
