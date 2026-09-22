const socket = io('http://localhost:8080')

const form = document.getElementById('form');
const input = document.getElementById('input');
const messages = document.getElementById('messages');
const clientLogs = document.getElementById('clientLogs');
const button = document.getElementById('register');

currentRoomId = null;

button.addEventListener("click", (e) => {
    e.preventDefault();

    const userId = Math.random().toString(36).substring(2, 11);
    socket.emit('register', { userId });
});

const logPrinter = (log) => {
    const item = document.createElement('li');

    item.textContent = log;
    clientLogs.appendChild(item);
    clientLogs.scrollTop = clientLogs.scrollHeight;
}

form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (input.value) {
        socket.emit("chat-test", {
            roomId : currentRoomId,
            msg : input.value
        });
        input.value = '';
    }
});

socket.on("chat-test", (msg) => {
    const item = document.createElement('li');
    item.textContent = msg;

    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
});

socket.on('match-found', (data) => {
    currentRoomId = data.roomId;
    logPrinter(`currentRoomId is ${currentRoomId}`);
});

socket.on('status', (msg) => {
   logPrinter(`server status: ${msg}`); 
});
