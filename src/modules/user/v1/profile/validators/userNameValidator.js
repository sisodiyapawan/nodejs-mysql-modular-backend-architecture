import validateSchema from '~/utils/validate'

/** Create schema for request otp api */
const schema = {
    type: "object",
    properties: {
        firstName: {
            type: "string",
            minLength: 2,
            maxLength: 20,
            pattern: "^[a-zA-Z\\s]*$",
            errorMessage: {
                type: "The first name field must be a string",
                minLength: "First name should have minimum 2 characters",
                maxLength: "First name may have maximum 20 characters",
                pattern: "First name should have only character type values"
            },
        },
        lastName: {
            oneOf: [
                { type: "string", minLength: 2, maxLength: 20, pattern: "^[a-zA-Z\\s]*$" },
                { type: "null" }, // Allow null if not provided
            ],
            minLength: 2,
            maxLength: 20,
            pattern: "^[a-zA-Z\\s]*$",
            errorMessage: {
                type: "The last name field must be a string",
                minLength: "Last name should have minimum 2 characters",
                maxLength: "Last name may have maximum 20 characters",
                pattern: "Last name should have only character type values"
            },
        }
    },
    required: ["firstName"], /** Set required parameter */
    additionalProperties: false, /** Make addition parameter allow in request body by making additionalProperties =true */
}


/** Forgot password field validation */
export const userNameValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);

    /** Check if isvalid status false return validation response */

    if (!isValid.status) {
        /** Return response  */
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}