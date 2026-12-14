//getting the button 
const loginBtn = document.getElementById('login');

//regex (for sql prevention)
//username regex
const usernameRegex = /^[a-zA-Z][a-zA-Z0-9_]{3,19}$/;
//password regex
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,32}$/;

//eventlistener for button
loginBtn.addEventListener('click', async() => {
    //for debugging
    console.log('loginBtn is clicked')
    //getting the values of username and password 
    const username = document.getElementById('username').value
    const password = document.getElementById('password').value
    //for debugging
    console.log(username);
    console.log(password);

    //if username is longer than 15characters
    if (username.length > 50){
        console.log('username is too long');
        alert('Error Please Try Again');
        return;
    };
    //if password is longer thatn 15characters
    if (password.length > 50){
        console.log('password is too long');
        alert('Error Please Try Again');
        return;
    };
    //regex rules username
   /* if (!usernameRegex.test(username)){ //checking if the regex match the string
        console.log('username regex violated');
        alert('Invalid Username Format');
        return false;
    }
    //regex rules password
    if (!passwordRegex.test(password)){
        console.log('password regex violated');
        alert('Password must contain uppercase, lowercase, number, and special character.')
        return false;
    }*/ 

    //preparing to send the data
    const userCredentials = {
        username: username,
        password: password
    }

    //sending the data to the backend
    const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(userCredentials)
    });
    const serverResponse = await response.json();
    //for debugging
    console.log(response);
});


