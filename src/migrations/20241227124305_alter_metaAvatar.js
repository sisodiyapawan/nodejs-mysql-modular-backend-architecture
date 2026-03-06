/**
 * this migration use to rename meta_avatar table to metaAvatar
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
    await knex.schema.renameTable('meta_avatar', 'metaAvatar');
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
    await knex.schema.renameTable('metaAvatar', 'meta_avatar');
};
