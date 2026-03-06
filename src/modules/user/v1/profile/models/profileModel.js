import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';

class profileModel extends BaseModel {
    
    constructor({ db, logger, commonConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants,
        this.tableConstants = tableConstants;
    }

}

module.exports = profileModel;