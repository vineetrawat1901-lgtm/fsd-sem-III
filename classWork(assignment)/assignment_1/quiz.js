

let name = localStorage.getItem("name");

let rollNo = localStorage.getItem("rollNo");

let branch = localStorage.getItem("branch");

let section = localStorage.getItem("section");



document.getElementById("studentName").innerText = name;

document.getElementById("studentRollNo").innerText = rollNo;

document.getElementById("studentBranch").innerText = branch;

document.getElementById("studentSection").innerText = section;


let questions = [

    {
        question: "What is the capital of India?",

        options: [
            "Mumbai",
            "New Delhi",
            "Kolkata",
            "Chennai"
        ],

        answer: "New Delhi"
    },


    {
        question: "Which planet is known as the Red Planet?",

        options: [
            "Earth",
            "Mars",
            "Jupiter",
            "Venus"
        ],

        answer: "Mars"
    },


    {
        question: "Which language is used to style web pages?",

        options: [
            "HTML",
            "CSS",
            "Java",
            "Python"
        ],

        answer: "CSS"
    },


    {
        question: "How many continents are there in the world?",

        options: [
            "5",
            "6",
            "7",
            "8"
        ],

        answer: "7"
    },


    {
        question: "Who is known as the Father of the Nation in India?",

        options: [
            "Jawaharlal Nehru",
            "Mahatma Gandhi",
            "Sardar Patel",
            "B. R. Ambedkar"
        ],

        answer: "Mahatma Gandhi"
    }

];


// Show total number of questions

document.getElementById("totalQuestions").innerText =
    questions.length;


let currentQuestion = 0;

let score = 0;

let timeLeft = 7;

let timer;


let questionNumber =
    document.getElementById("questionNumber");

let questionText =
    document.getElementById("questionText");

let optionsDiv =
    document.getElementById("options");

let timerElement =
    document.getElementById("timer");

let nextButton =
    document.getElementById("nextButton");


function showQuestion() {


    clearInterval(timer);



    let question = questions[currentQuestion];


    questionNumber.innerText =
        currentQuestion + 1;

    questionText.innerText =
        question.question;

    optionsDiv.innerHTML = "";


    question.options.forEach(function(option, index) {


        let label = document.createElement("label");

        label.classList.add("option");

        let radio = document.createElement("input");

        radio.type = "radio";

        radio.name = "answer";

        radio.value = option;


        label.innerHTML =
            `<b>${index + 1}.</b> `;


        label.appendChild(radio);


        label.appendChild(
            document.createTextNode(" " + option)
        );


        label.addEventListener(
            "mouseover",
            function() {

                label.classList.add("mouse-hover");

            }
        );


        label.addEventListener(
            "mouseout",
            function() {

                label.classList.remove("mouse-hover");

            }
        );

        radio.addEventListener(
            "change",
            function() {

                let allOptions =
                    document.querySelectorAll(".option");

                allOptions.forEach(function(item) {

                    item.classList.remove("selected");

                });

                label.classList.add("selected");


                console.log(
                    "Selected answer:",
                    option
                );

            }
        );



        optionsDiv.appendChild(label);

    });


    if (
        currentQuestion === questions.length - 1
    ) {

        nextButton.innerText = "Submit";

    }
    else {

        nextButton.innerText = "Next";

    }

    startTimer();

}

function startTimer() {


    timeLeft = 7;

    timerElement.innerText = timeLeft;


    timer = setInterval(function() {

        timeLeft--;

        timerElement.innerText = timeLeft;

        if (timeLeft === 0) {

            clearInterval(timer);

            nextQuestion();

        }

    }, 1000);

}



nextButton.addEventListener(
    "click",
    function() {

        nextQuestion();

    }
);


function nextQuestion() {

    clearInterval(timer);

    let selectedAnswer =
        document.querySelector(
            'input[name="answer"]:checked'
        );

    if (
        selectedAnswer !== null &&
        selectedAnswer.value ===
        questions[currentQuestion].answer
    ) {

        score++;

    }

    currentQuestion++;


    if (
        currentQuestion < questions.length
    ) {

        showQuestion();

    }
    else {

        showResult();

    }

}


document.addEventListener(
    "keydown",
    function(event) {



        if (
            event.key === "1" ||
            event.key === "2" ||
            event.key === "3" ||
            event.key === "4"
        ) {


            let index =
                Number(event.key) - 1;


            let radioButtons =
                document.querySelectorAll(
                    'input[name="answer"]'
                );


            if (radioButtons[index]) {

                radioButtons[index].checked = true;


                radioButtons[index].dispatchEvent(
                    new Event("change")
                );

            }

        }

        if (event.key === "Enter") {

            nextQuestion();

        }

    }
);


document.addEventListener(
    "keyup",
    function(event) {

        console.log(
            "Key released:",
            event.key
        );

    }
);

nextButton.addEventListener(
    "mousedown",
    function() {

        nextButton.style.transform =
            "scale(0.95)";

    }
);

nextButton.addEventListener(
    "mouseup",
    function() {

        nextButton.style.transform =
            "scale(1)";

    }
);

function showResult() {


    clearInterval(timer);


    document.querySelector(
        ".quiz-container"
    ).innerHTML = `

        <div class="result">

            <h1>Quiz Completed!</h1>

            <p>
                <b>Name:</b> ${name}
            </p>

            <p>
                <b>Roll No:</b> ${rollNo}
            </p>

            <p>
                <b>Branch:</b> ${branch}
            </p>

            <p>
                <b>Section:</b> ${section}
            </p>

            <h2>
                Your Score:
                ${score} / ${questions.length}
            </h2>

        </div>

    `;

}

showQuestion();