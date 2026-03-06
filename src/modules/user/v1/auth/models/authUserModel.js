import BaseModel from '~/models/BaseModel';


class authUserModel extends BaseModel {

    constructor({ db, logger, tableConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.tableConstants = tableConstants;
    }



    async fetchAvatarList(tableName) {
        return this.db(tableName)
            .select('imageName');
    }

    async resetHeaders(properties, requestHeader) {
        try {
            const tableName = this.tableConstants.USERS;
            return await this.db(tableName)
                .update(properties)
                .where({ "deviceId": requestHeader["device-id"] })
                .orWhere({ "deviceToken": requestHeader["device-token"] });
        } catch (error) {
            this.logger.error("Base model error:", error);
            return error;
        }
    }
}

module.exports = authUserModel;