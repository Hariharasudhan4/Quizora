const urlParams = new URLSearchParams(window.location.search);
const quizId = urlParams.get('id');

let quizData = null;
let currentIdx = 0;
let userAnswers = {};
let timeLeft = 0;
let timerInterval = null;

if (!localStorage.getItem('token')) window.location.href = 'index.html';

async function initQuiz() {
    console.log("Initializing Quiz ID:", quizId);
    try {
        const res = await fetch(`/api/quizzes/${quizId}`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        quizData = await res.json();
        console.log("Quiz Data Loaded:", quizData);

        if (!quizData || !quizData.questions) {
            alert("Error: Quiz data could not be loaded correctly.");
            return;
        }

        document.getElementById('topicImg').src = quizData.image || 'assets/login-bg.png';
        timeLeft = quizData.time_limit || 300;
        startTimer();
        renderQuestion();
    } catch (err) {
        console.error("Quiz Init Error:", err);
    }
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        const mins = Math.floor(timeLeft / 60);
        const secs = timeLeft % 60;
        const timerEl = document.getElementById('timer');
        if (timerEl) {
            timerEl.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            submitQuiz();
        }
    }, 1000);
}

function renderQuestion() {
    const q = quizData.questions[currentIdx];
    console.log("Rendering Question:", currentIdx, q);

    document.getElementById('quizTitle').innerText = quizData.title;
    document.getElementById('qProgress').innerText = `Question ${currentIdx + 1} of ${quizData.questions.length}`;
    document.getElementById('progressFill').style.width = `${((currentIdx + 1) / quizData.questions.length) * 100}%`;
    document.getElementById('qText').innerText = q.text || q.question_text || "Question text missing";

    const optionsContainer = document.getElementById('optionsGrid');
    if (!optionsContainer) return;

    optionsContainer.innerHTML = '';

    if (q.options && Array.isArray(q.options)) {
        q.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = `option-btn ${userAnswers[q.id] === opt ? 'selected' : ''}`;
            btn.innerText = opt;
            btn.onclick = () => selectOption(q.id, opt);
            optionsContainer.appendChild(btn);
        });
    } else {
        console.error("No options found for question:", q);
        optionsContainer.innerHTML = '<p style="color: red; font-weight: bold;">Error: Options missing for this question.</p>';
    }

    document.getElementById('prevBtn').style.visibility = currentIdx === 0 ? 'hidden' : 'visible';
    const nextBtn = document.getElementById('nextBtn');
    nextBtn.innerText = currentIdx === quizData.questions.length - 1 ? 'Finish Quiz' : 'Next Question';
}

function selectOption(qId, option) {
    userAnswers[qId] = option;
    renderQuestion();
}

document.getElementById('nextBtn').addEventListener('click', () => {
    if (currentIdx < quizData.questions.length - 1) {
        currentIdx++;
        renderQuestion();
    } else {
        submitQuiz();
    }
});

document.getElementById('prevBtn').addEventListener('click', () => {
    if (currentIdx > 0) {
        currentIdx--;
        renderQuestion();
    }
});

async function submitQuiz() {
    clearInterval(timerInterval);
    const user = JSON.parse(localStorage.getItem('user'));

    try {
        const res = await fetch(`/api/quizzes/${quizId}/submit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ userId: user.id, answers: userAnswers })
        });

        const result = await res.json();
        window.location.href = `results.html?id=${result.id}`;
    } catch (err) {
        console.error("Submission Error:", err);
        alert("Failed to submit quiz. Please try again.");
    }
}

initQuiz();
