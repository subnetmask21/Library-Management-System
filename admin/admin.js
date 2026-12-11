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

//SEE ALL BOOKS (BORROWED)

//SEARCH BOOKS

//ADD MEMBER

//SEE ALL MEMBER
const seeAllMemebers = document.getElementById('seeBorrowedBooksBtn');

//MEMBER DETAILS 

//DEACTIVATE MEMBER