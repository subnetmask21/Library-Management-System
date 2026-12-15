
const db = require('./db');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function ask(question) {
    return new Promise(resolve => {
        rl.question(question, answer => resolve(answer.trim()));
    });
}

// Hide password while typing
function askPassword(question) {
    return new Promise(resolve => {
        process.stdout.write(question);

        let password = '';

        process.stdin.setRawMode(true);
        process.stdin.resume();
        process.stdin.setEncoding('utf8');

        function onData(char) {
            if (char === '\u0003') {
                process.stdout.write('\n');
                process.exit();
            }

            if (char === '\r' || char === '\n') {
                process.stdin.setRawMode(false);
                process.stdin.pause();
                process.stdin.removeListener('data', onData);
                process.stdout.write('\n');
                resolve(password);
            } else if (char === '\u007f' || char === '\b') {
                password = password.slice(0, -1);
            } else {
                password += char;
            }
        }

        process.stdin.on('data', onData);
    });
}

async function createAdmin() {
    try {
        console.log('\n========== CREATE ADMIN ACCOUNT ==========\n');

        const name = await ask('Admin Name: ');
        const studentNo = await ask('Admin Student Number: ');
        const password = await askPassword('Admin Password: ');

        if (!name || !studentNo || !password) {
            throw new Error('All fields are required.');
        }

        if (password.length < 8) {
            throw new Error('Password must be at least 8 characters.');
        }

        // Check if student number already exists
        const existingUser = db.prepare(
            'SELECT id FROM users WHERE student_no = ?'
        ).get(studentNo);

        if (existingUser) {
            throw new Error('This student number is already registered.');
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // Create admin account
        const result = db.prepare(`
            INSERT INTO users
            (name, student_no, password_hash, role)
            VALUES (?, ?, ?, ?)
        `).run(name, studentNo, passwordHash, 'admin');

        console.log('\n[SUCCESS] ADMIN ACCOUNT CREATED!');
        console.log('Name:', name);
        console.log('Student Number:', studentNo);
        console.log('Role: admin');
        console.log('User ID:', result.lastInsertRowid);

    } catch (error) {
        console.error('\n[ERROR]', error.message);
    } finally {
        rl.close();
        db.close();
    }
}

createAdmin();
