
// ========================================
// DOM ELEMENTS
// ========================================

const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messages = document.getElementById("messages");

const contactList = document.getElementById("contactList");
const searchInput = document.getElementById("searchInput");

const chatName = document.getElementById("chatName");
const chatAvatar = document.getElementById("chatAvatar");
const chatStatus = document.getElementById("chatStatus");

const logoutButton = document.getElementById("logoutButton");


// ========================================
// API CONFIGURATION
// ========================================

const API_URL = "http://localhost:3000/api/messages";
const USERS_API_URL = "http://localhost:3000/api/users";

const token = localStorage.getItem("token");
let currentUserId = null;
let currentReceiverId = null;

let currentGroupId = null;
let activeChatType = "private";

let socket = null;
// let shouldReconnect = true;





// ========================================
// AXIOS CONFIGURATION
// ========================================

const axiosConfig = {
    headers: {
        Authorization: `Bearer ${token}`
    }
};


// ========================================
// FORMAT TIME
// ========================================

function formatTime(date) {

    return new Date(date).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });

}


// ========================================
// SCROLL TO BOTTOM
// ========================================

function scrollToBottom() {

    messages.scrollTop = messages.scrollHeight;

}


// ========================================
// FETCH ALL USERS
// ========================================

async function fetchUsers() {

    try {

        const response = await axios.get(
            USERS_API_URL,
            axiosConfig
        );

        // Get logged-in user's ID from backend response
        currentUserId = Number(response.data.currentUserId);

        const users = response.data.data;

        displayUsers(users);

    } catch (error) {

        console.error(
            "Fetch users error:",
            error.response?.data || error.message
        );

        if (error.response?.status === 401) {
            handleUnauthorized();
            return;
        }

        contactList.textContent = "Unable to load users.";

    }

}


// ========================================
// DISPLAY USERS IN SIDEBAR
// ========================================

function displayUsers(users) {

    contactList.innerHTML = "";

    if (!users || users.length === 0) {

        contactList.textContent = "No other users found.";

        return;

    }

    users.forEach(user => {

        const contact = document.createElement("div");

        contact.classList.add("contact");

        // Actual database user ID
        contact.dataset.userId = user.id;

        contact.dataset.name = user.name;

        // User avatar
        const avatar = document.createElement("img");

        avatar.src = user.profileImage ||
            `https://i.pravatar.cc/150?u=${encodeURIComponent(user.id)}`;

        avatar.alt = user.name;

        // Contact information
        const contactInfo = document.createElement("div");

        contactInfo.classList.add("contact-info");

        const name = document.createElement("h4");

        name.textContent = user.name;

        const lastMessage = document.createElement("p");

        lastMessage.textContent = "Start a conversation";

        contactInfo.appendChild(name);
        contactInfo.appendChild(lastMessage);

        contact.appendChild(avatar);
        contact.appendChild(contactInfo);

        // Click event for selecting a user
        contact.addEventListener("click", function () {

            selectContact(user, contact);

        });

        contactList.appendChild(contact);

    });


    // Automatically select the first user
    const firstUser = users[0];

    const firstContact = contactList.querySelector(".contact");

    if (firstUser && firstContact) {

        selectContact(firstUser, firstContact);

    }

}


// ========================================
// SELECT CONTACT
// ========================================

function selectContact(user, contactElement) {

    document.querySelectorAll(".contact, .group-item").forEach(element => {
        element.classList.remove("active");
    });

    contactElement.classList.add("active");

    currentGroupId = null;
    activeChatType = "private";

    currentReceiverId = Number(user.id);

    chatName.textContent = user.name;

    chatAvatar.src = user.profileImage ||
        `https://i.pravatar.cc/150?u=${encodeURIComponent(user.id)}`;

    chatStatus.textContent = "Private Chat";

    messageInput.disabled = false;
    sendButton.disabled = false;

    messages.innerHTML = "";

    fetchMessages(currentReceiverId);
}


// ========================================
// FETCH MESSAGES FROM DATABASE
// ========================================

async function fetchMessages(receiverId) {

    try {

        const response = await axios.get(
            `${API_URL}/${receiverId}`,
            axiosConfig
        );

        // Ensure response belongs to currently selected contact
        if (Number(receiverId) !== currentReceiverId) {
            return;
        }

        displayMessages(response.data.data);

    } catch (error) {

        console.error(
            "Fetch messages error:",
            error.response?.data || error.message
        );

        if (error.response?.status === 401) {
            handleUnauthorized();
        }

    }

}

window.fetchMessages = fetchMessages;


// ========================================
// DISPLAY MESSAGES
// ========================================

// function displayMessages(messageList) {

//     messages.innerHTML = `
//         <div class="date-divider">
//             <span>Conversation</span>
//         </div>
//     `;

//     if (!messageList || messageList.length === 0) {

//         const emptyMessage = document.createElement("p");

//         emptyMessage.classList.add("empty-chat");

//         emptyMessage.textContent = "No messages yet. Say hello!";

//         messages.appendChild(emptyMessage);

//         return;

//     }

//     messageList.forEach(msg => {

//         const messageDiv = document.createElement("div");

//         const isSent = Number(msg.senderId) === currentUserId;

//         messageDiv.classList.add(
//             "message",
//             isSent ? "sent" : "received"
//         );

//         // Message content
//         const content = document.createElement("div");

//         content.classList.add("message-content");

//         content.textContent = msg.message;

//         // Timestamp
//         const timestamp = document.createElement("span");

//         timestamp.classList.add("timestamp");

//         timestamp.textContent = formatTime(msg.createdAt);

//         // Double tick for sent messages
//         if (isSent) {

//             const tick = document.createElement("i");

//             tick.className = "fa-solid fa-check-double";

//             timestamp.appendChild(document.createTextNode(" "));

//             timestamp.appendChild(tick);

//         }

//         messageDiv.appendChild(content);

//         messageDiv.appendChild(timestamp);

//         messages.appendChild(messageDiv);

//     });

//     scrollToBottom();

// }




function displayMessages(messageList) {

    messages.innerHTML = `
        <div class="date-divider">
            <span>Conversation</span>
        </div>
    `;

    if (!messageList || messageList.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.classList.add("empty-chat");

        emptyMessage.textContent = "No messages yet. Say hello!";

        messages.appendChild(emptyMessage);

        return;
    }

    messageList.forEach(msg => {

        const messageDiv = document.createElement("div");

        const isSent =
            Number(msg.senderId) === Number(currentUserId);

        messageDiv.classList.add(
            "message",
            isSent ? "sent" : "received"
        );

        // ========================================
        // MESSAGE CONTENT
        // ========================================

        const content = document.createElement("div");

        content.classList.add("message-content");

        // Check whether message contains media
        if (
            msg.messageType === "image" ||
            msg.messageType === "video" ||
            msg.messageType === "document"
        ) {

            content.appendChild(createMediaElement(msg));

        } else {

            // Normal text message
            content.textContent = msg.message || "";

        }

        // ========================================
        // TIMESTAMP
        // ========================================

        const timestamp = document.createElement("span");

        timestamp.classList.add("timestamp");

        timestamp.textContent = formatTime(msg.createdAt);

        // ========================================
        // DOUBLE TICK FOR SENT MESSAGES
        // ========================================

        if (isSent) {

            const tick = document.createElement("i");

            tick.className = "fa-solid fa-check-double";

            timestamp.appendChild(document.createTextNode(" "));

            timestamp.appendChild(tick);
        }

        // ========================================
        // APPEND ELEMENTS
        // ========================================

        messageDiv.appendChild(content);

        messageDiv.appendChild(timestamp);

        messages.appendChild(messageDiv);

    });

    scrollToBottom();
}



// ========================================
// SEND MESSAGE
// ========================================

// async function sendMessage() {

//     const message = messageInput.value.trim();

//     if (!message || !currentReceiverId) {
//         return;
//     }

//     try {

//         sendButton.disabled = true;

//         const receiverId = currentReceiverId;

//         const response = await axios.post(
//             API_URL,
//             {
//                 receiverId: receiverId,
//                 message: message
//             },
//             axiosConfig
//         );

//         // Clear input after successful database save
//         messageInput.value = "";

//         console.log(
//             "Message sent successfully:",
//             response.data
//         );

//         // Refresh only if the same conversation is still selected
//         if (receiverId === currentReceiverId) {

//             await fetchMessages(receiverId);

//         }

//     } catch (error) {

//         console.error(
//             "Send message error:",
//             error.response?.data || error.message
//         );

//         alert(
//             error.response?.data?.message ||
//             "Message sending failed"
//         );

//     } finally {

//         sendButton.disabled = false;

//         messageInput.focus();

//     }

// }





async function sendMessage() {

    if (activeChatType === "group") {

        // await sendGroupMessage();
        return;

    }

    const message = messageInput.value.trim();

    if (!message || !currentReceiverId) {
        return;
    }

    // Check Socket.IO connection
    if (!socket || !socket.connected) {
        alert("Not connected to chat server. Please try again.");
        return;
    }

    try {

        sendButton.disabled = true;

        const receiverId = currentReceiverId;

        // Send message through Socket.IO
        socket.emit(
            "send_message",
            {
                receiverId: receiverId,
                message: message
            },
            async (response) => {

                if (!response || !response.success) {
                    alert(response?.message || "Message sending failed");
                    sendButton.disabled = false;
                    return;
                }

                console.log(
                    "Message sent successfully:",
                    response.data
                );

                // Clear input after successful database save
                messageInput.value = "";

                // Refresh only if the same conversation is selected
                if (receiverId === currentReceiverId) {
                    await fetchMessages(receiverId);
                }

                sendButton.disabled = false;
                messageInput.focus();
            }
        );

    } catch (error) {

        console.error("Send message error:", error);

        alert("Message sending failed");

        sendButton.disabled = false;
    }
}






// ========================================
// SEND BUTTON CLICK
// ========================================

sendButton.addEventListener("click", sendMessage);


// ========================================
// SEND MESSAGE USING ENTER
// ========================================

messageInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendMessage();

    }

});


// ========================================
// SEARCH USERS
// ========================================

searchInput.addEventListener("input", function () {

    const searchText = this.value.toLowerCase().trim();

    document.querySelectorAll(".contact").forEach(contact => {

        const name = contact.dataset.name.toLowerCase();

        contact.style.display = name.includes(searchText)
            ? "flex"
            : "none";

    });

});




// ========================================
// DISCONNECT SOCKET
// ========================================

function disconnectSocket() {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
}



// ========================================
// LOGOUT
// ========================================

logoutButton.addEventListener("click", function () {

    // shouldReconnect = false;

    // if (socket) {
    //     socket.close();
    // }

    disconnectSocket();

    localStorage.removeItem("token");

    window.location.href = "/login";

});


// ========================================
// HANDLE UNAUTHORIZED REQUEST
// ========================================

function handleUnauthorized() {

    disconnectSocket();

    alert("Session expired. Please login again.");

    localStorage.removeItem("token");

    window.location.href = "/login.html";

}


// ========================================
// INITIALIZE CHAT APPLICATION THROUGH WEBSOCKETs
// ========================================

// function connectWebSocket() {

//     const protocol =
//         window.location.protocol === "https:" ? "wss:" : "ws:";

//     const wsUrl =
//         `${protocol}//${window.location.host}/ws?token=${encodeURIComponent(token)}`;

//     console.log("Connecting to WebSocket:", wsUrl);

//     socket = new WebSocket(wsUrl);

//     socket.onopen = () => {
//         console.log("WebSocket connected successfully");
//     };

//     socket.onmessage = (event) => {

//         const response = JSON.parse(event.data);

//         if (response.type === "new_message") {

//             const message = response.data;

//             // Refresh only the currently selected conversation
//             if (
//                 currentReceiverId &&
//                 (
//                     Number(message.senderId) === currentReceiverId ||
//                     Number(message.receiverId) === currentReceiverId
//                 )
//             ) {
//                 fetchMessages(currentReceiverId);
//             }
//         }
//     };

//     socket.onclose = () => {

//         console.log("WebSocket disconnected");

//         if (shouldReconnect) {
//             setTimeout(connectWebSocket, 2000);
//         }
//     };

//     socket.onerror = (error) => {
//         console.error("WebSocket error:", error);
//     };
// }



// ========================================
// SOCKET.IO CONNECTION
// ========================================

function connectSocket() {
    if (socket) {
        socket.disconnect();
    }

    socket = io("http://localhost:3000", {
        auth: {
            token: token
        }
    });

    // Connection successful
    socket.on("connect", () => {
        console.log("Connected to Socket.IO server");
        console.log("Socket ID:", socket.id);
    });

    // Receive new messages
    socket.on("new_message", (payload) => {
        console.log("New message received:", payload);

        // Supports either a direct message object or { data: message }
        const message = payload.data || payload;

        if (!currentReceiverId || !currentUserId) {
            return;
        }

        // Check whether this message belongs to the open conversation
        const isCurrentConversation =
            (
                Number(message.senderId) === currentUserId &&
                Number(message.receiverId) === currentReceiverId
            ) ||
            (
                Number(message.senderId) === currentReceiverId &&
                Number(message.receiverId) === currentUserId
            );

        if (isCurrentConversation) {
            fetchMessages(currentReceiverId);
        }
    });

    // Connection error
    socket.on("connect_error", (error) => {
        console.error("Socket connection error:", error.message);
    });

    // Disconnection
    socket.on("disconnect", (reason) => {
        console.log("Socket disconnected:", reason);
    });
}





// ========================================
// INITIALIZE CHAT APPLICATION
// ========================================

async function initializeChat() {

    if (!token) {

        alert("Please login first.");

        window.location.href = "/login";

        return;

    }

    // connectWebSocket();

    connectSocket();

    // Fetch all users after authentication
    await fetchUsers();

}


// Start application
initializeChat();


