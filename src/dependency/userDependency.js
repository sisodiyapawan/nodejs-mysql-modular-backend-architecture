import { asClass } from "awilix";

const userDependency = {

    // auth module related classes for user
    authUserController: asClass(require('../modules/user/v1/auth/controllers/authUserController')).singleton(),
    authUserService: asClass(require('../modules/user/v1/auth/services/authUserService')).singleton(),
    authUserModel: asClass(require('../modules/user/v1/auth/models/authUserModel')).singleton(),

    // profile module related classes
    profileController: asClass(require('../modules/user/v1/profile/controllers/profileController')).singleton(),
    profileService: asClass(require('../modules/user/v1/profile/services/profileService')).singleton(),
    profileModel: asClass(require('../modules/user/v1/profile/models/profileModel')).singleton()
}

module.exports = {
    ...userDependency,
}
