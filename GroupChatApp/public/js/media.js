// ========================================
// MEDIA UPLOAD
// ========================================

const mediaInput = document.getElementById("mediaInput");

const attachButton = document.getElementById("attachButton");


attachButton.addEventListener("click", () => {

    mediaInput.click();

});


mediaInput.addEventListener("change", async () => {

    const file = mediaInput.files[0];

    if (!file) {
        return;
    }

    // Determine selected chat
    if (!currentReceiverId && !currentGroupId) {

        alert("Please select a contact or group first.");

        mediaInput.value = "";

        return;
    }

    // Check file size
    if (file.size > 20 * 1024 * 1024) {

        alert("File size must be less than 20 MB.");

        mediaInput.value = "";

        return;
    }

    const formData = new FormData();

    formData.append("file", file);

    formData.append(
        "chatType",
        activeChatType
    );

    if (activeChatType === "private") {

        formData.append(
            "receiverId",
            currentReceiverId
        );

    } else {

        formData.append(
            "groupId",
            currentGroupId
        );

    }

    try {

        attachButton.disabled = true;

        const response = await axios.post(
            "http://localhost:3000/api/media/upload",
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        console.log(
            "Media uploaded successfully:",
            response.data
        );

        // The backend has already broadcast the message
        // through Socket.IO.

    } catch (error) {

        console.error(
            "Media upload error:",
            error.response?.data || error.message
        );

        alert(
            error.response?.data?.message ||
            "Media upload failed"
        );

    } finally {

        attachButton.disabled = false;

        mediaInput.value = "";

    }

});