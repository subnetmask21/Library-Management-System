//ADD BOOKS
const addBookBtn = document.getElementById('addBooks');
const addBookForm = document.getElementById('addBookForm');

addBookBtn.addEventListener('click', ()=> {
    //button clicked checker
    console.log('addbookbtn activated');

    addBookForm.classList.toggle('show');

    // Change button text
    if (addBookForm.classList.contains("show")) {
        addBooksBtn.textContent = "CLOSE FORM";
    } else {
        addBooksBtn.textContent = "ADD BOOKS";
    }
});

//SEE ALL BOOKS (AVAILABLE)


//SEARCH BOOKS

//ADD MEMBER FORM
const addMemBtn = document.getElementById('addMemberBtn');
const memCont = document.querySelector('.addMemberContainer');

addMemBtn.addEventListener('click', ()=> {
    console.log('addMemBtn is clciked')
    
    memCont.classList.toggle('show');
});

//SEE ALL MEMBER

//SEE ALL BOOKS (BORROWED)
const seeAllBorrowedBooks =
    document.getElementById('seeBorrowedBooksBtn');

const borrowedContainer =
    document.querySelector('.seeBorrowedBooks');

seeAllBorrowedBooks.addEventListener('click', () => {
    //for debugging
    console.log('see borrowed books is now clicked')

    borrowedContainer.classList.toggle('show');

});



//MEMBER DETAILS 

//DEACTIVATE MEMBER

//BACK BUTTON TO LOGIN
const logOutBtn = document.getElementById('logOutBtn');

logOutBtn.addEventListener('click', () => {
    // Remove saved login token
    localStorage.removeItem('token');

    // Return to login page
    window.location.href = '/login/index.html';

})

//=======================================================================================================================================
//sending datas to the backend 
//CREATE MEMBER
// CREATE MEMBER / ADMIN ACCOUNT
const addMem = document.getElementById('addMemBtn');

addMem.addEventListener('click', async (event) => {
    event.preventDefault();

    const name = document.getElementById('name').value.trim();
    const studentNo = document.getElementById('studentNo').value.trim();
    const pass = document.getElementById('password').value;
    const role = document.getElementById('userRole').value;

    if (!name || !studentNo || !pass || !role) {
        alert('Please complete all fields.');
        return;
    }

    try {
        const response = await fetch('/api/createMem', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                name,
                studentNo,
                pass,
                role
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || 'Account creation failed.');
            return;
        }

        alert(`${role.toUpperCase()} account created successfully!`);
    } catch (error) {
        console.error('Create account error:', error);
        alert('Unable to connect to the server.');
    }
});
