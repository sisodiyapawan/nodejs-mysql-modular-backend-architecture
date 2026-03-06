/**
 * create meta_avatar table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('meta_avatar', function (table) {
            table.specificType('id', 'int(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.string('imageName', 100).notNullable();
            table.tinyint('status', 1).notNullable().comment('0:inactive, 1:active');
        });
};


/**
 * drop meta_avatar table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('meta_avatar');
};
