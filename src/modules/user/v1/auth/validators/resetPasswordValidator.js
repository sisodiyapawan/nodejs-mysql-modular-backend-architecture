import validateSchema from '~/utils/validate';

/** Create schema for request otp api */
const schema = {
    type: "object",
    properties: {
        newPassword: {
            type: "string",
            minLength: 8,
            maxLength: 15,
            pattern: "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9])(?!.*\\s)",
            errorMessage: {
                type: "The new password field must be a string.",
                minLength: "new password should minimum of 8 characters.",
                maxLength: "new password should be a maximum of 15 characters.",
                pattern: "new password must contain at least one uppercase, lowercase, number, and a special character.",
            }
        }
    },
    required: ["tempPassword", "newPassword", "resetPassToken"], /** Set required parameter */
    additionalProperties: true, /** Make addition parameter allow in request body by making additionalProperties =true */
}

/** Forgot password field validation */
export const resetPasswordValidator = function (req, res, next) {
    const isValid = validateSchema(req, schema);

    /** Check if isvalid status false return validation response */
    if (!isValid.status) {
        /** Return response  */
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}