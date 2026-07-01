// =============================
// VARIABLES
// =============================

let questions = [];
let currentQuestion = 0;
let userAnswers = [];
let score = 0;

let timeLeft = 60 * 60;
let timer = null;

// =============================
// HTML ELEMENTS
// =============================

const questionEl = document.getElementById("question");
const answersEl = document.getElementById("answers");
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");

// =============================
// START SECTION
// =============================

function startSection(section) {

    if (section === 1) questions = section1;
    else if (section === 2) questions = section2;
    else if (section === 3) questions = section3;
    else if (section === 4) questions = section4;
    else if (section === 5) questions = section5;
    else if (section === 6) questions = section6;
    else if (section === 7) questions = section7;
    else if (section === 8) questions = section8;
    else if (section === 9) questions = section9;
    else if (section === 10) questions = section10;
    

    currentQuestion = 0;
    score = 0;
    timeLeft = 60 * 60;

    userAnswers = questions.map(q =>
        Array.isArray(q.answer) ? [] : null
    );

    document.getElementById("homePage").classList.add("hidden");
    document.querySelector(".container").classList.remove("hidden");
    document.getElementById("result").classList.add("hidden");

    clearInterval(timer);
    timer = setInterval(updateTimer, 1000);

    loadQuestion();
}

// =============================
// LOAD QUESTION
// =============================

function loadQuestion() {

    const q = questions[currentQuestion];

    progressText.innerText =
        `Question ${currentQuestion + 1} of ${questions.length}`;

    progressBar.style.width =
        ((currentQuestion + 1) / questions.length) * 100 + "%";

    questionEl.innerText = q.question;
    answersEl.innerHTML = "";

    q.options.forEach((option, index) => {

        const div = document.createElement("div");
        div.className = "option";

        const input = document.createElement("input");

        input.type = Array.isArray(q.answer) ? "checkbox" : "radio";
        input.name = "answer";
        input.id = "option" + index;

        if (Array.isArray(q.answer)) {
            input.checked = userAnswers[currentQuestion].includes(index);
        } else {
            input.checked = userAnswers[currentQuestion] === index;
        }

        // ONLY STORE ANSWER (NO COLORING HERE)
        input.onchange = () => {

            if (Array.isArray(q.answer)) {

                if (input.checked) {
                    if (!userAnswers[currentQuestion].includes(index)) {
                        userAnswers[currentQuestion].push(index);
                    }
                } else {
                    userAnswers[currentQuestion] =
                        userAnswers[currentQuestion].filter(i => i !== index);
                }

            } else {
                userAnswers[currentQuestion] = index;
            }
        };

        const label = document.createElement("label");
        label.htmlFor = input.id;
        label.innerText = option;

        div.appendChild(input);
        div.appendChild(label);

        answersEl.appendChild(div);
    });

    prevBtn.disabled = currentQuestion === 0;
    nextBtn.innerText =
        currentQuestion === questions.length - 1 ? "Finish" : "Next";
}

// =============================
// NAVIGATION
// =============================

nextBtn.onclick = () => {
    if (currentQuestion === questions.length - 1) {
        finishQuiz();
    } else {
        currentQuestion++;
        loadQuestion();
    }
};

prevBtn.onclick = () => {
    if (currentQuestion > 0) {
        currentQuestion--;
        loadQuestion();
    }
};

// =============================
// TIMER
// =============================

function updateTimer() {

    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;

    document.getElementById("timer").innerText =
        `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

    if (timeLeft <= 0) {
        clearInterval(timer);
        alert("Time is up!");
        finishQuiz();
        return;
    }

    timeLeft--;
}

// =============================
// FINISH QUIZ
// =============================

function finishQuiz() {

    clearInterval(timer);
    score = 0;

    const reviewBox = document.getElementById("reviewBox");
    reviewBox.innerHTML = "";

    questions.forEach((q, i) => {

        let userAnswer = "";
        let correctAnswer = "";
        let isCorrect = false;

        if (Array.isArray(q.answer)) {

            const user = userAnswers[i] || [];

            userAnswer = user.map(x => q.options[x]).join(", ");
            correctAnswer = q.answer.map(x => q.options[x]).join(", ");

            isCorrect =
                JSON.stringify([...user].sort()) ===
                JSON.stringify([...q.answer].sort());

        } else {

            userAnswer = q.options[userAnswers[i]] || "Not Answered";
            correctAnswer = q.options[q.answer];

            isCorrect = userAnswers[i] === q.answer;
        }

        if (isCorrect) score++;

        const div = document.createElement("div");
        div.style.padding = "10px";
        div.style.margin = "10px 0";
        div.style.border = "1px solid #ccc";

        div.innerHTML = `
            <p><b>Q${i + 1}</b></p>
            <p>Your Answer:
                <span style="color:${isCorrect ? 'green' : 'red'}">
                    ${userAnswer}
                </span>
            </p>
            <p>Correct Answer:
                <span style="color:green">
                    ${correctAnswer}
                </span>
            </p>
        `;

        reviewBox.appendChild(div);
    });

    const percentage =
        ((score / questions.length) * 100).toFixed(2);

    document.querySelector(".container").classList.add("hidden");
    document.getElementById("result").classList.remove("hidden");

    document.getElementById("scoreText").innerHTML = `
        <h2>${score} / ${questions.length}</h2>
        <h3>${percentage}%</h3>
    `;
    showAnalytics(score, questions.length);
}

// =============================
// PDF DOWNLOAD
// =============================

function getStudentInfo() {

    const studentName = prompt("Enter Student Name:");
    if (!studentName) return;

    const registerNo = prompt("Enter Register Number:");
    if (!registerNo) return;

    const examName = prompt("Enter Exam Name:", "Mock Test");

    downloadPDF(studentName, registerNo, examName);
}
function showAnalytics(score, total) {

    const wrong = total - score;

    const ctx = document.getElementById("resultChart");

    new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["Correct", "Wrong"],
            datasets: [{
                data: [score, wrong],
                backgroundColor: ["#22c55e", "#ef4444"],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                },
                title: {
                    display: true,
                    text: "Performance Analytics"
                }
            }
        }
    });
}
function goHome() {

    document.getElementById("result").classList.add("hidden");
    document.getElementById("homePage").classList.remove("hidden");

    document.querySelector(".container").classList.add("hidden");
}