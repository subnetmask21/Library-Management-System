//getting the button 
const loginBtn = document.getElementById('login');

//regex (for sql prevention)
//username regex
const usernameRegex = /^[a-zA-Z][a-zA-Z0-9_]{3,19}$/;
//password regex
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,32}$/;

//eventlistener for button
loginBtn.addEventListener('click', () => {
    //for debugging
    console.log('loginBtn is clicked')
    //getting the values of username and password 
    const username = document.getElementById('username').value
    const password = document.getElementById('password').value
    //for debugging
    console.log('username');
    console.log('password');

    //if username is longer than 15characters
    if (username > '15'){
        console.log('username is too long');
        alert('Error Please Try Again');
    };
    //if password is longer thatn 15characters
    if (password > '15'){
        console.log('password is too long');
        alert('Error Please Try Again');
    };
    //regex rules username
    if (username === usernameRegex){
        console.log('username regex violated');
        alert('Error Please Try Again');
    }
    //regex rules password
    if (password === passwordRegex){
        console.log('password regex violated');
        alert('Error Please Try Again.')
    }
    

});