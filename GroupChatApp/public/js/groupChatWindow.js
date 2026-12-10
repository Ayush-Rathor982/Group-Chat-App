// let currentGroupId = null;

// function selectGroup(group) {
//     currentGroupId = Number(group.id);

//     messages.innerHTML = "";

//     socket.emit(
//         "join_group",
//         { groupId: currentGroupId },
//         (response) => {
//             if (!response.success) {
//                 alert(response.message);
//                 return;
//             }

//             fetchGroupMessages(currentGroupId);
//         }
//     );
// }




// function sendGroupMessage() {
//     const message = messageInput.value.trim();

//     if (!message || !currentGroupId || !socket?.connected) {
//         return;
//     }

//     sendButton.disabled = true;

//     socket.emit(
//         "send_group_message",
//         {
//             groupId: currentGroupId,
//             message
//         },
//         (response) => {
//             sendButton.disabled = false;

//             if (!response?.success) {
//                 alert(response?.message || "Message sending failed");
//                 return;
//             }

//             messageInput.value = "";
//             messageInput.focus();
//         }
//     );
// }



// socket.on("new_group_message", (message) => {
//     if (Number(message.groupId) === currentGroupId) {
//         fetchGroupMessages(currentGroupId);
//     }
// });








(() => {

    // ========================================
    // API CONFIGURATION
    // ========================================

    const API_URL = "http://localhost:3000/api";

    const token = localStorage.getItem("token");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };


    // ========================================
    // DOM ELEMENTS
    // ========================================

    const createGroupButton =
        document.getElementById("createGroupButton");

    const modal =
        document.getElementById("createGroupModal");

    const closeModalButton =
        document.getElementById("closeGroupModal");

    const cancelButton =
        document.getElementById("cancelGroupButton");

    const groupForm =
        document.getElementById("createGroupForm");

    const groupNameInput =
        document.getElementById("groupName");

    const groupUserList =
        document.getElementById("groupUserList");

    const groupList =
        document.getElementById("groupList");

    const submitButton =
        document.getElementById("submitGroupButton");


    // ========================================
    // OPEN CREATE GROUP MODAL
    // ========================================

    createGroupButton.addEventListener("click", async () => {

        modal.style.display = "flex";

        groupNameInput.value = "";

        await fetchUsersForGroup();

    });


    // ========================================
    // CLOSE MODAL
    // ========================================

    function closeModal() {

        modal.style.display = "none";

    }

    closeModalButton.addEventListener("click", closeModal);

    cancelButton.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {

        if (event.target === modal) {

            closeModal();

        }

    });


    // ========================================
    // FETCH USERS FOR GROUP CREATION
    // ========================================

    async function fetchUsersForGroup() {

        groupUserList.textContent = "Loading users...";

        try {

            const response = await axios.get(
                `${API_URL}/users`,
                config
            );

            const users = response.data.data;

            groupUserList.innerHTML = "";

            if (!users || users.length === 0) {

                groupUserList.textContent = "No users available.";

                return;

            }

            users.forEach(user => {

                const option = document.createElement("div");

                option.className = "group-user-option";

                const checkbox = document.createElement("input");

                checkbox.type = "checkbox";

                checkbox.value = user.id;

                checkbox.id = `group-user-${user.id}`;

                const label = document.createElement("label");

                label.htmlFor = checkbox.id;

                label.textContent = user.name;

                option.appendChild(checkbox);

                option.appendChild(label);

                groupUserList.appendChild(option);

            });

        } catch (error) {

            console.error(
                "Fetch users error:",
                error.response?.data || error.message
            );

            groupUserList.textContent = "Unable to load users.";

            if (error.response?.status === 401) {

                handleUnauthorized();

            }

        }

    }


    // ========================================
    // CREATE GROUP
    // ========================================

    groupForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const name = groupNameInput.value.trim();

        // Get selected members
        const selectedCheckboxes =
            groupUserList.querySelectorAll(
                'input[type="checkbox"]:checked'
            );

        const memberIds = Array.from(selectedCheckboxes)
            .map(checkbox => Number(checkbox.value));

        // Validation
        if (!name) {

            alert("Please enter a group name.");

            return;

        }

        if (memberIds.length === 0) {

            alert("Please select at least one group member.");

            return;

        }

        try {

            submitButton.disabled = true;

            submitButton.textContent = "Creating...";

            const response = await axios.post(
                `${API_URL}/groups`,
                {
                    name: name,
                    memberIds: memberIds
                },
                config
            );

            if (!response.data.success) {

                alert(
                    response.data.message ||
                    "Group creation failed."
                );

                return;

            }

            alert("Group created successfully!");

            closeModal();

            groupForm.reset();

            // Refresh group sidebar
            await fetchMyGroups();

        } catch (error) {

            console.error(
                "Create group error:",
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                "Unable to create group."
            );

            if (error.response?.status === 401) {

                handleUnauthorized();

            }

        } finally {

            submitButton.disabled = false;

            submitButton.innerHTML =
                '<i class="fa-solid fa-plus"></i> Create Group';

        }

    });


    // ========================================
    // FETCH MY GROUPS
    // ========================================

    async function fetchMyGroups() {

        groupList.textContent = "Loading groups...";

        try {

            const response = await axios.get(
                `${API_URL}/groups`,
                config
            );

            const groups = response.data.data;

            displayGroups(groups);

        } catch (error) {

            console.error(
                "Fetch groups error:",
                error.response?.data || error.message
            );

            groupList.textContent = "Unable to load groups.";

            if (error.response?.status === 401) {

                handleUnauthorized();

            }

        }

    }


    // ========================================
    // DISPLAY GROUPS
    // ========================================

    function displayGroups(groups) {

        groupList.innerHTML = "";

        if (!groups || groups.length === 0) {

            groupList.textContent = "No groups yet.";

            return;

        }

        groups.forEach(item => {

            // GroupMember belongsTo ChatGroup
            const group = item.ChatGroup;

            if (!group) return;

            const groupElement = document.createElement("div");

            groupElement.className = "group-item";

            // Group icon
            const icon = document.createElement("div");

            icon.className = "group-icon";

            icon.innerHTML =
                '<i class="fa-solid fa-users"></i>';

            // Group name
            const name = document.createElement("p");

            name.textContent = group.name;

            groupElement.appendChild(icon);

            groupElement.appendChild(name);


            // ========================================
            // SELECT GROUP ON CLICK
            // ========================================

            groupElement.addEventListener("click", () => {

                // if (typeof window.selectGroup === "function") {

                //     window.selectGroup(group, groupElement);

                // } else {

                //     console.error(
                //         "selectGroup() not found. Check chatWindow.js"
                //     );

                // }

                selectGroup(group, groupElement);

            });


            groupList.appendChild(groupElement);

        });

    }



    // ========================================
    // SELECT GROUP
    // ========================================

    async function selectGroup(group, groupElement) {

        // Remove previous active selection
        document.querySelectorAll(".contact, .group-item").forEach(element => {
            element.classList.remove("active");
        });

        // Highlight selected group
        groupElement.classList.add("active");

        // Reset private chat selection
        currentReceiverId = null;

        // Set selected group
        currentGroupId = Number(group.id);
        activeChatType = "group";

        // Update chat header
        chatName.textContent = group.name;

        chatAvatar.src = "https://i.pravatar.cc/150?img=12";

        chatStatus.textContent = "Group Chat";

        // Enable message input
        messageInput.disabled = false;
        sendButton.disabled = false;

        // Clear previous conversation
        messages.innerHTML = "";

        // Join Socket.IO group room
        if (socket && socket.connected) {

            socket.emit("join_group", {
                groupId: currentGroupId
            }, (response) => {

                if (!response || !response.success) {
                    console.error(
                        "Unable to join group:",
                        response?.message
                    );
                } else {
                    console.log("Joined group:", group.name);
                }

            });

        }

        // Fetch group conversation
        await fetchGroupMessages(currentGroupId);
    }


    // ========================================
    // FETCH GROUP MESSAGES
    // ========================================

    async function fetchGroupMessages(groupId) {

        try {

            const response = await axios.get(
                `http://localhost:3000/api/groups/${groupId}/messages`,
                axiosConfig
            );

            // Make sure the selected group hasn't changed
            if (Number(groupId) !== currentGroupId) {
                return;
            }

            console.log(
                "Fetched group messages:",
                response.data.data
            );

            displayGroupMessages(response.data.data);

        } catch (error) {

            console.error(
                "Fetch group messages error:",
                error.response?.data || error.message
            );

        }
    }

    window.fetchGroupMessages = fetchGroupMessages;



    // ========================================
    // DISPLAY GROUP MESSAGES
    // ========================================

    // function displayGroupMessages(messageList) {

    //     messages.innerHTML = `
    //         <div class="date-divider">
    //             <span>Group Conversation</span>
    //         </div>
    //     `;

    //     if (!messageList || messageList.length === 0) {

    //         const emptyMessage = document.createElement("p");

    //         emptyMessage.classList.add("empty-chat");

    //         emptyMessage.textContent = "No messages in this group yet.";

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

    //         // Show sender name for received messages
    //         if (!isSent) {

    //             const senderName = document.createElement("small");

    //             senderName.textContent =
    //                 msg.User?.name || msg.senderName || "User";

    //             messageDiv.appendChild(senderName);
    //         }

    //         const content = document.createElement("div");

    //         content.classList.add("message-content");

    //         content.textContent = msg.message;

    //         const timestamp = document.createElement("span");

    //         timestamp.classList.add("timestamp");

    //         timestamp.textContent = formatTime(msg.createdAt);

    //         messageDiv.appendChild(content);
    //         messageDiv.appendChild(timestamp);

    //         messages.appendChild(messageDiv);

    //     });

    //     scrollToBottom();
    // }

    function displayGroupMessages(messageList) {

        messages.innerHTML = `
            <div class="date-divider">
                <span>Group Conversation</span>
            </div>
        `;

        if (!messageList || messageList.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.classList.add("empty-chat");

            emptyMessage.textContent = "No messages in this group yet.";

            messages.appendChild(emptyMessage);

            return;
        }

        messageList.forEach(msg => {

            const messageDiv = document.createElement("div");

            const isSent = Number(msg.senderId) === Number(currentUserId);

            messageDiv.classList.add(
                "message",
                isSent ? "sent" : "received"
            );

            // Show sender name for received messages
            if (!isSent) {

                const senderName = document.createElement("small");

                senderName.textContent =
                    msg.User?.name || msg.senderName || "User";

                messageDiv.appendChild(senderName);
            }

            const content = document.createElement("div");

            content.classList.add("message-content");

            // Handle media messages
            if (
                msg.messageType === "image" ||
                msg.messageType === "video" ||
                msg.messageType === "document"
            ) {

                content.appendChild(createMediaElement(msg));

            } else {

                // Handle normal text messages
                content.textContent = msg.message || "";

            }

            const timestamp = document.createElement("span");

            timestamp.classList.add("timestamp");

            timestamp.textContent = formatTime(msg.createdAt);

            // Show double ticks for sent messages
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




    // ========================================
    // SEND BUTTON CLICK
    // ========================================

    sendButton.addEventListener("click", sendGroupMessage);


    // ========================================
    // SEND MESSAGE USING ENTER
    // ========================================

    messageInput.addEventListener("keydown", function (event) {

        if (event.key === "Enter" && !event.shiftKey) {

            event.preventDefault();

            sendGroupMessage();

        }

    });


    // ========================================
    // SEND GROUP MESSAGE
    // ========================================

    async function sendGroupMessage() {

        if (activeChatType === "private") {

            // await sendGroupMessage();
            return;

        }

        const message = messageInput.value.trim();

        if (!message || !currentGroupId) {
            return;
        }

        // Check Socket.IO connection
        if (!socket || !socket.connected) {
            alert("Not connected to chat server. Please try again.");
            return;
        }

        try {

            sendButton.disabled = true;

            const groupId = currentGroupId;

            // Send group message through Socket.IO
            socket.emit(
                "send_group_message",
                {
                    groupId: groupId,
                    message: message
                },
                async (response) => {

                    if (!response || !response.success) {

                        alert(
                            response?.message ||
                            "Group message sending failed"
                        );

                        sendButton.disabled = false;

                        return;
                    }

                    console.log(
                        "Group message sent successfully:",
                        response.data
                    );

                    // Clear input after successful database save
                    messageInput.value = "";

                    // Refresh only if the same group is selected
                    if (groupId === currentGroupId) {

                        await fetchGroupMessages(groupId);

                    }

                    sendButton.disabled = false;

                    messageInput.focus();

                }
            );

        } catch (error) {

            console.error("Send group message error:", error);

            alert("Group message sending failed");

            sendButton.disabled = false;

        }

    }


    socket.on("new_group_message", (message) => {
        if (Number(message.groupId) === currentGroupId) {
            fetchGroupMessages(currentGroupId);
        }
    });





    // ========================================
    // HANDLE UNAUTHORIZED REQUEST
    // ========================================

    function handleUnauthorized() {

        localStorage.removeItem("token");

        window.location.href = "/login";

    }


    // ========================================
    // INITIALIZE GROUP CHAT
    // ========================================

    async function initializeGroups() {

        if (!token) {

            window.location.href = "/login";

            return;

        }

        await fetchMyGroups();

    }


    // Start group functionality
    initializeGroups();


})();

