import Hashids from "hashids";
import responseCodeConstant from "~/constants/responseCodeConstant";
import JwtAuthSecurity from "~/libraries/JwtAuthSecurity";
import commonConstants from '~/constants/commonConstants';
import folderConstants from '~/constants/folderConstants';
import BaseModel from "~/models/BaseModel";
import tableConstants from "~/constants/tableConstants";
import Path from "path";

const CryptoJS = require('crypto-js');

const generator = require('generate-password'),
    { v4: uuidv4 } = require('uuid'),
    JwtAuthSecurityObj = new JwtAuthSecurity(),
    baseModelObj = new BaseModel();

// Creating hashids object with hash length of 6
const hashidObj = new Hashids(commonConstants.HASH_ID_SALT, 6);

// Get a encrypted string.
const encrypt = function (text) {
    return hashidObj.encode(text);
}

// Get a decrypted string.
const decrypt = function (text) {
    const output = hashidObj.decode(text);
    return output.length === 0 ? 0 : output[0]
};

// Get random number between 1000 to 9999
const getOtp = function () {

    // set minimum and maximum range
    const range = { min: 100000, max: 999999 },
        delta = range.max - range.min;

    // get random number using math function
    var randomNumber = Math.floor(range.min + Math.random() * (delta + 1));

    return randomNumber;
}

//prepare login response
async function getLoginResponse(userData) {
    // encrypt the user id
    const encryptUserId = encrypt(userData.userId);

    const loginResponse = {
        "userId": encryptUserId,
        "firstName": userData.firstName,
        "lastName": userData.lastName,
        "userName": userData.userName,
        "email": userData.email,
        "notificationEnable": userData.notificationEnable,
        "userType": userData.userType,

    }

    if (userData.userType === commonConstants.USER_TYPE.GUIDE) {
        loginResponse.isPayoutEnable = userData.isPayoutEnable;
        loginResponse.isAvailabilitySet = userData.isAvailabilitySet;
        loginResponse.paymentDetailAdded = !userData.stripeAccountId
            ? commonConstants.PAYMENT_DETAILS.NOT_ADDED
            : commonConstants.PAYMENT_DETAILS.ADDED;
    } else {
        loginResponse.paymentDetailAdded = !userData.stripeCustomerId
            ? commonConstants.PAYMENT_DETAILS.NOT_ADDED
            : commonConstants.PAYMENT_DETAILS.ADDED;
    }

    const tokenData = {
        "userId": encryptUserId,
        "userType": userData.userType,
        "deviceId": userData.deviceId,
    };

    loginResponse.profileImage = userData.profileImage
        ? `${folderConstants.USER.PROFILE_IMAGE_PATH}${userData.profileImage}`
        : folderConstants.DEFAULT.USERS_DEFAULT_IMAGE;

    //Genrate access token using jwt token library
    loginResponse.token = await JwtAuthSecurityObj.generateJwtToken(tokenData);
    return loginResponse;
}

// Generate a unique ID
function generateUniqueID() {
    const randomUUID = uuidv4();
    return randomUUID;
}

// Get response code
function getResponseCode(key) {
    return responseCodeConstant[key];
}

//To send response
async function prepareResponse(statusCode, messageCode, response) {

    const responseObj = !response ? {} : response

    return {
        'status_code': statusCode,
        'code': getResponseCode(messageCode),
        'response': responseObj
    }
}

// Get random string according to requird length
const getRandomString = function (strLength, charSet) {
    var result = [];

    strLength = strLength || 5;
    charSet = charSet || 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

    while (strLength--) { // (note, fixed typo)
        result.push(charSet.charAt(Math.floor(Math.random() * charSet.length)));
    }

    return result.join('');
}

// Generate random password.
function getRandomPassword() {
    return generator.generate({
        length: 8,
        numbers: true,
        uppercase: true,
        lowercase: true,
        symbols: "#$%^&*@~!!",
        strict: true,
    });
}

// Check json fromat
async function isValidJson(jsonData) {

    try {
        JSON.parse(jsonData)
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Generate a random numeric string based on the current time
 * @param {number} length - Desired length of the output numeric string
 * @param {string} [prefix=""] - Optional prefix to add to the beginning of the string
 * @returns {string} A random numeric string derived from the current time
 */
async function generateRandomNumericStringFromTime(length, prefix = "") {
    let uniqueId;
    do {
        const currentTime = new Date().getTime();
        let timeString = currentTime.toString();
        timeString = timeString.split('').sort(() => Math.random() - 0.5).join('');

        while (timeString.length < length) {
            timeString += Math.floor(Math.random() * 10).toString();
        }
        uniqueId = prefix + timeString.slice(0, length - prefix.length);

        const uniqueIdCheck = await baseModelObj.fetchObjWithSingleRecord({ 'unique_id': uniqueId }, ['id'], tableConstants.TB_USERS);
    } while (uniqueIdCheck);

    return uniqueId;
}

// Get a encrypt string usign crypto-js.
const encryptWithCrypto = function (text) {
    if (!process.env.CRYPTO_SECRET_KEY) {
        throw new Error('CRYPTO_SECRET_KEY is not defined in the env file');
    }
    return CryptoJS.AES.encrypt(text, process.env.CRYPTO_SECRET_KEY).toString();
};

// Get a decrypted string usign crypto-js. 
const decryptWithCrypto = function (encryptedText) {
    if (!process.env.CRYPTO_SECRET_KEY) {
        throw new Error('CRYPTO_SECRET_KEY is not defined in the env file');
    }
    return CryptoJS.AES.decrypt(encryptedText, process.env.CRYPTO_SECRET_KEY).toString(CryptoJS.enc.Utf8);
};

async function getJwtToken(tokenData) {
    const token = await JwtAuthSecurityObj.generateJwtToken(tokenData);
    return token;
}

async function getErrorResponse(res, statusCode, messageCode) {
    const responseObj = { "code": this.getResponseCode(messageCode) }
    return res.status(statusCode).json(responseObj)
}

/**
 * 
 * @param {Object} fileData
 * @param {Object} res 
 * @returns 
 */
async function imageValidator(fileData, res) {
    //Checking size of image
    if (Math.round(fileData.size) >= commonConstants.IMAGE.MAX_SIZE) {
        return {
            status: false,
            message: 'PICTURE_SIZE_LIMIT'
        }
    }

    //Checking extention of profile image
    const extensionName = Path.extname(fileData.name).toLowerCase(),
        allowedExtention = commonConstants.IMAGE.EXTENSIONS;

    if (!allowedExtention.includes(extensionName)) {
        return {
            status: false,
            message: 'INVALID_FILE_EXTENTION'
        }
    }

    return { status: true };
}

// prepare payout response message
async function preparePayoutServiceResponse(responseData){
    let responseMessage = '';
    if (responseData) {
        switch (responseData.code) {
            case responseCodeConstant.PAYOUT_NOT_ENABLED:
                responseMessage = 'Payout not enabled.';
                break;

            case responseCodeConstant.PAYOUT_ENABLE_UPDATION_FAILED:
                responseMessage = 'Payout enable updation falied.';
                break;

            case responseCodeConstant.INTERNAL_SERVER_ERROR:
                responseMessage = 'Internal server error.';
                break;

            default:
                responseMessage = 'Payout enabled successfully.';
                break;
        }
    }
    return responseMessage;
}

// Stripe fee calculation helper
async function calculateStripeFee(amount) {
    const stripeFeePercentage = Number(amount) * (process.env.STRIPE_FEE_PERCENT / 100);
    const stripeFeeFlat = process.env.STRIPE_FEE_FLAT / 100; // Convert cents to usd
    const fee = stripeFeePercentage + stripeFeeFlat;
    
    return {
      feeInCents: fee*100, // Convert amount to cents
      feeInUSD: fee.toFixed(2), 
    };
}
  
// Admin commission calculation helper
async function calculateAdminCommission(amount, inPercent=process.env.IN_PERCENT) {
    // Calculate percentage/flat based commission in cents
    const commission = await inPercent ? Number(amount) * (process.env.ADMIN_COMMISSION / 100) : process.env.ADMIN_COMMISSION;
    
    return {
        commissionInCents: commission*100, // Convert amount to cents
        commissionInUSD: commission.toFixed(2), 
    };
}

// Calculate the user based final amount
async function calculateFinalAmount(amount, userType) {
    const usdAmount = Number(amount),
        centsAmount = Number(amount) * 100;
    // Calculate admin commission and Stripe fee
    const adminCommission = await this.calculateAdminCommission(usdAmount);
    const stripeFee = await this.calculateStripeFee(Number(adminCommission.commissionInUSD) + usdAmount);
  
    // Calculate amount for stripe in cents
    const finalAmountInCents = userType == commonConstants.USER_TYPE.GUIDE ? centsAmount - Number(stripeFee.feeInCents) - Number(adminCommission.commissionInCents) : centsAmount + Number(stripeFee.feeInCents) + Number(adminCommission.commissionInCents);
    
    // Calculate amount for response in usd
    const finalAmountInUsd = userType == commonConstants.USER_TYPE.GUIDE ? usdAmount - Number(stripeFee.feeInUSD) - Number(adminCommission.commissionInUSD) : usdAmount + Number(stripeFee.feeInUSD) + Number(adminCommission.commissionInUSD);
    
    return {stripeFee: stripeFee.feeInUSD, adminCommission: adminCommission.commissionInUSD, finalAmountInUsd: finalAmountInUsd.toFixed(2), finalAmountInCents};
}

const commonHelpers = {
    getOtp,
    encrypt,
    decrypt,
    getLoginResponse,
    generateUniqueID,
    getResponseCode,
    getRandomPassword,
    prepareResponse,
    isValidJson,
    getRandomString,
    generateRandomNumericStringFromTime,
    encryptWithCrypto,
    decryptWithCrypto,
    getJwtToken,
    getErrorResponse,
    imageValidator,
    preparePayoutServiceResponse,
    calculateStripeFee,
    calculateAdminCommission,
    calculateFinalAmount
}

export default commonHelpers