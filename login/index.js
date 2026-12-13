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
    console.log(username);
    console.log(password);

    //if username is longer than 15characters
    if (username > 50){
        console.log('username is too long');
        alert('Error Please Try Again');
    };
    //if password is longer thatn 15characters
    if (password > 50){
        console.log('password is too long');
        alert('Error Please Try Again');
    };
    //regex rules username
    if (!usernameRegex.test(username)){ //checking if the regex match the string
        console.log('username regex violated');
        alert('Invalid Username Format');
        return false;
    }
    //regex rules password
    if (!passwordRegex.test(password)){
        console.log('password regex violated');
        alert('Password must contain uppercase, lowercase, number, and special character.')
        return false;
    }

    return true;

    //preparing data to be sent in the backend
    const userCredentials = {
        username: username,
        password: password
    }

    //sending the data to the backend
    const response = await fetch(
        'http://localhost:3000/api/login',
        {
        method: 'POST',
        headers: {'content-type': 'application/json'}
        },
        body.JSON.stringify(userCredentials)
    )
});
//waiting to the server to respond
const result = await response.json();

console.log(result)