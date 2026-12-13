
const API_URL = "https://onlinequizapplication-ys4e.onrender.com";

const quizData = {
    "Java Programming": [],
    "HTML & CSS": [
        { question: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Text Machine Language", "Hyperlinks Text Management Language", "Home Tool Markup Language"], answer: "Hyper Text Markup Language" },
        { question: "Which tag is used for the largest heading?", options: ["<h6>", "<head>", "<h1>", "<heading>"], answer: "<h1>" },
        { question: "Which property changes text color in CSS?", options: ["background", "font-size", "color", "text-style"], answer: "color" },
        { question: "Which HTML tag creates a hyperlink?", options: ["<link>", "<a>", "<href>", "<url>"], answer: "<a>" },
        { question: "Which symbol is used for an ID selector in CSS?", options: [".", "#", "*", "&"], answer: "#" },
        { question: "Which tag is used to insert an image?", options: ["<image>", "<img>", "<picture>", "<src>"], answer: "<img>" },
        { question: "Which CSS property changes the background color?", options: ["color", "background-color", "font-size", "border"], answer: "background-color" },
        { question: "Which tag creates a paragraph?", options: ["<p>", "<para>", "<text>", "<h1>"], answer: "<p>" },
        { question: "Which CSS property controls text size?", options: ["font-style", "font-size", "text-align", "color"], answer: "font-size" },
        { question: "Which HTML tag creates an unordered list?", options: ["<ol>", "<li>", "<ul>", "<list>"], answer: "<ul>" }
    ],

    "Computer Basics": [
        { question: "What is the brain of a computer?", options: ["Monitor", "CPU", "Keyboard", "Mouse"], answer: "CPU" },
        { question: "Which device is used to type text?", options: ["Printer", "Monitor", "Keyboard", "Speaker"], answer: "Keyboard" },
        { question: "What does RAM stand for?", options: ["Read Access Memory", "Random Access Memory", "Run Access Module", "Remote Access Memory"], answer: "Random Access Memory" },
        { question: "Which of these is an output device?", options: ["Mouse", "Keyboard", "Scanner", "Monitor"], answer: "Monitor" },
        { question: "Which one is an operating system?", options: ["Windows", "Google", "HTML", "Java"], answer: "Windows" },
        { question: "What does USB stand for?", options: ["Universal Serial Bus", "United System Board", "Universal System Backup", "User Service Bus"], answer: "Universal Serial Bus" },
        { question: "Which device is used to print documents?", options: ["Scanner", "Printer", "Monitor", "Mouse"], answer: "Printer" },
        { question: "Which of these is a web browser?", options: ["Windows", "Google Chrome", "Linux", "Java"], answer: "Google Chrome" },
        { question: "What does WWW stand for?", options: ["World Wide Web", "World Web Window", "Wide World Website", "Web World Wide"], answer: "World Wide Web" },
        { question: "Which unit is commonly used to measure computer storage?", options: ["Meter", "Liter", "Byte", "Watt"], answer: "Byte" }
    ],

    "General Knowledge": [
        { question: "What is the capital of India?", options: ["Mumbai", "New Delhi", "Chennai", "Kolkata"], answer: "New Delhi" },
        { question: "Which planet is known as the Red Planet?", options: ["Earth", "Venus", "Mars", "Jupiter"], answer: "Mars" },
        { question: "How many days are there in a leap year?", options: ["365", "366", "364", "360"], answer: "366" },
        { question: "Which is the largest ocean?", options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"], answer: "Pacific Ocean" },
        { question: "Which animal is known as the King of the Jungle?", options: ["Tiger", "Elephant", "Lion", "Leopard"], answer: "Lion" },
        { question: "Which is the national animal of India?", options: ["Lion", "Tiger", "Elephant", "Peacock"], answer: "Tiger" },
        { question: "How many colours are there in a rainbow?", options: ["Five", "Six", "Seven", "Eight"], answer: "Seven" },
        { question: "Which is the largest continent?", options: ["Africa", "Asia", "Europe", "Australia"], answer: "Asia" },
        { question: "Which gas do plants absorb from the atmosphere?", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"], answer: "Carbon dioxide" },
        { question: "What is the currency of Japan?", options: ["Dollar", "Yen", "Euro", "Rupee"], answer: "Yen" }
    ]
};

let currentCategory = "";
let currentQuestion = 0;
let score = 0;
let username = "";
let userAnswers = [];
let activeQuestions = [];
let serverCorrectAnswers = [];
let serverScore = 0;

async function startQuiz(category) {
    username = document.getElementById("username").value.trim();

    if (username === "") {
        alert("Please enter your name first!");
        return;
    }

    currentCategory = category;
    currentQuestion = 0;
    score = 0;
    userAnswers = [];
    serverCorrectAnswers = [];
    serverScore = 0;

    if (category === "Java Programming") {
        try {
            const response = await fetch(`${API_URL}/api/questions`);

            if (!response.ok) {
                throw new Error("Could not load Java questions.");
            }

            const data = await response.json();
            activeQuestions = data.questions;
        } catch (error) {
            alert("Could not connect to the Java server. Please try again.");
            return;
        }
    } else {
        activeQuestions = quizData[category];
    }

    document.getElementById("home").style.display = "none";
    document.getElementById("quiz").style.display = "block";
    document.getElementById("result").style.display = "none";

    document.getElementById("categoryTitle").textContent = category;

    showQuestion();
}

function showQuestion() {
    const questionData = activeQuestions[currentQuestion];
    const container = document.getElementById("questionContainer");

    container.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = `Question ${currentQuestion + 1} of ${activeQuestions.length}`;
    container.appendChild(heading);

    const questionText = document.createElement("p");
    questionText.textContent = questionData.question;
    container.appendChild(questionText);

    const optionsDiv = document.createElement("div");
    optionsDiv.className = "options";

    questionData.options.forEach((option, index) => {
        const label = document.createElement("label");

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "answer";
        radio.value = index;

        const answerText = document.createElement("span");
        answerText.textContent = option;

        label.appendChild(radio);
        label.appendChild(answerText);
        optionsDiv.appendChild(label);
    });

    container.appendChild(optionsDiv);

    document.getElementById("nextButton").textContent =
        currentQuestion === activeQuestions.length - 1 ? "Submit Quiz" : "Next";
}

async function nextQuestion() {
    const selected = document.querySelector('input[name="answer"]:checked');

    if (!selected) {
        alert("Please select an answer!");
        return;
    }

    const questionData = activeQuestions[currentQuestion];
    const selectedIndex = Number(selected.value);
    const selectedOption = questionData.options[selectedIndex];

    userAnswers.push({
        index: selectedIndex,
        text: selectedOption
    });

    if (currentCategory !== "Java Programming") {
        if (selectedOption === questionData.answer) {
            score++;
        }
    }

    if (currentQuestion < activeQuestions.length - 1) {
        currentQuestion++;
        showQuestion();
    } else {
        if (currentCategory === "Java Programming") {
            await submitToJavaServer();
        } else {
            showResult();
        }
    }
}

async function submitToJavaServer() {
    const answerIndexes = userAnswers.map(answer => answer.index);

    try {
        const response = await fetch(`${API_URL}/api/submit`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                name: username,
                answers: answerIndexes.join(",")
            })
        });

        if (!response.ok) {
            throw new Error("Could not submit answers.");
        }

        const result = await response.json();

        serverScore = result.score;
        serverCorrectAnswers = result.correctAnswers || [];

        showResult();
    } catch (error) {
        alert("Could not submit your answers to the Java server. Please try again.");
    }
}

function showResult() {
    document.getElementById("quiz").style.display = "none";
    document.getElementById("result").style.display = "block";

    const finalScore = currentCategory === "Java Programming"
        ? serverScore
        : score;

    document.getElementById("score").textContent =
        `${username}, your score in ${currentCategory} is ${finalScore} out of ${activeQuestions.length}.`;

    const reviewContainer = document.getElementById("reviewContainer");
    reviewContainer.innerHTML = "";

    const reviewHeading = document.createElement("h3");
    reviewHeading.textContent = "Review Your Answers";
    reviewContainer.appendChild(reviewHeading);

    activeQuestions.forEach((question, index) => {
        const userAnswer = userAnswers[index].text;

        const correctAnswer = currentCategory === "Java Programming"
            ? serverCorrectAnswers[index]
            : question.answer;

        const isCorrect = userAnswer === correctAnswer;

        const item = document.createElement("div");
        item.className = "review-item";

        const questionHeading = document.createElement("h4");
        questionHeading.textContent =
            `Question ${index + 1}: ${question.question}`;

        const yourAnswer = document.createElement("p");
        yourAnswer.textContent = `Your answer: ${userAnswer}`;

        const correctAnswerText = document.createElement("p");
        correctAnswerText.textContent =
            `Correct answer: ${correctAnswer ?? "Not available"}`;

        const status = document.createElement("p");
        status.textContent = isCorrect ? "Correct!" : "Incorrect!";
        status.className = isCorrect ? "correct" : "incorrect";

        item.appendChild(questionHeading);
        item.appendChild(yourAnswer);
        item.appendChild(correctAnswerText);
        item.appendChild(status);

        reviewContainer.appendChild(item);
    });
}
