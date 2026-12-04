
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

    try{
        const response = await fetch('api/login/',{
            method: POST,
            headers: {'Content-Type': "Application"},
            body: JSON.stringify({username, password})
        });
        //waiting to the response of the backend (DATA RESPONSE)
        const data = await response.Json();

        if(!response.ok){
            console.log(data.detail)
            alert("Error Please Try Again") //invalid username and password
            return;
        }

        localStorage.setItem('token', data.access_token) // saving to the browser your access token 

        if(data.role === 'admin'){
            window.location.href = '/admin/';
        }
        else{
            window.location.href = 'mainpage';
        }
    }

    catch (err){
        console.log(err)
        alert("Error! please contact your Admin")
    };
});
