import validateSchema from '~/utils/validate';

/** Create schema for request OTP API */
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
        otp: {
            type: "integer",
            minimum: 100000,
            maximum: 999999,
            errorMessage: {
                type: "The OTP field must be an integer.",
                minimum: "The OTP must be a 6-digit number.",
                maximum: "The OTP must be a 6-digit number."
            },
        }
    },
    required: ["signupToken", "otp"], /** Set required parameters */
    additionalProperties: false, /** Disallow additional parameters in the request body */
};

/** Verify OTP API field validation */
export const verifyOtpValidator = function (req, res, next) {
    const isValid = validateSchema(req, schema);
    // Check if validation fails
    if (!isValid.status) {
        // Return validation response
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
};
