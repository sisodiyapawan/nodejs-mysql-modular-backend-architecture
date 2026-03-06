/**
 * Common Constants
 *
 * @package                
 * @subpackage             Common Constants
 * @category               Constants
 * @ShortDescription       This is responsible for common constants
 */

const commonConstants = {
    SIGNUP_VERIFICATION_TYPE :{
        EMAIL: 'email',
        PHONE: 'phone',
        BOTH_EMAIL_AND_PHONE: 'both'
    },
    TIME_LIMIT:'1d',
    MAX_OTP_LIMIT: 5,
    EMAIL_TYPE_OTP:"email",
    PHONE_TYPE_OTP:"phone",
    ENCRYPTION_ALGORITHM: 'aes-256-cbc',
    HEX:'hex',
    STORAGE_PATH: "./uploads",
    UPLOAD_PATH: "uploads/",
    DB_DATE_FORMAT: "YYYY-MM-DD HH:mm:ss", // Used in dateTime library
    EMAIL_TEMPLATE_URL: process.env.EMAIL_TEMPLATES || "./src/emails/", // Dynamic email templates path
    PASSWORD_SALT_ROUNDS: 10, // Ensure secure handling
    HASH_ID_SALT: "jkhgdklhjhgsdkljjhkldjjhf766tyuhgu",
    LIST_LIMIT: 10,
    SIGNUP_TYPE: {
        NORMAL: 'normal',
        SOCIAL: 'social',
    },

    USER_TYPE: {
        CUSTOMER:1,
        GUIDE:2
    },
    DELETED_ACCOUNT: "deleted_account",
    ACTIVE_ACCOUNT: "active",
    STATUS: {
        NO: 0,
        YES: 1,
        NOT_DELETED: 0,
        DELETED: 1,
        LOGGED_IN: 1,
        UNBLOCK: 0,
        BLOCKED: 1,
        ACTIVE: 1,
        INACTIVE: 0,
        ONLINE: 1,
        OFFLINE: 0
    },

    DEVICE_TYPE: {
        ANDROID: 1,
        IOS: 2,
        WEBSITE: 3,
    },
    USERPLACEHOLDER: {
        FILE_UPLOAD_PATH: "user_placeholder"

    },
    USER_PROFILE: {
        MAX_ALLOW_SIZE: 5242880, // 5MB
        ALLOW_EXTENSIONS: [".jpg", ".jpeg", ".gif", ".png", ".webp"],
        FILE_UPLOAD_PATH: "profile"
    },
    IMAGE: {
        MAX_SIZE: 10485760, // 10MB
        EXTENSIONS: [".jpg", ".jpeg", ".gif", ".png", ".eps", ".raw", ".bmp", ".tiff", ".webp", ".blob"],
        COMPRESS_SIZE: 75,
        OBJECT_NAMES: ["profileImage"]
    },
    WEEK_DAY_NAMES: [0, 1, 2, 3, 4, 5, 6],
    AVAILABILITY_STATUS: {
        AVAILABLE:1,
        UNAVAILABLE:0
    },
    PAYMENT_DETAILS: {
        ADDED: 1,
        NOT_ADDED: 0,
    },
    IS_PAYOUT_ENABLE: {
        YES: 1,
        NO:0
    },
    NOTIFICATION_TYPE: {
        REQUEST_ACCEPTED: 'request_accepted'
    },
    NOTIFICATION_STATUS: {
        READ: 1,
        UNREAD: 0,
        ENABLE:1,
        DISABLE:0
    },
    JOB_STATUS: {
        PENDING: "pending",
        ACCEPTED: "accepted",
        CANCELED: "canceled",
        GUIDE_ON_WAY: "guide_is_on_the_way",
        GUIDE_ARRIVED: "guide_has_arrived",
        PORTAL_START: "portal_started",
        COMPLETED: "completed"
    },
    GUIDE_SELECTION_TYPE: {
        ANY: 1,
        CHOOSE: 2
    },
    EARTH_RADIUS: {
        KM: 6371,
        MILE: 3959
    },
    PAYMENT_MODE: {
        STRIPE: "stripe"
    },
    PAYMENT_CURRENCY: {
        USD: "usd"
    },
    JOB_REQUEST: {
        ACCEPT:1,
        DECLINE: 0
    },
    PAYMENT_STATUS: {
        PAID: 1
    }
};

export default commonConstants;