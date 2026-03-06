/**
 * create users table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable('users', function (table) {
        table.specificType('userId', 'bigint(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.tinyint('currentUserType', 1).notNullable().comment('1:customer, 2:guide');
        table.string('firstName', 20).notNullable();
        table.string('lastName', 20).defaultTo(null);
        table.string('userName', 25).notNullable().unique().index();
        table.string('email', 50).nullable().unique().index();
        table.specificType('phoneDialCode', 'char(5)').nullable();
        table.specificType('phoneCountryCode', 'char(5)').nullable();
        table.string('phoneNumber', 20).nullable().index();
        table.string('password', 100).nullable();
        table.string('profileImage', 100).defaultTo(null);
        table.string('deviceId', 100).defaultTo(null).comment('unique device id');
        table.string('deviceToken', 200).defaultTo(null).comment("Firebase token for notification");
        table.tinyint('deviceType', 1).defaultTo(null).comment("1:android, 2:ios, 3:web");
        table.tinyint('notificationEnable', 1).defaultTo(1).comment('1:enable, 2:disable');
        table.tinyint('isAvailabilitySet', 1).defaultTo(0).comment('0:not set, 1:set');
        table.tinyint('status', 1).defaultTo(1).comment("0:inactive, 1:active");
        table.datetime('createdAt').defaultTo(knex.fn.now());
        table.tinyint('isDeleted', 1).defaultTo(0).comment('0:no, 1:yes');
        table.datetime('deletedAt').defaultTo(null);
        table.string('stripeCustomerId', 100).defaultTo(null);
        table.string('stripeAccountId', 100).defaultTo(null);
        table.float('guideCreditScore').defaultTo(100);
        table.tinyint('onlineStatus', 1).defaultTo(0).comment('0:offline, 1:online');
    })
    .then(() => {
        // Use raw query to add a unique index on phoneDialCode and phoneNumber
        return knex.raw('ALTER TABLE `users` ADD UNIQUE `DialCodeAndPhoneNumber_idx` (`phoneDialCode`, `phoneNumber`)')
    });;
};

/**
 * drop users table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable('users');
};