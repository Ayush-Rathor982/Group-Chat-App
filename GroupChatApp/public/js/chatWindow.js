
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messages = document.getElementById("messages");

const searchInput = document.getElementById("searchInput");
const contacts = document.querySelectorAll(".contact");

const chatName = document.getElementById("chatName");
const chatAvatar = document.getElementById("chatAvatar");

// Contact messages (demo data)
const chatData = {
    sarah: {
        name: "Sarah Wilson",
        avatar: "https://i.pravatar.cc/150?img=47",
        messages: [
            { text: "Hey Ayush! 👋", type: "received", time: "09:20 PM" },
            { text: "Hey Sarah! How are you?", type: "sent", time: "09:22 PM" },
            { text: "I'm good! Just working on the project.", type: "received", time: "09:25 PM" },
            { text: "Great! Let me know if you need any help.", type: "sent", time: "09:28 PM" },
            { text: "Sure, thanks! 😊", type: "received", time: "09:30 PM" }
        ]
    },

    rahul: {
        name: "Rahul Sharma",
        avatar: "https://i.pravatar.cc/150?img=12",
        messages: [
            { text: "Hey Ayush!", type: "received", time: "08:20 PM" },
            { text: "What's happening with the project?", type: "received", time: "08:25 PM" },
            { text: "I'm working on the backend.", type: "sent", time: "08:28 PM" }
        ]
    },

    priya: {
        name: "Priya Singh",
        avatar: "https://i.pravatar.cc/150?img=44",
        messages: [
            { text: "Did you complete the task?", type: "received", time: "07:10 PM" },
            { text: "Yes, it's completed!", type: "sent", time: "07:12 PM" },
            { text: "Okay, sounds good!", type: "received", time: "07:15 PM" }
        ]
    },

    aman: {
        name: "Aman Verma",
        avatar: "https://i.pravatar.cc/150?img=11",
        messages: [
            { text: "Thanks for your help!", type: "received", time: "Yesterday" },
            { text: "You're welcome!", type: "sent", time: "Yesterday" }
        ]
    }
};

let currentChat = "sarah";

// Get current time
function getCurrentTime() {
    return new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}

// Scroll to latest message
function scrollToBottom() {
    messages.scrollTop = messages.scrollHeight;
}

// Display messages
function displayMessages() {

    messages.innerHTML = `
        <div class="date-divider">
            <span>Today</span>
        </div>
    `;

    const chat = chatData[currentChat];

    chat.messages.forEach(msg => {

        const messageDiv = document.createElement("div");
        messageDiv.classList.add("message", msg.type);

        const content = document.createElement("div");
        content.classList.add("message-content");
        content.textContent = msg.text;

        const timestamp = document.createElement("span");
        timestamp.classList.add("timestamp");

        timestamp.textContent = msg.time;

        if (msg.type === "sent") {
            const tick = document.createElement("i");
            tick.className = "fa-solid fa-check-double";
            timestamp.appendChild(document.createTextNode(" "));
            timestamp.appendChild(tick);
        }

        messageDiv.appendChild(content);
        messageDiv.appendChild(timestamp);

        messages.appendChild(messageDiv);
    });

    scrollToBottom();
}

// Send message
function sendMessage() {

    const text = messageInput.value.trim();

    if (text === "") {
        return;
    }

    const newMessage = {
        text: text,
        type: "sent",
        time: getCurrentTime()
    };

    chatData[currentChat].messages.push(newMessage);

    messageInput.value = "";

    displayMessages();
}

// Send button click
sendButton.addEventListener("click", sendMessage);

// Send message using Enter key
messageInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }

});

// Switch between contacts
contacts.forEach(contact => {

    contact.addEventListener("click", function() {

        contacts.forEach(c => c.classList.remove("active"));

        this.classList.add("active");

        currentChat = this.dataset.id;

        const chat = chatData[currentChat];

        chatName.textContent = chat.name;
        chatAvatar.src = chat.avatar;

        messageInput.value = "";

        displayMessages();
    });

});

// Search contacts
searchInput.addEventListener("input", function() {

    const searchValue = this.value.toLowerCase();

    contacts.forEach(contact => {

        const name = contact.dataset.name.toLowerCase();

        contact.style.display = name.includes(searchValue)
            ? "flex"
            : "none";

    });

});

// Initial chat
displayMessages();
