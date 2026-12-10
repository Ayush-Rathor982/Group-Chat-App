
const aiSuggestions = document.getElementById("aiSuggestions");
const smartReplies = document.getElementById("smartReplies");

let typingTimer = null;
let aiRequestController = null;


// ========================================
// PREDICTIVE TYPING
// ========================================

messageInput.addEventListener("input", () => {

    clearTimeout(typingTimer);

    const text = messageInput.value.trim();

    aiSuggestions.innerHTML = "";

    if (text.length < 3) {
        return;
    }

    // Cancel an older request if it is still running
    if (aiRequestController) {
        aiRequestController.abort();
    }

    typingTimer = setTimeout(() => {
        getTypingSuggestions(text);
    }, 600);

});


async function getTypingSuggestions(text) {

    aiRequestController = new AbortController();

    try {

        const token = localStorage.getItem("token");

        const response = await axios.post(
            "/api/ai/predictive",
            {
                text,
                context: [],
                tone: "casual"
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                signal: aiRequestController.signal
            }
        );

        // Ignore results if the user has already changed the text
        if (messageInput.value.trim() !== text) {
            return;
        }

        displayTypingSuggestions(
            response.data.suggestions
        );

    } catch (error) {

        if (error.code !== "ERR_CANCELED") {
            console.error(
                "Predictive typing error:",
                error.response?.data || error.message
            );
        }

    }

}


// ========================================
// DISPLAY PREDICTIVE SUGGESTIONS
// ========================================

function displayTypingSuggestions(suggestions) {

    aiSuggestions.innerHTML = "";

    suggestions.forEach(suggestion => {

        const button = document.createElement("button");

        button.type = "button";
        button.classList.add("ai-suggestion-btn");
        button.textContent = suggestion;

        button.addEventListener("click", () => {

            const currentText = messageInput.value;

            messageInput.value =
                currentText.trimEnd() +
                (currentText.endsWith(" ") ? "" : " ") +
                suggestion;

            messageInput.focus();

            aiSuggestions.innerHTML = "";

        });

        aiSuggestions.appendChild(button);

    });

}


// ========================================
// DISPLAY SMART REPLIES
// ========================================

function displaySmartReplies(suggestions) {

    smartReplies.innerHTML = "";

    suggestions.forEach(reply => {

        const button = document.createElement("button");

        button.type = "button";
        button.classList.add("smart-reply-btn");
        button.textContent = reply;

        button.addEventListener("click", () => {

            messageInput.value = reply;

            messageInput.focus();

            smartReplies.innerHTML = "";

        });

        smartReplies.appendChild(button);

    });

}


// ========================================
// GENERATE SMART REPLIES
// ========================================

async function generateSmartReplies(message) {

    try {

        const token = localStorage.getItem("token");

        const response = await axios.post(
            "/api/ai/smart-replies",
            {
                message: message.message,
                context: [],
                tone: "casual"
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        displaySmartReplies(
            response.data.suggestions
        );

    } catch (error) {

        console.error(
            "Smart replies error:",
            error.response?.data || error.message
        );

    }

}


// Make function accessible from chatWindow.js
window.generateSmartReplies = generateSmartReplies;
