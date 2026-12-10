
const { CronJob } = require("cron");
const { Op } = require("sequelize");

const ChatMessage = require("../models/chatMessage");
const ArchivedChatMessage = require("../models/ArchivedChatMessage");

const GroupMessage = require("../models/groups/GroupMessage");
const ArchivedGroupMessage = require("../models/groups/ArchivedGroupMessage");

const BATCH_SIZE = 500;
const ONE_DAY = 24 * 60 * 60 * 1000;


// ========================================
// ARCHIVE MESSAGES FROM ONE TABLE
// ========================================

async function archiveMessages(sourceModel, archiveModel, tableName) {

    let totalArchived = 0;

    // Messages older than 24 hours
    const cutoffDate = new Date(Date.now() - ONE_DAY);

    try {

        while (true) {

            // Each batch gets its own transaction
            const archivedCount = await sourceModel.sequelize.transaction(
                async (transaction) => {

                    // Find old messages
                    const oldMessages = await sourceModel.findAll({

                        where: {
                            createdAt: {
                                [Op.lt]: cutoffDate
                            }
                        },

                        order: [["createdAt", "ASC"], ["id", "ASC"]],

                        limit: BATCH_SIZE,

                        transaction,

                        lock: transaction.LOCK.UPDATE

                    });

                    if (oldMessages.length === 0) {
                        return 0;
                    }

                    // Convert Sequelize instances into plain objects
                    const messagesToArchive = oldMessages.map(message =>
                        message.get({ plain: true })
                    );

                    const messageIds = messagesToArchive.map(message =>
                        message.id
                    );


                    // Copy messages into archive table
                    // Original IDs and timestamps are preserved.
                    await archiveModel.bulkCreate(
                        messagesToArchive,
                        {
                            transaction,

                            updateOnDuplicate: Object.keys(
                                archiveModel.rawAttributes
                            ).filter(field => field !== "id")
                        }
                    );

                    // Delete only after archive insertion succeeds
                    await sourceModel.destroy({

                        where: {
                            id: {
                                [Op.in]: messageIds
                            }
                        },

                        transaction

                    });

                    return oldMessages.length;

                }
            );

            if (archivedCount === 0) {
                break;
            }

            totalArchived += archivedCount;

            console.log(
                `${tableName}: Archived ${archivedCount} messages.`
            );

        }

        console.log(
            `${tableName}: Total archived = ${totalArchived}`
        );

        return totalArchived;

    } catch (error) {

        console.error(
            `Error archiving ${tableName}:`,
            error
        );

        throw error;

    }
}


// ========================================
// ARCHIVE PRIVATE AND GROUP MESSAGES
// ========================================

async function runArchiveJob() {

    console.log("Message archival job started...");

    try {

        // Archive private chat messages
        await archiveMessages(
            ChatMessage,
            ArchivedChatMessage,
            "Private Chat"
        );

        // Archive group chat messages
        await archiveMessages(
            GroupMessage,
            ArchivedGroupMessage,
            "Group Chat"
        );

        console.log("Message archival job completed successfully.");

    } catch (error) {

        console.error("Message archival job failed:", error);

    }

}


// ========================================
// CRON SCHEDULE
// Every day at 12:05 AM IST
// ========================================

const archiveJob = new CronJob(
    "0 5 0 * * *",
    runArchiveJob,
    null,
    false,
    "Asia/Kolkata"
);

module.exports = {
    archiveJob,
    runArchiveJob
};
