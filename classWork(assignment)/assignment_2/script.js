class EventEmitter {
    constructor() {
        this.events = {};
    }

    on(eventName, callback) {
        if (!this.events[eventName]) {
            this.events[eventName] = [];
        }

        this.events[eventName].push(callback);
    }

    emit(eventName) {
        if (this.events[eventName]) {
            this.events[eventName].forEach(callback => {
                callback();
            });
        }
    }
}

const studentEmitter = new EventEmitter();

const loginBtn = document.getElementById("loginBtn");
const assignBtn = document.getElementById("assignBtn");
const logoutBtn = document.getElementById("logoutBtn");
const exitBtn = document.getElementById("exitBtn");

const status = document.getElementById("status");
const activityLog = document.getElementById("activityLog");

function displayMessage(message) {
    const emptyMessage = activityLog.querySelector(".empty");

    if (emptyMessage) {
        emptyMessage.remove();
    }

    const messageElement = document.createElement("p");

    messageElement.classList.add("activity");
    messageElement.textContent = message;

    activityLog.prepend(messageElement);
}

studentEmitter.on("login", function() {
    status.textContent = "Logged In";
    status.style.color = "green";
    displayMessage("Student Logged successfully");
});

studentEmitter.on("assign", function() {
    displayMessage("Assignment submitted");
});

studentEmitter.on("logout", function() {
    status.textContent = "Logged Out";
    status.style.color = "red";
    displayMessage("Student logged out");
});

studentEmitter.on("exit", function() {
    displayMessage("Exiting application");
});

loginBtn.addEventListener("click", function() {
    studentEmitter.emit("login");
});

assignBtn.addEventListener("click", function() {
    studentEmitter.emit("assign");
});

logoutBtn.addEventListener("click", function() {
    studentEmitter.emit("logout");
});

exitBtn.addEventListener("click", function() {
    studentEmitter.emit("exit");
});