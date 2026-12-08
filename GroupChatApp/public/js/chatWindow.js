
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messages = document.getElementById("messages");

const contacts = document.querySelectorAll(".contact");

const chatName = document.getElementById("chatName");
const chatAvatar = document.getElementById("chatAvatar");

const API_URL = "http://localhost:3000/api/messages";

const token = localStorage.getItem("token");
const currentUserId = Number(localStorage.getItem("userId"));

let currentReceiverId = null;


// Get current time
function formatTime(date) {
    return new Date(date).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}


// Scroll to bottom
function scrollToBottom() {
    messages.scrollTop = messages.scrollHeight;
}


// Display messages
function displayMessages(messageList) {

    messages.innerHTML = `
        <div class="date-divider">
            <span>Conversation</span>
        </div>
    `;

    messageList.forEach(msg => {

        const messageDiv = document.createElement("div");

        const isSent = Number(msg.senderId) === currentUserId;

        messageDiv.classList.add(
            "message",
            isSent ? "sent" : "received"
        );

        const content = document.createElement("div");
        content.classList.add("message-content");

        // textContent prevents HTML injection
        content.textContent = msg.message;

        const timestamp = document.createElement("span");
        timestamp.classList.add("timestamp");

        timestamp.textContent = formatTime(msg.createdAt);

        if (isSent) {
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


// Fetch previous messages
async function fetchMessages(receiverId) {

    try {

        const response = await fetch(
            `${API_URL}/${receiverId}`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to fetch messages");
        }

        displayMessages(result.data);

    } catch (error) {

        console.error("Fetch messages error:", error);

    }
}


// Send message
async function sendMessage() {

    const message = messageInput.value.trim();

    if (!message || !currentReceiverId) {
        return;
    }

    try {

        sendButton.disabled = true;

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                receiverId: currentReceiverId,
                message: message
            })

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Message sending failed");
        }

        // Clear input after successful database save
        messageInput.value = "";

        // Display saved message
        await fetchMessages(currentReceiverId);

    } catch (error) {

        console.error("Send message error:", error);

        alert(error.message);

    } finally {

        sendButton.disabled = false;

    }
}


// Send button click
sendButton.addEventListener("click", sendMessage);


// Enter key
messageInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendMessage();

    }

});


// Switch contacts
contacts.forEach(contact => {

    contact.addEventListener("click", function() {

        contacts.forEach(c => c.classList.remove("active"));

        this.classList.add("active");

        currentReceiverId = Number(this.dataset.userId);

        chatName.textContent = this.dataset.name;

        const avatar = this.querySelector("img");

        chatAvatar.src = avatar.src;

        // Load conversation from database
        fetchMessages(currentReceiverId);

    });

});


// Initial validation and chat loading
if (!token || !currentUserId) {

    alert("Please login first.");

} else {

    const activeContact = document.querySelector(".contact.active");

    if (activeContact) {

        currentReceiverId = Number(activeContact.dataset.userId);

        fetchMessages(currentReceiverId);

    }

}
