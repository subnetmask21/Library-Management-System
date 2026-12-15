console.log('Member page script loaded.');

getComputedStyle(document.body).backgroundColor

document.readyState

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // ELEMENTS
    // ==========================================

    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');

    const borrowedBooksBtn =
        document.getElementById('seeAllBooksBorrowed');

    const logOutBtn = document.getElementById('logOutBtn');
    const userProfileBtn = document.getElementById('userProfileBtn');

    const bookList = document.getElementById('bookList');
    const borrowedBooksSection =
        document.getElementById('borrowedBooksSection');

    const borrowedBooksList =
        document.getElementById('borrowedBooksList');

    const availableBooksSection =
        document.getElementById('availableBooksSection');

    const messageBox = document.getElementById('messageBox');

    // ==========================================
    // AUTHENTICATION
    // ==========================================

    const token = localStorage.getItem('token');
    const currentUser = JSON.parse(
        localStorage.getItem('user') || 'null'
    );

    if (!token || !currentUser || currentUser.role !== 'member') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        window.location.href = '/login/index.html';
        return;
    }

    // ==========================================
    // API HELPER
    // ==========================================

    async function apiRequest(url, options = {}) {

        const response = await fetch(url, {
            ...options,
            headers: {
                ...(options.headers || {}),
                Authorization: `Bearer ${token}`
            }
        });

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');

            window.location.href = '/login/index.html';

            throw new Error('Your session has expired.');
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Something went wrong.');
        }

        return data;
    }

    // ==========================================
    // MESSAGE DISPLAY
    // ==========================================

    function showMessage(message, type = 'success') {

        messageBox.textContent = message;
        messageBox.className = `messageBox ${type}`;
        messageBox.style.display = 'block';

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    // ==========================================
    // AVAILABLE BOOKS
    // ==========================================

    let allBooks = [];

    async function loadBooks() {

        bookList.innerHTML = '<p>Loading available books...</p>';

        try {

            const data = await apiRequest('/api/member/books');

            allBooks = data.books || [];

            displayBooks(allBooks);

        } catch (error) {

            bookList.innerHTML = '';

            showMessage(error.message, 'error');
        }
    }

    // ==========================================
    // DISPLAY BOOKS
    // ==========================================

    function displayBooks(books) {

        bookList.innerHTML = '';

        if (books.length === 0) {

            bookList.innerHTML = `
                <div class="emptyMessage">
                    <h3>No available books found.</h3>
                    <p>Try searching for another book.</p>
                </div>
            `;

            return;
        }

        books.forEach(book => {

            const card = document.createElement('article');
            card.className = 'memberBookCard';

            // BOOK COVER
            const image = document.createElement('img');
            image.className = 'memberBookCover';
            image.alt = `${book.title} cover`;

            image.src = book.cover_image
                ? book.cover_image
                : '/uploads/default-book-cover.png';

            image.onerror = () => {
                image.onerror = null;
                image.src = '';
                image.alt = 'No book cover available';
            };

            // BOOK DETAILS
            const details = document.createElement('div');
            details.className = 'memberBookDetails';

            const title = document.createElement('h3');
            title.textContent = book.title;

            const author = document.createElement('p');
            author.textContent = `Author: ${book.author}`;

            const category = document.createElement('p');
            category.textContent =
                `Category: ${book.category || 'Not specified'}`;

            const isbn = document.createElement('p');
            isbn.textContent = `ISBN: ${book.isbn || 'Not specified'}`;

            const quantity = document.createElement('p');
            quantity.textContent =
                `Available copies: ${book.quantity}`;

            const borrowBtn = document.createElement('button');
            borrowBtn.type = 'button';
            borrowBtn.className = 'borrowBtn';
            borrowBtn.textContent = 'Borrow Book';

            borrowBtn.addEventListener('click', () => {
                borrowBook(book.id, borrowBtn);
            });

            details.append(
                title,
                author,
                category,
                isbn,
                quantity,
                borrowBtn
            );

            card.append(image, details);

            bookList.appendChild(card);
        });
    }

    // ==========================================
    // SEARCH BOOKS
    // ==========================================

    function searchBooks() {

        const searchTerm = searchInput.value
            .trim()
            .toLowerCase();

        const filteredBooks = allBooks.filter(book => {

            const searchableText = [
                book.title,
                book.author,
                book.isbn,
                book.book_code,
                book.category,
                book.publisher
            ].join(' ').toLowerCase();

            return searchableText.includes(searchTerm);
        });

        displayBooks(filteredBooks);
    }

    searchInput.addEventListener('input', searchBooks);
    searchBtn.addEventListener('click', searchBooks);

    searchInput.addEventListener('keydown', event => {

        if (event.key === 'Enter') {
            searchBooks();
        }
    });

    // ==========================================
    // BORROW BOOK
    // ==========================================

    async function borrowBook(bookId, button) {

        const confirmed = window.confirm(
            'Do you want to request this book?'
        );

        if (!confirmed) {
            return;
        }

        button.disabled = true;
        button.textContent = 'Processing...';

        try {

            const data = await apiRequest(
                `/api/member/borrow/${bookId}`,
                {
                    method: 'POST'
                }
            );

            showMessage(
                data.message ||
                'Borrow request successful! Please pick up your book at the counter.',
                'success'
            );

            await loadBooks();
            await loadBorrowedBooks();

        } catch (error) {

            showMessage(error.message, 'error');

            button.disabled = false;
            button.textContent = 'Borrow Book';
        }
    }

    // ==========================================
    // LOAD BORROWED BOOKS
    // ==========================================

    async function loadBorrowedBooks() {

        borrowedBooksList.innerHTML =
            '<p>Loading your borrowing records...</p>';

        try {

            const data = await apiRequest('/api/member/borrowings');

            displayBorrowedBooks(data.borrowings || []);

        } catch (error) {

            borrowedBooksList.innerHTML = '';

            showMessage(error.message, 'error');
        }
    }

    // ==========================================
    // DISPLAY BORROWED BOOKS
    // ==========================================

    function displayBorrowedBooks(borrowings) {

        borrowedBooksList.innerHTML = '';

        if (borrowings.length === 0) {

            borrowedBooksList.innerHTML = `
                <div class="emptyMessage">
                    <h3>You have no borrowing records.</h3>
                </div>
            `;

            return;
        }

        borrowings.forEach(record => {

            const card = document.createElement('div');
            card.className = 'borrowedBookCard';

            const title = document.createElement('h3');
            title.textContent = record.title;

            const author = document.createElement('p');
            author.textContent = `Author: ${record.author}`;

            const requested = document.createElement('p');
            requested.textContent =
                `Requested: ${record.requested_at}`;

            const status = document.createElement('p');
            status.className = 'borrowStatus';

            if (record.status === 'pending_pickup') {
                status.textContent = 'Status: Waiting for pickup';
            } else if (record.status === 'borrowed') {
                status.textContent = 'Status: Borrowed';
            } else if (record.status === 'returned') {
                status.textContent = 'Status: Returned';
            } else {
                status.textContent = `Status: ${record.status}`;
            }

            const pickupMessage = document.createElement('p');

            if (record.status === 'pending_pickup') {
                pickupMessage.textContent =
                    'Please pick up your book at the counter.';
            }

            card.append(title, author, requested, status);

            if (pickupMessage.textContent) {
                card.appendChild(pickupMessage);
            }

            borrowedBooksList.appendChild(card);
        });
    }

    // ==========================================
    // SHOW BORROWED BOOKS
    // ==========================================

    borrowedBooksBtn.addEventListener('click', async () => {

        const showingBorrowed =
            borrowedBooksSection.style.display === 'block';

        if (showingBorrowed) {

            borrowedBooksSection.style.display = 'none';
            availableBooksSection.style.display = 'block';

        } else {

            availableBooksSection.style.display = 'none';
            borrowedBooksSection.style.display = 'block';

            await loadBorrowedBooks();
        }
    });

    // ==========================================
    // USER PROFILE
    // ==========================================

    userProfileBtn.addEventListener('click', () => {

        showMessage(
            `Logged in as ${currentUser.name} (${currentUser.studentNo}).`,
            'info'
        );
    });

    // ==========================================
    // LOGOUT
    // ==========================================

    logOutBtn.addEventListener('click', () => {

        const confirmed = window.confirm(
            'Are you sure you want to log out?'
        );

        if (!confirmed) {
            return;
        }

        localStorage.removeItem('token');
        localStorage.removeItem('user');

        window.location.href = '/login/index.html';
    });

    // ==========================================
    // INITIAL LOAD
    // ==========================================

    loadBooks();
    loadBorrowedBooks();

});
