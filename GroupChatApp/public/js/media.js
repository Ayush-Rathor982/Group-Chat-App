
// ========================================
// MEDIA UPLOAD
// ========================================

const mediaInput = document.getElementById("mediaInput");
const attachButton = document.getElementById("attachButton");

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "video/mp4",
    "application/pdf",
    "text/plain"
];

// Open file picker
attachButton.addEventListener("click", () => {
    mediaInput.click();
});


// ========================================
// HANDLE FILE SELECTION AND UPLOAD
// ========================================

mediaInput.addEventListener("change", async () => {

    const file = mediaInput.files[0];

    if (!file) {
        return;
    }

    // Check selected chat
    if (
        activeChatType === "private" && !currentReceiverId ||
        activeChatType === "group" && !currentGroupId
    ) {
        alert("Please select a contact or group first.");
        mediaInput.value = "";
        return;
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
        alert("File size must be less than 20 MB.");
        mediaInput.value = "";
        return;
    }

    // Check file type
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        alert("This file type is not supported.");
        mediaInput.value = "";
        return;
    }

    // Capture the selected conversation before uploading
    const chatType = activeChatType;
    const receiverId = currentReceiverId;
    const groupId = currentGroupId;

    // Use the message input as an optional caption
    const caption = messageInput.value.trim();

    const formData = new FormData();

    formData.append("file", file);
    formData.append("chatType", chatType);
    formData.append("caption", caption);

    if (chatType === "private") {
        formData.append("receiverId", receiverId);
    } else {
        formData.append("groupId", groupId);
    }

    try {

        attachButton.disabled = true;

        const token = localStorage.getItem("token");

        if (!token) {
            throw new Error("Authentication token not found. Please log in again.");
        }

        const response = await axios.post(
            "/api/media/upload",
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        console.log("Media uploaded successfully:", response.data);

        if (response.data.success) {

            // Clear caption only if the user has not changed it
            if (messageInput.value.trim() === caption) {
                messageInput.value = "";
            }

            // Refresh the conversation if it is still selected.
            // Socket.IO may also trigger a refresh through its listeners.
            if (
                chatType === "private" &&
                activeChatType === "private" &&
                Number(currentReceiverId) === Number(receiverId)
            ) {
                await window.fetchMessages(receiverId);

            } else if (
                chatType === "group" &&
                activeChatType === "group" &&
                Number(currentGroupId) === Number(groupId)
            ) {
                await window.fetchGroupMessages(groupId);
            }
        }

    } catch (error) {

        console.error(
            "Media upload error:",
            error.response?.data || error.message
        );

        if (error.response?.status === 401) {
            alert("Session expired. Please log in again.");
            localStorage.removeItem("token");
            window.location.href = "/login";
        } else {
            alert(
                error.response?.data?.message ||
                error.message ||
                "Media upload failed"
            );
        }

    } finally {

        attachButton.disabled = false;
        mediaInput.value = "";

    }
});


// ========================================
// DISPLAY MEDIA IN CHAT
// ========================================

function createMediaElement(msg) {

    const container = document.createElement("div");
    container.classList.add("message-media");

    if (!msg.mediaUrl) {
        const errorText = document.createElement("p");
        errorText.textContent = "Media is unavailable or its link has expired.";
        container.appendChild(errorText);
        return container;
    }

    // IMAGE
    if (msg.messageType === "image") {

        const img = document.createElement("img");

        img.src = msg.mediaUrl;
        img.alt = msg.originalName || "Shared image";
        img.loading = "lazy";

        img.classList.add("chat-image");

        container.appendChild(img);
    }

    // VIDEO
    else if (msg.messageType === "video") {

        const video = document.createElement("video");

        video.src = msg.mediaUrl;
        video.controls = true;
        video.preload = "metadata";

        video.classList.add("chat-video");

        container.appendChild(video);
    }

    // DOCUMENT
    else if (msg.messageType === "document") {

        const link = document.createElement("a");

        link.href = msg.mediaUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        link.textContent = `📎 ${msg.originalName || "Download file"}`;

        link.classList.add("chat-document");

        container.appendChild(link);
    }

    // CAPTION
    if (msg.message) {

        const caption = document.createElement("p");

        caption.textContent = msg.message;
        caption.classList.add("media-caption");

        container.appendChild(caption);
    }

    return container;
}
