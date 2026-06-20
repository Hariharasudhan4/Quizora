const express = require('express');
const app = express(); 
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs')
const PORT = 5000;
const SECRET_KEY = 'super-secret-quiz-key';

app.use(bodyParser.json());
app.use(express.static('public'));
// Global error handlers to help capture unexpected crashes
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});
process.on('unhandledRejection', (reason, p) => {
    console.error('Unhandled Rejection at:', p, 'reason:', reason);
});

const DB_FILE = './database.json';

const INITIAL_QUIZZES = [
    {
        id: 1,
        title: "Web Development",
        image: "assets/web-dev.png",
        description: "Master HTML, CSS, and Modern JavaScript.",
        time_limit: 300,
        questions: [
            { id: 1, text: "What does HTML stand for?", options: ["Hyper Text Markup Language", "Hyper Tool Multi Language", "High Tech Modern Language", "Hyper Text Style"], answer: "Hyper Text Markup Language" },
            { id: 2, text: "Which property is used to change background color in CSS?", options: ["color", "background-color", "bgcolor", "fill"], answer: "background-color" },
            { id: 3, text: "Which tag is used for the largest heading?", options: ["<head>", "<h6>", "<h1>", "<header>"], answer: "<h1>" },
            { id: 4, text: "What is the correct way to write a JavaScript array?", options: ["var colors = 1 = ('red'), 2 = ('green')", "var colors = ['red', 'green', 'blue']", "var colors = 'red', 'green', 'blue'", "var colors = (1:'red', 2:'green')"], answer: "var colors = ['red', 'green', 'blue']" },
            { id: 5, text: "Which event occurs when the user clicks on an HTML element?", options: ["onmouseclick", "onchange", "onclick", "onmouseover"], answer: "onclick" },
            { id: 6, text: "How do you declare a JavaScript variable?", options: ["v carName", "variable carName", "var carName", "set carName"], answer: "var carName" },
            { id: 7, text: "Which operator is used to assign a value to a variable?", options: ["*", "=", "-", "x"], answer: "=" },
            { id: 8, text: "What is the default display value of a <div>?", options: ["inline", "flex", "block", "inline-block"], answer: "block" },
            { id: 9, text: "Which HTML attribute is used to define inline styles?", options: ["class", "font", "styles", "style"], answer: "style" },
            { id: 10, text: "Which character is used to indicate an end tag?", options: ["<", "/", "*", "^"], answer: "/" }
        ]
    },
    {
        id: 2,
        title: "Python Programming",
        image: "assets/python.png",
        description: "Test your Python basics, loops, and data structures.",
        time_limit: 300,
        questions: [
            { id: 11, text: "What is the correct file extension for Python files?", options: [".pt", ".py", ".pyt", ".python"], answer: ".py" },
            { id: 12, text: "How do you create a variable with the numeric value 5?", options: ["x = 5", "x = int(5)", "Both are correct", "x == 5"], answer: "Both are correct" },
            { id: 13, text: "What is the output of print(2**3)?", options: ["6", "8", "9", "5"], answer: "8" },
            { id: 14, text: "Which method can be used to remove any whitespace from both the beginning and the end of a string?", options: ["trim()", "strip()", "len()", "cut()"], answer: "strip()" },
            { id: 15, text: "How do you start a for loop in Python?", options: ["for x in y:", "for each x in y:", "for (x in y)", "while x in y:"], answer: "for x in y:" },
            { id: 16, text: "Which collection is ordered, changeable, and allows duplicate members?", options: ["Set", "Dictionary", "Tuple", "List"], answer: "List" },
            { id: 17, text: "How do you insert items into a list?", options: ["append()", "add()", "insert()", "push()"], answer: "append()" },
            { id: 18, text: "Which statement is used to stop a loop?", options: ["exit", "stop", "break", "return"], answer: "break" },
            { id: 19, text: "How do you define a function in Python?", options: ["def myFunction():", "function myFunction():", "create myFunction():", "func myFunction():"], answer: "def myFunction():" },
            { id: 20, text: "What is the correct syntax to output 'Hello World' in Python?", options: ["echo('Hello World')", "p('Hello World')", "print('Hello World')", "console.log('Hello World')"], answer: "print('Hello World')" }
        ]
    },
    {
        id: 3,
        title: "Cyber Security",
        image: "assets/cyber-security.png",
        description: "Basics of networking, encryption, and security protocols.",
        time_limit: 300,
        questions: [
            { id: 21, text: "What does VPN stand for?", options: ["Virtual Private Network", "Variable Public Network", "Virtual Personal Node", "Visual Private Network"], answer: "Virtual Private Network" },
            { id: 22, text: "Which of the following is a strong password?", options: ["password123", "12345678", "Blue@89#Sky!", "admin"], answer: "Blue@89#Sky!" },
            { id: 23, text: "What is the primary goal of phishing?", options: ["Speed up internet", "Steal sensitive data", "Clean viruses", "Block ads"], answer: "Steal sensitive data" },
            { id: 24, text: "Which protocol is used for secure web browsing?", options: ["HTTP", "FTP", "HTTPS", "SMTP"], answer: "HTTPS" },
            { id: 25, text: "What is malware?", options: ["Good software", "Malicious software", "Hardware tool", "Cloud storage"], answer: "Malicious software" },
            { id: 26, text: "What does '2FA' stand for?", options: ["Two Factor Authentication", "Two File Access", "Timed Fast Access", "Twice Factor Auth"], answer: "Two Factor Authentication" },
            { id: 27, text: "A 'firewall' in computer networking is used for?", options: ["Heating", "Security", "Storage", "Monitoring speed"], answer: "Security" },
            { id: 28, text: "Which of these is an example of an asymmetric encryption algorithm?", options: ["DES", "AES", "RSA", "Blowfish"], answer: "RSA" },
            { id: 29, text: "Social engineering refers to?", options: ["Building computers", "Manipulating people", "Writing code", "Fixing networks"], answer: "Manipulating people" },
            { id: 30, text: "What is the process of converting readable data into unreadable code?", options: ["Decryption", "Encoding", "Encryption", "Compression"], answer: "Encryption" }
        ]
    },
    {
        id: 4,
        title: "C++ Programming",
        image: "https://cdn-icons-png.flaticon.com/512/6132/6132222.png",
        description: "Standard C++ features, pointers, and memory management.",
        time_limit: 300,
        questions: [
            { id: 31, text: "Who invented C++?", options: ["Bjarne Stroustrup", "Dennis Ritchie", "James Gosling", "Guido van Rossum"], answer: "Bjarne Stroustrup" },
            { id: 32, text: "Which operator is used to access members of a structure through a pointer?", options: [".", "->", "*", "&"], answer: "->" },
            { id: 33, text: "What is the size of 'char' data type in C++?", options: ["1 byte", "2 bytes", "4 bytes", "8 bytes"], answer: "1 byte" },
            { id: 34, text: "In C++, which keyword is used to allocate memory dynamically?", options: ["malloc", "alloc", "new", "create"], answer: "new" },
            { id: 35, text: "Which loop is guaranteed to execute at least once?", options: ["for", "while", "do-while", "None"], answer: "do-while" },
            { id: 36, text: "What is a 'pointer' in C++?", options: ["A variable that stores address", "A variable that stores data", "A keyword", "An operator"], answer: "A variable that stores address" },
            { id: 37, text: "Which header file is used for Input/Output in C++?", options: ["<conio.h>", "<stdio.h>", "<iostream>", "<string.h>"], answer: "<iostream>" },
            { id: 38, text: "How do you start a single line comment in C++?", options: ["/*", "//", "#", "!!"], answer: "//" },
            { id: 39, text: "Which keyword is used to create a class in C++?", options: ["struct", "object", "class", "def"], answer: "class" },
            { id: 40, text: "What is the correct extension for a C++ source file?", options: [".cp", ".c++", ".cpp", ".c"], answer: ".cpp" }
        ]
    },
    {
        id: 5,
        title: "Java Programming",
        image: "https://cdn-icons-png.flaticon.com/512/5968/5968282.png",
        description: "Object-Oriented concepts and core Java syntax.",
        time_limit: 300,
        questions: [
            { id: 41, text: "Which of these is NOT a primitive data type in Java?", options: ["int", "double", "boolean", "String"], answer: "String" },
            { id: 42, text: "What is the extension of a compiled Java class file?", options: [".java", ".class", ".jar", ".exe"], answer: ".class" },
            { id: 43, text: "Which company originally developed Java?", options: ["Sun Microsystems", "Microsoft", "Oracle", "IBM"], answer: "Sun Microsystems" },
            { id: 44, text: "Which keyword is used to inherit a class in Java?", options: ["implements", "inherits", "extends", "using"], answer: "extends" },
            { id: 45, text: "What is the return type of a constructor?", options: ["int", "void", "void or int", "None of the above"], answer: "None of the above" },
            { id: 46, text: "In Java, what is the default value of a boolean?", options: ["true", "false", "null", "0"], answer: "false" },
            { id: 47, text: "Which method is the starting point for any Java program?", options: ["start()", "run()", "main()", "init()"], answer: "main()" },
            { id: 48, text: "Which keyword is used to define a constant in Java?", options: ["const", "final", "static", "fixed"], answer: "final" },
            { id: 49, text: "What is the size of 'int' in Java?", options: ["16-bit", "32-bit", "64-bit", "8-bit"], answer: "32-bit" },
            { id: 50, text: "Which of these is an IDE for Java?", options: ["PyCharm", "Eclipse", "Visual Studio", "Sublime"], answer: "Eclipse" }
        ]
    },
    {
        id: 6,
        title: "C Programming",
        image: "https://cdn-icons-png.flaticon.com/512/3588/3588613.png",
        description: "Procedural programming and structured syntax in C.",
        time_limit: 300,
        questions: [
            { id: 51, text: "Which keyword is used to define a constant in C?", options: ["const", "final", "define", "static"], answer: "const" },
            { id: 52, text: "Who is the father of C language?", options: ["Steve Jobs", "James Gosling", "Dennis Ritchie", "Rasmus Lerdorf"], answer: "Dennis Ritchie" },
            { id: 53, text: "Which of these is used for multi-line comments in C?", options: ["//", "/* */", "#", "--"], answer: "/* */" },
            { id: 54, text: "How do you declare a pointer in C?", options: ["int &p", "int *p", "ptr int p", "int p*"], answer: "int *p" },
            { id: 55, text: "Which function is used to read a character in C?", options: ["scanf()", "printf()", "getchar()", "read()"], answer: "getchar()" },
            { id: 56, text: "What is the format specifier for an integer in C?", options: ["%d", "%f", "%c", "%s"], answer: "%d" },
            { id: 57, text: "Which header file is needed for printf()?", options: ["<conio.h>", "<stdlib.h>", "<stdio.h>", "<math.h>"], answer: "<stdio.h>" },
            { id: 58, text: "What is the result of 5 / 2 in C (as integers)?", options: ["2.5", "2", "3", "0"], answer: "2" },
            { id: 59, text: "Which keyword is used to return a value from a function?", options: ["back", "result", "return", "exit"], answer: "return" },
            { id: 60, text: "What is the maximum size of a 'char' in C?", options: ["1 byte", "2 bytes", "4 bytes", "8 bytes"], answer: "1 byte" }
        ]
    },
    {
        id: 7,
        title: "JavaScript",
        image: "https://cdn-icons-png.flaticon.com/512/5968/5968292.png",
        description: "Dynamic web development and DOM manipulation.",
        time_limit: 300,
        questions: [
            { id: 61, text: "Which symbol is used for comments in JavaScript?", options: ["//", "/* */", "Both", "#"], answer: "Both" },
            { id: 62, text: "Which method is used to write data into the browser console?", options: ["print()", "write()", "console.log()", "display()"], answer: "console.log()" },
            { id: 63, text: "Which keyword is used to define a constant in JS?", options: ["let", "var", "const", "def"], answer: "const" },
            { id: 64, text: "Which operator is used to compare both value and type?", options: ["==", "===", "=", "!="], answer: "===" },
            { id: 65, text: "How do you find the length of a string in JS?", options: ["size()", "count()", "length", "index()"], answer: "length" },
            { id: 66, text: "Which event occurs when a user clicks on an element?", options: ["onmouseover", "onclick", "onchange", "load"], answer: "onclick" },
            { id: 67, text: "What is the correct way to write an alert in JS?", options: ["alertBox()", "msg()", "alert()", "popup()"], answer: "alert()" },
            { id: 68, text: "Which function is used to convert a string to an integer?", options: ["toInt()", "Number()", "parseInt()", "cast()"], answer: "parseInt()" },
            { id: 69, text: "Which of these is a JavaScript framework?", options: ["Django", "React", "Laravel", "Flask"], answer: "React" },
            { id: 70, text: "What is the default value of an undefined variable?", options: ["0", "null", "undefined", "false"], answer: "undefined" }
        ]
    },
    {
        id: 8,
        title: "SQL Database",
        image: "https://cdn-icons-png.flaticon.com/512/4248/4248443.png",
        description: "Relational database queries and management.",
        time_limit: 300,
        questions: [
            { id: 71, text: "What does SQL stand for?", options: ["Structured Query Language", "Strong Quality Language", "Structured Question List", "Simple Query Link"], answer: "Structured Query Language" },
            { id: 72, text: "Which command is used to retrieve data from a database?", options: ["GET", "OPEN", "SELECT", "FETCH"], answer: "SELECT" },
            { id: 73, text: "Which SQL statement is used to update data?", options: ["SAVE", "UPDATE", "MODIFY", "CHANGE"], answer: "UPDATE" },
            { id: 74, text: "Which SQL statement is used to delete data?", options: ["REMOVE", "DROP", "DELETE", "TRUNCATE"], answer: "DELETE" },
            { id: 75, text: "Which clause is used to filter records?", options: ["HAVING", "GROUP BY", "WHERE", "ORDER BY"], answer: "WHERE" },
            { id: 76, text: "What is the default sort order for ORDER BY?", options: ["Descending", "Ascending", "Random", "Index"], answer: "Ascending" },
            { id: 77, text: "Which command is used to create a new table?", options: ["GENERATE TABLE", "BUILD TABLE", "CREATE TABLE", "NEW TABLE"], answer: "CREATE TABLE" },
            { id: 78, text: "Which constraint uniquely identifies each record?", options: ["NOT NULL", "UNIQUE", "PRIMARY KEY", "FOREIGN KEY"], answer: "PRIMARY KEY" },
            { id: 79, text: "How do you return all columns from 'Users'?", options: ["SELECT all FROM Users", "SELECT * FROM Users", "SELECT Users", "GET * FROM Users"], answer: "SELECT * FROM Users" },
            { id: 80, text: "Which SQL operator is used to search for a pattern?", options: ["BETWEEN", "LIKE", "IN", "IS"], answer: "LIKE" }
        ]
    }
];

function initDB() {
    if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], quizzes: INITIAL_QUIZZES, results: [] }, null, 2));
    } else {
        const data = JSON.parse(fs.readFileSync(DB_FILE));
        data.quizzes = INITIAL_QUIZZES; // Always force fresh quizzes
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    }
}

initDB();

const getData = () => JSON.parse(fs.readFileSync(DB_FILE));
const saveData = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;
    const data = getData();
    if (data.users.find(u => u.username === username)) return res.status(400).json({ error: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = { id: Date.now().toString(), username, password: hashedPassword };
    data.users.push(newUser);
    saveData(data);
    res.json({ success: true });
});

app.post('/api/login', async (req, res) => {
    try {
        console.log('Login request body:', req.body);
        if (!req.body || !req.body.username || !req.body.password) {
            console.warn('Login attempt with missing fields');
            return res.status(400).json({ error: 'Missing username or password' });
        }

        const { username, password } = req.body;
        console.log(`Login attempt for username: ${username}`);

        let data;
        try {
            data = getData();
        } catch (readErr) {
            console.error('Failed reading DB file:', readErr);
            return res.status(500).json({ error: 'Internal server error reading database' });
        }

        const user = data.users.find(u => u.username === username);

        if (user && await bcrypt.compare(password, user.password)) {
            const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '1h' });
            res.json({ token, user: { 
                id: user.id, 
                username: user.username, 
                firstName: user.firstName || "", 
                lastName: user.lastName || "", 
                department: user.department || "", 
                college: user.college || "", 
                year: user.year || "", 
                phone: user.phone || "" 
            } });
        } else {
            console.log('Invalid credentials for username:', username);
            res.status(401).json({ error: "Invalid credentials" });
        }
    } catch (err) {
        console.error('Login error (catch-all):', err);
        res.status(500).json({ error: 'Server error during login' });
    }
});

app.put('/api/users/:id', (req, res) => {
    const { id } = req.params;
    const { firstName, lastName, department, college, year, phone } = req.body;
    const data = getData();
    const userIdx = data.users.findIndex(u => u.id === id);
    if (userIdx === -1) return res.status(404).json({ error: "User not found" });

    data.users[userIdx] = {
        ...data.users[userIdx],
        firstName: firstName !== undefined ? firstName : (data.users[userIdx].firstName || ""),
        lastName: lastName !== undefined ? lastName : (data.users[userIdx].lastName || ""),
        department: department !== undefined ? department : (data.users[userIdx].department || ""),
        college: college !== undefined ? college : (data.users[userIdx].college || ""),
        year: year !== undefined ? year : (data.users[userIdx].year || ""),
        phone: phone !== undefined ? phone : (data.users[userIdx].phone || "")
    };

    saveData(data);
    res.json({ success: true, user: {
        id: data.users[userIdx].id,
        username: data.users[userIdx].username,
        firstName: data.users[userIdx].firstName,
        lastName: data.users[userIdx].lastName,
        department: data.users[userIdx].department,
        college: data.users[userIdx].college,
        year: data.users[userIdx].year,
        phone: data.users[userIdx].phone
    }});
});

app.get('/api/quizzes', (req, res) => {
    const data = getData();
    const quizList = data.quizzes.map(({ questions, ...rest }) => rest);
    res.json(quizList);
});

app.get('/api/quizzes/:id', (req, res) => {
    const data = getData();
    const quiz = data.quizzes.find(q => q.id == req.params.id);
    console.log(`Serving quiz ID ${req.params.id}: ${quiz ? quiz.title : 'NOT FOUND'}`);
    if (!quiz) return res.status(404).json({ error: "Quiz not found" });
    const sanitizedQuestions = quiz.questions.map(({ answer, ...rest }) => {
        console.log(`  Question ${rest.id} options: ${rest.options ? rest.options.length : 'MISSING'}`);
        return rest;
    });
    res.json({ ...quiz, questions: sanitizedQuestions });
});

app.post('/api/quizzes/:id/submit', (req, res) => {
    const { userId, answers } = req.body;
    const data = getData();
    const quiz = data.quizzes.find(q => q.id == req.params.id);

    let score = 0;
    const feedback = quiz.questions.map(q => {
        const isCorrect = q.answer === answers[q.id];
        if (isCorrect) score++;
        return {
            questionId: q.id,
            text: q.text,
            userAnswer: answers[q.id],
            correctAnswer: q.answer,
            isCorrect
        };
    });

    const result = {
        id: Date.now().toString(),
        userId: userId.toString(),
        quizId: quiz.id,
        quizTitle: quiz.title,
        score,
        total: quiz.questions.length,
        feedback,
        date: new Date().toISOString()
    };
    data.results.push(result);
    saveData(data);
    res.json(result);
});

app.get('/api/history/:userId', (req, res) => {
    const data = getData();
    const uid = req.params.userId.toString();
    const userResults = data.results.filter(r => r.userId.toString() === uid)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    console.log(`History requested for UID: ${uid} | Found: ${userResults.length} records`);
    res.json(userResults);
});

app.get('/api/results/:id', (req, res) => {
    const data = getData();
    const result = data.results.find(r => r.id.toString() === req.params.id.toString());
    res.json(result);
});

app.delete('/api/results/:id', (req, res) => {
    const data = getData();
    const resultId = req.params.id.toString();
    const initialLength = data.results.length;
    data.results = data.results.filter(r => r.id.toString() !== resultId);

    if (data.results.length < initialLength) {
        saveData(data);
        console.log(`Deleted result ID: ${resultId}`);
        res.json({ success: true });
    } else {
        res.status(404).json({ error: "Result not found" });
    }
});

app.listen(PORT, () => console.log(`Server running at 'http://localhost:5000/api/login`));
