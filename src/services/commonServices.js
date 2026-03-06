import BaseModel from '~/models/BaseModel';
import commonHelpers from '~/helpers/commonHelpers';
import tableConstants from '~/constants/tableConstants';
import commonConstants from '~/constants/commonConstants';

const baseModelObj = new BaseModel();

export class commonServices {

    /*
     *check valid user login after jwt token validate then check user with device id 
     */
    async checkValidUserLogin(req) {
        try {
            let userId, deviceId, isExist, userType;

            userId = await commonHelpers.decrypt(req.user.userId);
            req.user.userId = userId;
            deviceId = req.user.deviceId;
            userType = req.user.userType;

            // set condition for valid login.
            let query = {
                'userId': userId,
                'deviceId': deviceId
            }
            isExist = await baseModelObj.fetchJoinObj(query, 'userId', tableConstants.USERS, 'id', tableConstants.TB_USERS);

            // check if user not found with current device set response for false
            if (isExist === undefined) {
                return false;
            }
            // return true if user found
            return true;

        } catch (error) {
            return false;
        }
    }

}