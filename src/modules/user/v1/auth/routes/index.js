import { Router } from "express";
import { loginValidator } from "../validators/loginValidator";
import { resetPasswordValidator } from "../validators/resetPasswordValidator";
import { generateSignupTokenValidator } from "../validators/generateSignupTokenValidator";
import { resendOtpValidator } from "../validators/resendOtpValidator";
import { verifyOtpValidator } from "../validators/verifyOtpValidator";
import { signupValidator } from "../validators/signupValidator";
import { forgotPasswordValidator } from "../validators/forgotPasswordValidator";

// Create a Router instance for user authentication routes
const userAuth = new Router();

// Import the dependency container
const container = require('~/dependency'),
    // Resolve dependencies from the container
    authUserController = container.resolve("authUserController"),
    checkApiHeaders = container.resolve("checkApiHeaders");

// Route to generate signup token and send otp
userAuth.post('/generateSignupToken', checkApiHeaders, generateSignupTokenValidator, (req, res) => {
    authUserController.generateSignupToken(req, res);
});

// Route to generate signup token and send otp
userAuth.post('/resendOtp', checkApiHeaders, resendOtpValidator, (req, res) => {
    authUserController.resendOtp(req, res);
});

// Route to verify otp and signup token
userAuth.post('/verifyOtp', checkApiHeaders, verifyOtpValidator, (req, res) => {
    authUserController.verifyOtp(req, res);
});

// Route for normal user signup
userAuth.post('/signup', checkApiHeaders, signupValidator, (req, res) => {
    authUserController.normalUserSignup(req, res);
});

// Route to fetch avatar list
userAuth.get('/fetchAvatarList', checkApiHeaders, (req, res) => {
    authUserController.fetchAvatarList(req, res);
});

// Route for normal user login
userAuth.post('/login', checkApiHeaders, loginValidator, (req, res) => {
    authUserController.userLogin(req, res);
});

// Route for forgot password
userAuth.post('/forgotPassword', checkApiHeaders, forgotPasswordValidator, (req, res) => {
    authUserController.forgotPassword(req, res);
});

// Route for reset password
userAuth.post('/resetPassword', checkApiHeaders, resetPasswordValidator, (req, res) => {
    authUserController.resetPassword(req, res);
});

export { userAuth };