class AuthUserController {
    constructor({ authUserService, responseHandler }) {
        this.authUserService = authUserService;
        this.responseHandler = responseHandler;
    }

    // generate signup token
    async generateSignupToken(req, res) {
        const returnData = await this.authUserService.generateSignupToken(req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // verify phone number otp
    async resendOtp(req, res) {
        const returnData = await this.authUserService.resendOtp(req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // verify phone number otp
    async verifyOtp(req, res) {
        const returnData = await this.authUserService.verifyOtp(req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Normal user signup
    async normalUserSignup(req, res) {
        const returnData = await this.authUserService.normalUserSignup(req.body, req.files, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // fetch avatar list
    async fetchAvatarList(req, res) {
        const returnData = await this.authUserService.fetchAvatarList();
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Normal user login
    async userLogin(req, res) {
        const returnData = await this.authUserService.userLogin(req.body, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Forgot Password
    async forgotPassword(req, res) {
        const returnData = await this.authUserService.forgotPassword(req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Reset Password
    async resetPassword(req, res) {
        const returnData = await this.authUserService.resetPassword(req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = AuthUserController;