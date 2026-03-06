import { Router } from "express";
import { userNameValidator } from "../validators/userNameValidator";
import { passwordValidator } from "../validators/passwordValidator";
import profileImageValidator from "../validators/profileImageValidator";
import { saveUserAvailabilityValidator } from "../validators/saveUserAvailabilityValidator";

// Create a Router instance for Profile routes
const userProfile = new Router();

// Import the dependency container
const container = require('~/dependency'),
    jwtVerifyToken = container.resolve('jwtVerifyToken'),
    profileController = container.resolve("profileController"),
    checkApiHeaders = container.resolve("checkApiHeaders");

// Get Profile Detail Route
userProfile.get('/', checkApiHeaders, jwtVerifyToken, (req, res) => {
    profileController.profileDetail(req, res);
});

// Change User Name Route
userProfile.put('/name', checkApiHeaders, jwtVerifyToken, userNameValidator, (req, res) => {
    profileController.changeUserName(req, res);
});

// Change Profile Image Route
userProfile.put('/profileImage', checkApiHeaders, jwtVerifyToken, profileImageValidator, (req, res) => { 
    profileController.changeProfileImage(req, res) 
});

// Change Password Route
userProfile.put('/changePassword', checkApiHeaders, jwtVerifyToken, passwordValidator, (req, res) => {
    profileController.changePassword(req, res);
});

export { userProfile };