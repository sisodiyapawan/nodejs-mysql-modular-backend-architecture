import validateSchema from '~/utils/validate';
import commonHelpers from '~/helpers/commonHelpers';

// Create schema for request save user availability API
const schemaNew = {
    type: "object",
    properties: {
        availability: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    weekDay: {
                        type: "number",
                        enum: [0,1,2,3,4,5,6],
                        errorMessage: {
                            type: 'The week day field must be a number',
                            enum: 'Invalid week day'
                        },
                    },
                    isAvailable: {
                        type: "number",
                        enum: [1,0],
                        errorMessage: {
                            type: 'The isAvailable field must be a number',
                            enum: 'Invalid isAvailable field'
                        },
                    },
                    startTime: {
                        type: ["string", "null"], // Allow null
                        errorMessage: {
                            type: "The start time field must be a string"
                        }
                    },
                    endTime: {
                        type: ["string", "null"], // Allow null
                        errorMessage: {
                            type: "The end time field must be a string."
                        }
                    }
                },
                required: ["weekDay", "isAvailable", "startTime", "endTime"],
                errorMessage: {
                    required: {
                        weekDay: "The week day field is required",
                        isAvailable: "The availability status field is required",
                    },
                },
            },
            errorMessage: {
                type: "Availability has invalid json format"
            }
        }
    },
    required: ["availability"],
    additionalProperties: false,
}

// validate availability json data
export const saveUserAvailabilityValidator = async function (req, res, next) {
    try {
        // Check if availability is a valid JSON string and parse it
        if (req.body.availability && (await commonHelpers.isValidJson(req.body.availability))) {
            req.body.availability = JSON.parse(req.body.availability);
        }
    } catch (err) {
        return res.status(400).json({ error: "Error parsing availability JSON" });
    }

    // Validate using the updated schema
    const isValid = validateSchema(req, schemaNew);
    if (!isValid.status) {
        return res.status(isValid.status_code).json(isValid.error);
    }

    // Re-stringify the parsed JSON for further processing
    req.body.availability = JSON.stringify(req.body.availability);
    next();
};
