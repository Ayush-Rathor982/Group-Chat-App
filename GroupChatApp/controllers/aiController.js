
const geminiService = require("../services/geminiService");


// ========================================
// PREDICTIVE TYPING CONTROLLER
// ========================================

exports.predictiveTyping = async (req, res) => {

    try {

        const { text, context = [], tone = "casual" } = req.body;

        if (typeof text !== "string" || text.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least 3 characters."
            });
        }

        if (!Array.isArray(context)) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation context."
            });
        }

        const suggestions =
            await geminiService.getPredictiveSuggestions(
                text.trim(),
                context.slice(-5),
                tone
            );

        return res.status(200).json({
            success: true,
            suggestions
        });

    } catch (error) {

        console.error("Predictive typing error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate typing suggestions."
        });

    }

};


// ========================================
// SMART REPLIES CONTROLLER
// ========================================

exports.smartReplies = async (req, res) => {

    try {

        const {
            message,
            context = [],
            tone = "casual"
        } = req.body;

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Incoming message is required."
            });
        }

        if (!Array.isArray(context)) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation context."
            });
        }

        const suggestions =
            await geminiService.getSmartReplies(
                message.trim(),
                context.slice(-5),
                tone
            );

        return res.status(200).json({
            success: true,
            suggestions
        });

    } catch (error) {

        console.error("Smart replies error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate smart replies."
        });

    }

};
