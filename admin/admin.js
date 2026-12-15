
// ==========================================
// LIBRARY MANAGEMENT SYSTEM - ADMIN JS
// ==========================================


// ==========================================
// 1. DOM ELEMENTS
// ==========================================

const logOutBtn = document.getElementById('logOutBtn');

const addBookBtn = document.getElementById('addBooks');
const addBookFormContainer = document.getElementById('addBookForm');
const closeBookFormBtn = document.getElementById('closeBookForm');
const bookForm = document.getElementById('bookForm');
const bookContainer = document.querySelector('.bookContainer');

const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

const addMemberBtn = document.getElementById('addMemberBtn');
const addMemberContainer = document.querySelector('.addMemberContainer');
const closeMemberFormBtn = document.getElementById('closeMemberForm');
const memberForm = document.getElementById('memberForm');

const borrowedBooksBtn = document.getElementById('seeBorrowedBooksBtn');
const borrowedBooksContainer = document.querySelector('.borrowedBooksContainer');


// ==========================================
// 2. AUTHENTICATION
// ==========================================

async function initializeAdmin() {

    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    let currentUser = null;

    try {
        currentUser = savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
        console.error('Invalid saved user:', error);
    }

    if (!token || !currentUser || currentUser.role !== 'admin') {

        localStorage.removeItem('token');
        localStorage.removeItem('user');

        window.location.href = '/login/index.html';

        return;
    }


    // ======================================
    // 3. AUTHORIZATION RESPONSE HANDLER
    // ======================================

    async function handleUnauthorized(response) {

        if (response.status === 401 || response.status === 403) {

            alert('Your session has expired or you do not have admin access.');

            localStorage.removeItem('token');
            localStorage.removeItem('user');

            window.location.href = '/login/index.html';

            return true;
        }

        return false;
    }


    // ======================================
    // 4. OPEN AND CLOSE BOOK FORM
    // ======================================

    function setBookFormVisibility(show) {

        if (!addBookFormContainer) return;

        addBookFormContainer.style.display = show ? 'block' : 'none';

        if (addBookBtn) {
            addBookBtn.textContent = show ? 'Close Form' : 'Add Books';
        }
    }

    if (addBookBtn) {

        addBookBtn.addEventListener('click', () => {

            const isHidden =
                window.getComputedStyle(addBookFormContainer).display === 'none';

            setBookFormVisibility(isHidden);

        });
    }

    if (closeBookFormBtn) {

        closeBookFormBtn.addEventListener('click', () => {
            setBookFormVisibility(false);
        });
    }


    // ======================================
    // 5. OPEN AND CLOSE MEMBER FORM
    // ======================================

    function setMemberFormVisibility(show) {

        if (!addMemberContainer) return;

        addMemberContainer.style.display = show ? 'block' : 'none';

        if (addMemberBtn) {
            addMemberBtn.textContent = show ? 'Close Form' : 'Add Member';
        }
    }

    if (addMemberBtn) {

        addMemberBtn.addEventListener('click', () => {

            const isHidden =
                window.getComputedStyle(addMemberContainer).display === 'none';

            setMemberFormVisibility(isHidden);

        });
    }

    if (closeMemberFormBtn) {

        closeMemberFormBtn.addEventListener('click', () => {
            setMemberFormVisibility(false);
        });
    }


    // Escape closes either open form
    document.addEventListener('keydown', (event) => {

        if (event.key === 'Escape') {
            setBookFormVisibility(false);
            setMemberFormVisibility(false);
        }

    });


    // ======================================
    // 6. ADD BOOK TO DATABASE
    // ======================================

    if (bookForm) {

        bookForm.addEventListener('submit', async (event) => {

            event.preventDefault();

            const submitBtn = document.getElementById('addFormSubmitBtn');

            const formData = new FormData(bookForm);

            try {

                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Saving Book...';
                }

                const response = await fetch('/api/books', {

                    method: 'POST',

                    headers: {
                        'Authorization': `Bearer ${token}`
                    },

                    body: formData

                });

                if (await handleUnauthorized(response)) return;

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || 'Failed to add book.');
                }

                alert(data.message || 'Book successfully added!');

                bookForm.reset();

                setBookFormVisibility(false);

                await loadBooks();

            } catch (error) {

                console.error('Add Book Error:', error);

                alert(error.message || 'Unable to add book.');

            } finally {

                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'SUBMIT BOOK';
                }

            }

        });
    }


    // ======================================
    // 7. DISPLAY MESSAGE IN BOOK CONTAINER
    // ======================================

    function showBookMessage(message) {

        if (!bookContainer) return;

        const messageElement = document.createElement('p');

        messageElement.classList.add('bookEmptyMessage');
        messageElement.textContent = message;

        bookContainer.appendChild(messageElement);
    }


    // ======================================
    // 8. LOAD BOOKS FROM DATABASE
    // ======================================

    async function loadBooks() {

        if (!bookContainer) return;

        try {

            bookContainer.innerHTML = '';

            showBookMessage('Loading books...');

            const response = await fetch('/api/books', {

                method: 'GET',

                headers: {
                    'Authorization': `Bearer ${token}`
                }

            });

            if (await handleUnauthorized(response)) return;

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Unable to retrieve books.');
            }

            bookContainer.innerHTML = '';

            if (!data.books || data.books.length === 0) {
                showBookMessage('No books available.');
                return;
            }

            data.books.forEach((book) => {

                const bookCard = document.createElement('div');

                bookCard.classList.add('bookCard');

                // Book cover
                if (book.cover_image) {

                    const cover = document.createElement('img');

                    cover.src = book.cover_image;
                    cover.alt = `${book.title || 'Book'} cover`;
                    cover.classList.add('bookCover');

                    bookCard.appendChild(cover);

                }

                // Book information
                const details = [
                    ['Title', book.title],
                    ['Author', book.author],
                    ['Book Code', book.book_code],
                    ['ISBN', book.isbn],
                    ['Category', book.category],
                    ['Quantity', book.quantity],
                    ['Shelf Location', book.shelf_location],
                    ['Publisher', book.publisher],
                    ['Publication Year', book.publication_year],
                    ['Edition', book.edition],
                    ['Language', book.language],
                    ['Description', book.description]
                ];

                details.forEach(([label, value], index) => {

                    const element = document.createElement(
                        index === 0 ? 'h3' : 'p'
                    );

                    if (index === 0) {
                        element.textContent = value || 'Untitled Book';
                    } else {
                        element.textContent = `${label}: ${value ?? 'N/A'}`;
                    }

                    bookCard.appendChild(element);

                });

                bookContainer.appendChild(bookCard);

            });

            // Apply search again after refreshing books
            searchBooks();

        } catch (error) {

            console.error('Load Books Error:', error);

            bookContainer.innerHTML = '';

            showBookMessage('Unable to load books. Please try again.');

        }
    }


    // ======================================
    // 9. SEARCH BOOKS
    // ======================================

    function searchBooks() {

        if (!searchInput || !bookContainer) return;

        const searchValue = searchInput.value.trim().toLowerCase();

        const bookCards = bookContainer.querySelectorAll('.bookCard');

        let visibleBooks = 0;

        bookCards.forEach((card) => {

            const bookInformation = card.textContent.toLowerCase();

            const matches = bookInformation.includes(searchValue);

            card.style.display = matches ? '' : 'none';

            if (matches) {
                visibleBooks++;
            }

        });

        const oldMessage =
            bookContainer.querySelector('.bookEmptyMessage');

        if (oldMessage) {
            oldMessage.remove();
        }

        if (bookCards.length > 0 && visibleBooks === 0) {
            showBookMessage('No matching books found.');
        }

    }

    // Live search while typing
    if (searchInput) {

        searchInput.addEventListener('input', searchBooks);

        searchInput.addEventListener('keydown', (event) => {

            if (event.key === 'Enter') {
                event.preventDefault();
                searchBooks();
            }

        });
    }

    // Search button
    if (searchBtn) {
        searchBtn.addEventListener('click', searchBooks);
    }


    // ======================================
    // 10. CREATE MEMBER OR ADMIN ACCOUNT
    // ======================================

    if (memberForm) {

        memberForm.addEventListener('submit', async (event) => {

            event.preventDefault();

            const name =
                document.getElementById('memberName').value.trim();

            const studentNo =
                document.getElementById('studentNo').value.trim();

            const password =
                document.getElementById('memberPassword').value;

            const role =
                document.getElementById('memberRole').value;

            const submitBtn = document.getElementById('addMemBtn');

            if (!name || !studentNo || !password || !role) {
                alert('Please complete all fields.');
                return;
            }

            if (password.length < 8) {
                alert('Password must contain at least 8 characters.');
                return;
            }

            try {

                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Creating Account...';
                }

                const response = await fetch('/api/createMem', {

                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        name,
                        studentNo,
                        pass: password,
                        role
                    })

                });

                if (await handleUnauthorized(response)) return;

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || 'Account creation failed.');
                }

                alert(data.message || 'Account created successfully!');

                memberForm.reset();

                setMemberFormVisibility(false);

            } catch (error) {

                console.error('Create Account Error:', error);

                alert(error.message || 'Unable to create account.');

            } finally {

                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Create Account';
                }

            }

        });
    }


    // ======================================
    // 11. BORROWED BOOKS DISPLAY TOGGLE
    // ======================================

    if (borrowedBooksBtn && borrowedBooksContainer) {

        borrowedBooksBtn.addEventListener('click', () => {

            const isHidden =
                window.getComputedStyle(borrowedBooksContainer).display === 'none';

            borrowedBooksContainer.style.display =
                isHidden ? 'block' : 'none';

            borrowedBooksBtn.textContent = isHidden
                ? 'Hide Borrowed Books'
                : 'See Borrowed Books';

        });
    }


    // ======================================
    // 12. LOGOUT
    // ======================================

    if (logOutBtn) {

        logOutBtn.addEventListener('click', () => {

            localStorage.removeItem('token');
            localStorage.removeItem('user');

            window.location.href = '/login/index.html';

        });
    }


    // ======================================
    // 13. INITIALIZE DASHBOARD
    // ======================================

    await loadBooks();

}


// ==========================================
// START ADMIN DASHBOARD
// ==========================================

initializeAdmin();
