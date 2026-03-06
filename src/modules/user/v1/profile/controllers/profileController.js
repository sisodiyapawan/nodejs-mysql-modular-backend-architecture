class profileController {
    constructor({ profileService, responseHandler }) {
        this.profileService = profileService;
        this.responseHandler = responseHandler;
    }

    // Get Profile Detail
    async profileDetail(req, res) {
        const returnData = await this.profileService.profileDetail(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Change User Name
    async changeUserName(req, res) {
        const returnData = await this.profileService.changeUserName(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Change Profile Image
    async changeProfileImage(req, res) {
        const returnData = await this.profileService.changeProfileImage(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Change Password
    async changePassword(req, res) {
        const returnData = await this.profileService.changePassword(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = profileController;