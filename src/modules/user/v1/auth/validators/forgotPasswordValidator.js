import validateSchema from '~/utils/validate'

/** Validation for normal login */
const schema = {
    type: "object",
    properties: {
        email: {
            type: "string",
            format: "email",
            errorMessage: {
                format: 'Invalid email format.'
            },
        }
    },
    required: ["email"], /** Set required parameter */
    additionalProperties: false, /** Make addition parameter allow in request body by making additionalProperties =true */
}

// login field validation 
export const forgotPasswordValidator = function (req, res, next) {
    const isValid = validateSchema(req, schema);

    //check if isvalid status false return validation response
    if (isValid.status == false) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}