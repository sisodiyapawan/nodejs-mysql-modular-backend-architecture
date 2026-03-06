import { StatusCodes } from "http-status-codes";
const container = require('~/dependency'),
    commonHelpers = container.resolve('commonHelpers');

/** Forgot password field validation */
const profileImageValidator = async function (req, res, next) {
    // Check profile img
    if (req.files && req.files.profileImage) {
        const isValid = await commonHelpers.imageValidator(req.files.profileImage, res);
        
        if (isValid.status) {
            next();
        }else {
            return await commonHelpers.getErrorResponse(res, StatusCodes.BAD_REQUEST, isValid.message);
        }
    }else {
        return await commonHelpers.getErrorResponse(res, StatusCodes.BAD_REQUEST, 'REQ_PROFILE_IMG');
    }
}

module.exports = profileImageValidator;