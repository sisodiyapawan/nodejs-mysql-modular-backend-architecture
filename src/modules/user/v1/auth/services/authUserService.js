import Path from "path";
import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";

class authUserService {
    constructor({ logger, DateTimeUtil, passwordHash, commonHelpers, commonConstants, tableConstants, TwilioObj, authUserModel, FileUpload, folderConstants, Email }) {
        this.logger = logger;
        this.DateTimeUtil = DateTimeUtil;
        this.passwordHash = passwordHash;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.folderConstants = folderConstants;
        this.TwilioObj = TwilioObj;
        this.authUserModel = authUserModel;
        this.FileUpload = FileUpload;
        this.secretKey = process.env.JWT_SECRET_KEY;
        this.appName = process.env.APP_NAME;
        this.Email = Email;
    }

    // prepare phone number verification message
    async getPhoneNumberVerificationMessage(otp) {
        return { message: `Your phone number verification code is ${otp}. Use it to complete your signup on ${this.appName}. This code expires in 10 minutes, Kindly complete your signup before expire.` }
    }

    // reset headers info
    async resetHeaders(requestHeader, userId = null) {
        try {
            const resetHeaders = {
                "deviceId": null,
                "deviceToken": null,
                "deviceType": null
            }
            await this.authUserModel.resetHeaders(resetHeaders, requestHeader);

            if (userId) {
                const setHeaders = {
                    "deviceId": requestHeader["device-id"],
                    "deviceToken": requestHeader["device-token"],
                    "deviceType": requestHeader["device-type"]
                }
                await this.authUserModel.updateObj(setHeaders, {"userId": userId}, this.tableConstants.USERS)
            }


        } catch (error) {
            this.logger.error('Error in resetHeaders:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // prepare login response and return
    async prepareLoginResponse(userData, requestHeader) {
        const loginResponseData = {
            "userId": userData.userId,
            "userType": userData.currentUserType,
            "deviceId": requestHeader['device-id'],
            "profileImage": userData.profileImage,
            "firstName": userData.firstName,
            "lastName": userData.lastName,
            "userName": userData.userName,
            "email": userData.email,
            "notificationEnable": userData.notificationEnable,
            "isAvailabilitySet": userData.isAvailabilitySet,
            "stripeCustomerId": userData.stripeCustomerId,
            "stripeAccountId": userData.stripeAccountId,
            "isPayoutEnable": userData.isPayoutEnable,
            "guideCreditScore": userData.guideCreditScore,
        }        
        const response = await this.commonHelpers.getLoginResponse(loginResponseData);
        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response);
    }

    // generate signup token
    async generateSignupToken(requestData) {
        try {
            // check email existance 
            const emailExistCondition = {
                "email": requestData.email,
                "isDeleted": this.commonConstants.STATUS.NOT_DELETED
            }
            const orderByColumn = 'userId';
            const isEmailExist = await this.authUserModel.fetchSingleObj(emailExistCondition, this.tableConstants.USERS, {}, {}, orderByColumn)
            if (isEmailExist) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_ALREADY_EXIST')
            }

            // check phone number existance
            const phoneNumberExistCondition = {
                "phoneCountryCode": requestData.phoneCountryCode,
                "phoneDialCode": requestData.dialCode,
                "phoneNumber": requestData.phoneNumber,
                "isDeleted": this.commonConstants.STATUS.NOT_DELETED
            }
            const isPhoneNumberExist = await this.authUserModel.fetchSingleObj(phoneNumberExistCondition, this.tableConstants.USERS, {}, {}, orderByColumn)
            if (isPhoneNumberExist) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PHONE_NUMBER_ALREADY_EXIST')
            }

            const cryptPassword = await this.passwordHash.cryptPassword(requestData.password);
            const expiresIn = process.env.JWT_SIGNUP_TOKEN_EXPIRE_TIME || '10m';
            const otp = await this.commonHelpers.getOtp();
            const encryptOtp = await this.commonHelpers.encryptWithCrypto(`${otp}`);
            const { message } = await this.getPhoneNumberVerificationMessage(otp);
            
            // send otp proccess
            const msgObj = {
                'body': message,
                'dial_code': requestData.dialCode,
                'phone_number': requestData.phoneNumber
            };

            const messageResponse = await this.TwilioObj.sendTextMessage(msgObj);
            if (!messageResponse || messageResponse.status != true) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'MSG_SENDING_FAILED')
            }

            const signupTokenData = {
                firstName: requestData.firstName,
                lastName: requestData.lastName,
                email: requestData.email,
                phoneCountryCode: requestData.phoneCountryCode,
                dialCode: requestData.dialCode,
                phoneNumber: requestData.phoneNumber,
                password: cryptPassword,
                userType: requestData.userType,
                encryptOtp: encryptOtp,
                latitude: requestData.latitude,
                longitude: requestData.longitude
            };

            // Add guides required fields
            if (requestData.userType === this.commonConstants.USER_TYPE.GUIDE) {
                signupTokenData.latitude = requestData.latitude;
                signupTokenData.longitude = requestData.longitude;
                signupTokenData.address = requestData.address;
            }

            // Generate JWT signup token
            const signupToken = jwt.sign(signupTokenData, this.secretKey, { expiresIn });
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { signupToken });

        } catch (error) {
            this.logger.error('Error in generateSignupToken:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // Resend varification code
    async resendOtp(requestData) {
        try {
            const signupToken = requestData.signupToken;
            let decodedTokenData;

            try {
                decodedTokenData = jwt.verify(signupToken, this.secretKey);

            } catch (error) {
                if (error.name === 'TokenExpiredError') {
                    decodedTokenData = jwt.decode(signupToken);
                    if (!decodedTokenData) {
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TOKEN');
                    }
                } else {
                    this.logger.error('Error verifying token in resendOtp', { error });
                    return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
                }
            }

            // validate token data
            if (!decodedTokenData.encryptOtp && decodedTokenData.isTokenVerified && !decodedTokenData.dialCode && !decodedTokenData.phoneNumber) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TOKEN');
            }

            delete decodedTokenData.iat;
            delete decodedTokenData.exp;

            // generate new otp
            const otp = await this.commonHelpers.getOtp();
            const encryptOtp = await this.commonHelpers.encryptWithCrypto(`${otp}`);
            decodedTokenData.encryptOtp = encryptOtp;

            // Prepare OTP message
            const { message } = await this.getPhoneNumberVerificationMessage(otp);
            const msgObj = {
                'body': message,
                'dial_code': decodedTokenData.dialCode,
                'phone_number': decodedTokenData.phoneNumber
            };
            
            // send otp proccess
            const messageResponse = await this.TwilioObj.sendTextMessage(msgObj);
            if (!messageResponse || messageResponse.status != true) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'MSG_SENDING_FAILED')
            }

            // Generate JWT signup token
            const expiresIn = process.env.JWT_SIGNUP_TOKEN_EXPIRE_TIME || '10m';
            const newSignupToken = jwt.sign(decodedTokenData, this.secretKey, { expiresIn });
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { signupToken: newSignupToken });

        } catch (error) {
            this.logger.error('Error in user resendOtp', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // Verify phone otp
    async verifyOtp(requestData) {
        try {
            let signupToken = requestData.signupToken;
            const otp = requestData.otp;

            const decodedTokenData = jwt.verify(signupToken, this.secretKey);
            if (!decodedTokenData.encryptOtp) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TOKEN');
            }

            const decryptedOtp = parseInt(await this.commonHelpers.decryptWithCrypto(decodedTokenData.encryptOtp));
            if (decryptedOtp !== otp) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_OTP');
            }

            const expiresIn = process.env.JWT_SIGNUP_TOKEN_EXPIRE_TIME || '10m';
            decodedTokenData.isTokenVerified = true;
            delete decodedTokenData.iat;
            delete decodedTokenData.exp;

            // Generate JWT signup token with verify status 
            signupToken = jwt.sign(decodedTokenData, this.secretKey, { expiresIn });

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { signupToken });
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JWT_TOKEN_EXPIRED');
            }
            this.logger.error('Error in user signup', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // Normal user signup
    async normalUserSignup(requestData, requestFiles, requestHeader) {
        try {

            const signupToken = requestData.signupToken,
                userName = requestData.userName;

            // decode signup token
            const decodedTokenData = jwt.verify(signupToken, this.secretKey);
            if (!decodedTokenData.isTokenVerified) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TOKEN');
            }

            // check email existance
            const emailExistCondition = {
                "email": decodedTokenData.email,
                "isDeleted": this.commonConstants.STATUS.NOT_DELETED
            }
            const orderByColumn = 'userId';
            const isEmailExist = await this.authUserModel.fetchSingleObj(emailExistCondition, this.tableConstants.USERS, {}, {}, orderByColumn)
            if (isEmailExist) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_ALREADY_EXIST')
            }

            // check phone number existance
            const phoneNumberExistCondition = {
                "phoneCountryCode": decodedTokenData.phoneCountryCode,
                "phoneDialCode": decodedTokenData.dialCode,
                "phoneNumber": decodedTokenData.phoneNumber,
                "isDeleted": this.commonConstants.STATUS.NOT_DELETED
            }
            const isPhoneNumberExist = await this.authUserModel.fetchSingleObj(phoneNumberExistCondition, this.tableConstants.USERS, {}, {}, orderByColumn)
            if (isPhoneNumberExist) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PHONE_NUMBER_ALREADY_EXIST')
            }

            // check username existance
            const userNameExistCondition = {
                "userName": userName,
                "isDeleted": this.commonConstants.STATUS.NOT_DELETED
            }
            const isUserNameExist = await this.authUserModel.fetchSingleObj(userNameExistCondition, this.tableConstants.USERS, {}, {}, orderByColumn)
            if (isUserNameExist) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USERNAME_ALREADY_EXIST')
            }

            // reset headers info
            await this.resetHeaders(requestHeader);

            let profileImageName = '';
            if (requestFiles && requestFiles.profileImage) {
                const profileImage = requestFiles.profileImage;

                //Checking size of image
                if (Math.round(profileImage.size) >= this.commonConstants.IMAGE.MAX_SIZE) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PICTURE_SIZE_LIMIT');
                }

                //Checking extention of profile image
                const extensionName = Path.extname(profileImage.name).toLowerCase(),
                    allowedExtention = this.commonConstants.IMAGE.EXTENSIONS;

                if (!allowedExtention.includes(extensionName)) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_FILE_EXTENTION');
                }
                const uploadPath = this.folderConstants.USER.PROFILE_IMAGE_UPLOAD_PATH;
                const uploadResult = await this.FileUpload.uploadFile(profileImage, uploadPath);
                profileImageName = uploadResult.name;
            }

            const userDataObj = {
                "currentUserType": decodedTokenData.userType,
                "firstName": decodedTokenData.firstName,
                "lastName": decodedTokenData.lastName,
                "userName": userName,
                "email": decodedTokenData.email,
                "phoneDialCode": decodedTokenData.dialCode,
                "phoneCountryCode": decodedTokenData.phoneCountryCode,
                "phoneNumber": decodedTokenData.phoneNumber,
                "password": decodedTokenData.password,
                "profileImage": profileImageName,
                "deviceId": requestHeader['device-id'],
                "deviceToken": requestHeader['device-token'],
                "deviceType": requestHeader['device-type'],
                "createdAt": this.DateTimeUtil.getCurrentDate()
            }

            const signupResult = await this.authUserModel.createObj(userDataObj, this.tableConstants.USERS);
            if (!signupResult) {
                return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
            }
            
            // Add guides required fields
            if (decodedTokenData.userType == this.commonConstants.USER_TYPE.GUIDE) {
                const guideServiceObj = {
                    "guideId": signupResult[0],
                    "address": decodedTokenData.address,
                    "latitude": decodedTokenData.latitude,
                    "longitude": decodedTokenData.longitude
                };
                await this.authUserModel.createObj(guideServiceObj, this.tableConstants.GUIDE_SERVICE_LOCATIONS);
            }

            // fetch user data for login response
            const condition = {"userId": signupResult[0]};
            const userData = await this.authUserModel.fetchFirstObj(condition, this.tableConstants.USERS);

            return this.prepareLoginResponse(userData, requestHeader);

        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JWT_TOKEN_EXPIRED');
            }
            this.logger.error('Error in user signup', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // fetch all avatar list
    async fetchAvatarList() {
        try {
            let avatarList = [];
            const avatarPath = this.folderConstants.AVATAR.AVATAR_PATH;

            const avatarListResult = await this.authUserModel.fetchAvatarList(this.tableConstants.META_AVATAR);
            avatarListResult.forEach(async (avatar, index) => {
                avatarList[index] = `${avatarPath}${avatar.imageName}`;
            });
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { avatarList });
        } catch (error) {
            this.logger.error('Error in fetchAvatarList', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // normal user login 
    async userLogin(requestData, requestHeader){
        try {
            const condition = {"email": requestData.email};
            const userData = await this.authUserModel.fetchFirstObj(condition, this.tableConstants.USERS);
            if (!userData) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_LOGIN_CREDENTIALS');
            }
            
            if (userData.status !== this.commonConstants.STATUS.ACTIVE) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ACCOUNT_INACTIVE');
            }
             
            if (userData.isDeleted === this.commonConstants.STATUS.DELETED) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_ACCOUNT_DELETED');
            }

            // match hash password and request body password
            const isPasswordMatch = await this.passwordHash.compareSync(requestData.password, userData.password);
            if (!isPasswordMatch) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_LOGIN_CREDENTIALS');
            }

            // reset headers info
            await this.resetHeaders(requestHeader, userData.userId);
            return this.prepareLoginResponse(userData, requestHeader);

        } catch (error) {
            this.logger.error('Error in user login:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // Forgot Password
    async forgotPassword(requestData){
        try {
            const email = requestData.email,
                where = {"email": email},
                whereNot = {"isDeleted": this.commonConstants.STATUS.DELETED};

            const userData = await this.authUserModel.fetchObjWithSingleRecord(where, ["status", "firstName", "lastName"], this.tableConstants.USERS, whereNot);
            if (!userData) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ACCOUNT_NOT_FOUND');
            }
            
            if (userData.status !== this.commonConstants.STATUS.ACTIVE) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ACCOUNT_INACTIVE');
            }

            // Generate temporary password
            const tempPassword = await this.commonHelpers.getRandomPassword();
            
            // Mail options
            const mailOptions = {
                subject: `${process.env.APP_NAME}: Forgot password`,
                to: [{ address: email }],
                template: 'forgotPassword',
                context: {
                    app_name: process.env.APP_NAME,
                    email_logo: this.folderConstants.SENDING_EMAIL_LOGO_PATH,
                    email: email,
                    name: userData.lastName ? `${userData.firstName} ${userData.lastName}` : userData.firstName,
                    temp_password: tempPassword,
                    // css_file_path: folderConstants.CSS_FILE_PATH
                }
            };

            // Send mail  
            const sendEmailResponse = await this.Email.sendEmail(mailOptions);
            if (!sendEmailResponse.status) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL');
            }

            const passKey = await this.commonHelpers.encryptWithCrypto(`${tempPassword}`);
            const expiresIn = process.env.JWT_RESET_PASS_EXPIRE_TIME || '24h';
            const resetPassTokenData = {email,passKey};

            // Generate JWT token
            const resetPassToken = await jwt.sign(resetPassTokenData, this.secretKey, { expiresIn });
            
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', {resetPassToken});
        } catch (error) {
            this.logger.error('Error in forgot password', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // Reset Password
    async resetPassword(requestData) {
        try {
            const { resetPassToken, newPassword, tempPassword } = requestData;
            
            // Decode token
            const decodedTokenData = await jwt.verify(resetPassToken, this.secretKey);
            if (!decodedTokenData.passKey || !decodedTokenData.email) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TOKEN');
            }
            // Decript pass key
            const passKey = await this.commonHelpers.decryptWithCrypto(decodedTokenData.passKey);
            if (passKey !== tempPassword) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INCORRECT_TEMP_PASS');
            }

            const whereUser = {
                "email": decodedTokenData.email
            }
            
            const password = await this.passwordHash.cryptPassword(newPassword);
            await this.authUserModel.updateObj({password}, whereUser, this.tableConstants.USERS);
    
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', {});
        } catch (error) {
            this.logger.error('Error to reset password', error);
            if (error.name === 'TokenExpiredError') {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JWT_TOKEN_EXPIRED');
            }
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }
}

module.exports = authUserService