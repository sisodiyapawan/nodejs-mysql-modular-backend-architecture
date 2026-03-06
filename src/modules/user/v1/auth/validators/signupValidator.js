import validateSchema from '~/utils/validate'

/** Create schema for request otp api */
const schema = {
    type: "object",
    properties: {
        signupToken: {
            type: "string",
            minLength: 2,
            errorMessage: {
                type: "The signup token field must be a string.",
                maxLength: "Signup token may have minimum 2 characters",
            },
        },
        userName: {
            type: "string",
            minLength: 2,
            maxLength: 25,
            errorMessage: {
                type: "The user name field must be a string",
                minLength: "User name field should have minimum 2 characters",
                maxLength: "User name can have maximum 25 characters"
            },
        }
    },
    required: ["signupToken", "userName"], /** Set required parameter */
    additionalProperties: true, /** Make addition parameter allow in request body by making additionalProperties =true */
}

/** Forgot password field validation */
export const signupValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    if (!isValid.status) {
        /** Return response  */
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}