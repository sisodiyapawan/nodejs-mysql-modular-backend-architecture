
class NotificationHelper {
    constructor({ commonConstants, tableConstants, commonHelpers, FirebaseLib, DateTimeUtil, BaseModel }) {
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.commonHelpers = commonHelpers;
        this.FirebaseLib = FirebaseLib;
        this.DateTimeUtilObj = DateTimeUtil;
        this.baseModel = BaseModel;
    }

    async validateNotificationData(notificationData, notificationType) {
        const notificationConfiguration = {
            [this.commonConstants.NOTIFICATION_TYPE.REQUEST_ACCEPTED]: {
                requireKeys: ["senderId", "receiverId", "additionalData.referenceId"],
                clickAction: "requrestAccepted"
            }
        };

        const requiredKeys = notificationConfiguration[notificationType].requireKeys || [];
        for (const key of requiredKeys) {
            const keys = key.split(".");
            let value = notificationData;
            for (const subKey of keys) {
                value = value?.[subKey];
                if (!value) {
                    return {
                        status: false,
                        message: `Missing required key: ${key} for notificationType: ${notificationType}`
                    };
                }
            }
        }

        if (notificationConfiguration[notificationType].clickAction) {
            // set click action for incoming notification type
            notificationData.additionalData = notificationData.additionalData || {};
            notificationData.additionalData.clickAction = notificationConfiguration[notificationType].clickAction;
        }

        return { status: true };
    }

    async setNotification(notificationData, notificationType, sendPushNotification = true) {
        try {
            const validationResult = await this.validateNotificationData(notificationData, notificationType);
            if (!validationResult.status) {
                throw new Error(validationResult.message);
            }

            //fetch notification message 
            const { title, description } = await this.prepNotificationMsg(notificationData, notificationType);

            let referenceId = null;
            if (notificationData.additionalData?.referenceId) {
                referenceId = notificationData.additionalData.referenceId;
                // referenceId replace with encrypted referenceId
                notificationData.additionalData.referenceId = await this.commonHelpers.encrypt(referenceId);
            }

            // insert into users_notification insertData
            const insertData = {
                "actionToUser": notificationData.receiverId,
                "actionByUser": notificationData.senderId,
                "referenceId": referenceId,
                "notificationType": notificationType,
                "title": title,
                "description": description,
                "readStatus": this.commonConstants.NOTIFICATION_STATUS.UNREAD,
                "createdAt": await this.DateTimeUtilObj.getCurrentTimeObjForDB()
            };

            const insertNotification = await this.baseModel.createObj(insertData, this.tableConstants.NOTIFICATIONS);
            const notificationId = insertNotification[0];

            if (sendPushNotification) {
                const encryptedNotificationId = await this.commonHelpers.encrypt(notificationId);

                const notificationPayload = {
                    "title": title,
                    "body": description,
                    "additionalData": {
                        "notificationType": notificationType,
                        "notificationId": encryptedNotificationId,
                    }
                };

                if (notificationData.additionalData) {
                    notificationPayload.additionalData = { ...notificationPayload.additionalData, ...notificationData.additionalData };
                }

                // fetch receiver detail
                const condition = { "userId": notificationData.receiverId },
                    selectFileds = ["deviceToken", "notificationEnable"],
                    receiverInfo = await this.baseModel.fetchObjWithSelectedFields(condition, selectFileds, this.tableConstants.USERS),
                    deviceToken = receiverInfo[0].deviceToken,
                    notificationEnable = receiverInfo[0].notificationEnable;

                if (notificationEnable === this.commonConstants.NOTIFICATION_STATUS.ENABLE && deviceToken) {
                    let responseData = await this.FirebaseLib.sendNotification(deviceToken, notificationPayload);
                    console.log("sendNotification responseData =>", responseData);
                }
            }
            return notificationId;

        } catch (error) {
            console.error("Error in setNotification:", error);
            return error;
        }
    }

    async prepNotificationMsg(notificationData, notificationType) {

        // prepare notification content object
        const notificationContentObj = {
            [this.commonConstants.NOTIFICATION_TYPE.REQUEST_ACCEPTED]: {
                title: "Request Accepted",
                description: "{firstName} {lastName} has accepted your request",
                requireSenderData: ["firstName", "lastName"]
            }
        }

        // get content of incoming notification type
        let notificationContent = notificationContentObj[notificationType];
        if (!notificationContent) {
            throw new Error(`Notification content not set for notificationType: ${notificationType}`)
        }

        // checking required sender-data.
        if (notificationContent.requireSenderData?.length > 0) {
            const condition = { "userId": notificationData.senderId };
            const selectFileds = notificationContent.requireSenderData;
            let fetchUserData = await this.baseModel.fetchObjWithSelectedFields(condition, selectFileds, this.tableConstants.USERS);

            // remove placeholder and prepare description 
            notificationContent.description = notificationContent.description.replace(/{(.*?)}/g, (match, key) => fetchUserData[0][key.trim()]).trim();
        }
        return notificationContent;
    }
}
module.exports = NotificationHelper;