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

//ADD MEMBER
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