import validateSchema from '~/utils/validate';
const container = require('~/dependency'),
    commonConstants = container.resolve('commonConstants');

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
        email: {
            type: "string",
            format: "email",
            errorMessage: {
                format: "Invalid email format."
            },
        },
        phoneCountryCode: {
            type: "string",
            minLength: 2,
            maxLength: 5,
            pattern: "^[a-zA-Z\\s]*$",
            errorMessage: {
                type: "The country code field must be a string",
                minLength: "Country code field should have minimum 2 characters",
                maxLength: "Country code can have maximum 5 characters",
                pattern: "Phone county code should have only character type values"
            },
        },
        dialCode: {
            type: "string",
            minLength: 2,
            maxLength: 5,
            pattern: "^\\+[0-9]*$",
            errorMessage: {
                type: "The dial code field must be a string",
                minLength: "Dial code field should have minimum 2 characters",
                maxLength: "Dial code can have maximum 5 characters",
                pattern: "Dial code must start with '+' followed by digits"
            }
        },
        phoneNumber: {
            type: "string",
            pattern: "^[0-9]{5,15}$",
            errorMessage: {
                type: "The phone number must be a string",
                pattern: "Phone number should contain only digits and be between 5 to 15 digits long"
            }
        },
        password: {
            type: "string",
            minLength: 8,
            maxLength: 15,
            pattern: "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9])(?!.*\\s)",
            errorMessage: {
                type: "The password field must be a string.",
                minLength: "Password should minimum of 8 characters.",
                maxLength: "Password should be a maximum of 15 characters.",
                pattern: "Password must contain at least one uppercase, lowercase, number, and a special character.",
            },
        },
        userType: {
            type: "integer",
            enum: [1, 2], //1:customer, 2:guide
            errorMessage: {
                type: "The user type field must be a integer",
                enum: "Invalid user type."
            }
        }
    },
    required: ["firstName","email", "phoneCountryCode", "dialCode", "phoneNumber", "password", "userType"], /** Set required parameter */
    additionalProperties: true /** Make addition parameter allow in request body by making additionalProperties =true */
}

const schemaForOptionalFileds = {
    type: "object",
    properties: {
        lastName: {
            type: "string",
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
    required: [],
    additionalProperties: true,
}

const schemaForGuideFields = {
    type: "object",
    required: ["address", "latitude", "longitude"],
    properties: {
        address: {
            type: "string",
            minLength: 2,
            maxLength: 350,
            errorMessage: {
                type: 'The job service address field must be a string',
                minLength: "Provide a valid job service address",
                maxLength: 'Job service address should be a maximum of 350 characters'
            }
        },
        latitude: {
            type: "string",
            pattern: "^(-?([1-8]?\\d(\\.\\d+)?|90(\\.0+)?))$",
            maxLength: 11,
            errorMessage: {
                type: 'The latitude field must be a string',
                pattern: 'Latitude not valid',
                maxLength: 'Latitude not valid'
            }
        },
        longitude: {
            type: "string",
            pattern: "^(-?(1[0-7]?\\d(\\.\\d+)?|180(\\.0+)?|[0-9]?\\d(\\.\\d+)?))$",
            maxLength: 11,
            errorMessage: {
                type: 'The longitude field must be a string',
                pattern: 'Longitude not valid',
                maxLength: 'Longitude not valid'
            }
        }     
    },
    additionalProperties: true
}

/** Forgot password field validation */
export const generateSignupTokenValidator = function (req, res, next) {
    
    const isValid = validateSchema(req, schema);

    /** Check if isvalid status false return validation response */

    if (!isValid.status) {
        /** Return response  */
        return res.status(isValid.status_code).json(isValid.error);
    }

    // validate optional filed
    if (req.body.lastName) {
        const isValid = validateSchema(req, schemaForOptionalFileds);
        if (!isValid.status) {
            return res.status(isValid.status_code).json(isValid.error);
        }
    }

    // validate guide fields
    if (req.body.userType == commonConstants.USER_TYPE.GUIDE) {
        const isValid = validateSchema(req, schemaForGuideFields);
        if (!isValid.status) {
            return res.status(isValid.status_code).json(isValid.error);
        }
    }

    next();
}