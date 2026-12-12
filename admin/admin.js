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
const seeAllBorrowedBooks = document.getElementById('seeBorrowedBooksBtn');
const BorrowedContainer = document.getElementById('bookContainer');

seeAllBorrowedBooks.addEventListener('click', ()=> {
    //debug gaming
    console.log('see all memebers btn is clicked');

    BorrowedContainer.classList.toggle('show');

    //form logic
    if(seeAllBooksBorrowedContainer.classList.contains('show')){
        seeAllBooksBorrowedContainer.textContent = "CLOSE FORM";
    } else {
        seeAllBooksBorrowedContainer.textContent = "SEE BORROWED BOOKS";
    }
});


//MEMBER DETAILS 

//DEACTIVATE MEMBER