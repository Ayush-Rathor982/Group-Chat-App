let currentGroupId = null;

function selectGroup(group) {
    currentGroupId = Number(group.id);

    messages.innerHTML = "";

    socket.emit(
        "join_group",
        { groupId: currentGroupId },
        (response) => {
            if (!response.success) {
                alert(response.message);
                return;
            }

            fetchGroupMessages(currentGroupId);
        }
    );
}




function sendGroupMessage() {
    const message = messageInput.value.trim();

    if (!message || !currentGroupId || !socket?.connected) {
        return;
    }

    sendButton.disabled = true;

    socket.emit(
        "send_group_message",
        {
            groupId: currentGroupId,
            message
        },
        (response) => {
            sendButton.disabled = false;

            if (!response?.success) {
                alert(response?.message || "Message sending failed");
                return;
            }

            messageInput.value = "";
            messageInput.focus();
        }
    );
}



socket.on("new_group_message", (message) => {
    if (Number(message.groupId) === currentGroupId) {
        fetchGroupMessages(currentGroupId);
    }
});