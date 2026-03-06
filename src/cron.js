import cron from 'node-cron';

function cronRun() {
    // At every 5 minutes.
    // cron.schedule('*/5 * * * *', async function () {});
}

module.exports = {
    cronRun
}
