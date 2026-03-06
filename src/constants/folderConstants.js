require('dotenv').config();
const folderConstants = {
    DEFAULT: {
        USERS_DEFAULT_IMAGE: process.env.ASSETS_URL_BASE ? `${process.env.ASSETS_URL_BASE}/images/default.png` : null
    },
    USER: {
        PROFILE_IMAGE_UPLOAD_PATH: `/users/profileImage`,
        PROFILE_IMAGE_PATH: process.env.ASSETS_URL_BASE ? `${process.env.ASSETS_URL_BASE}/uploads/users/profileImage/` : null
    },
    AVATAR: {
        AVATAR_PATH: process.env.ASSETS_URL_BASE ? `${process.env.ASSETS_URL_BASE}/images/avatars/` : null
    },
    SENDING_EMAIL_LOGO_PATH: process.env.ASSETS_URL_BASE ? `${process.env.ASSETS_URL_BASE}/images/logo/kwiqtap_logo.png` : null

};
export default folderConstants;
