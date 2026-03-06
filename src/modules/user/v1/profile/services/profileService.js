import { StatusCodes } from "http-status-codes";

class profileService {
    constructor({ logger, DateTimeUtil, passwordHash, commonHelpers, commonConstants, tableConstants, profileModel, FileUpload, folderConstants }) {
        this.logger = logger;
        this.DateTimeUtil = DateTimeUtil;
        this.passwordHash = passwordHash;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.folderConstants = folderConstants;
        this.profileModel = profileModel;
        this.FileUpload = FileUpload;
        this.secretKey = process.env.JWT_SECRET_KEY;
        this.appName = process.env.APP_NAME;
    }

    // profile Details
    async profileDetail(req) {
        try {
            const userId = req.user.userId,
                whereUser = {
                    userId
                },
                selectColumns = [
                    "firstName",
                    "lastName",
                    "userName",
                    "email",
                    "phoneDialCode",
                    "phoneCountryCode",
                    "phoneNumber",
                    "profileImage"
                ];

            if (req.user.userType == this.commonConstants.USER_TYPE.GUIDE) {
                selectColumns.push("guideCreditScore");
            }

            const profileDetail = await this.profileModel.fetchObjWithSingleRecord(whereUser, selectColumns, this.tableConstants.USERS);
            // set profile image path
            profileDetail.profileImage = profileDetail.profileImage ? `${this.folderConstants.USER.PROFILE_IMAGE_PATH}${profileDetail.profileImage}` : this.folderConstants.DEFAULT.USERS_DEFAULT_IMAGE;

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { profileDetail });
        } catch (error) {
            this.logger.error('Error to fetch profile details', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // Change User Name
    async changeUserName(req) {
        try {
            const userId = req.user.userId,
                firstName = req.body.firstName,
                lastName = req.body.lastName,
                whereUser = {
                    userId
                },
                updateColumns = {
                    "firstName": firstName,
                    "lastName": lastName ? lastName : null // check optional field
                };

            await this.profileModel.updateObj(updateColumns, whereUser, this.tableConstants.USERS);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', {});
        } catch (error) {
            this.logger.error('Error to change user names', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // Change Profile Image
    async changeProfileImage(req) {
        try {
            const userId = req.user.userId,
                profileImage = req.files.profileImage,
                whereUser = {
                    userId
                };

            const uploadPath = this.folderConstants.USER.PROFILE_IMAGE_UPLOAD_PATH;
            const fileData = await this.FileUpload.uploadFile(profileImage, uploadPath);
            // Fetch user's current profile image
            const userData = await this.profileModel.fetchObjWithSingleRecord(whereUser, ["profileImage"], this.tableConstants.USERS);
            // Update new file name
            const updateResult = await this.profileModel.updateObj({ "profileImage": fileData.name }, whereUser, this.tableConstants.USERS);
            if (updateResult && userData.profileImage) { // unlink old file on uploading new file successfully 
                await this.FileUpload.unlinkFile(userData.profileImage, uploadPath);
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', {});
        } catch (error) {
            this.logger.error('Error to change profile image', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // Change Password
    async changePassword(req) {
        try {
            const userId = req.user.userId,
                newPassword = req.body.newPassword,
                currentPassword = req.body.currentPassword,
                whereUser = {
                    userId
                };

            // Get current password
            const userData = await this.profileModel.fetchObjWithSingleRecord(whereUser, ["password"], this.tableConstants.USERS);
            // Verify current password
            const matchCurrentPassword = await this.passwordHash.compareSync(currentPassword, userData.password);
            if (!matchCurrentPassword) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CURRENT_PASSWORD_NOT_MATCH');
            }
            const password = await this.passwordHash.cryptPassword(newPassword);
            await this.profileModel.updateObj({ password }, whereUser, this.tableConstants.USERS);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', {});
        } catch (error) {
            this.logger.error('Error to change user password', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

}

module.exports = profileService