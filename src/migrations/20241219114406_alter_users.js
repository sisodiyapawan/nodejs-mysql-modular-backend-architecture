/**
 * add `isPayoutEnable` column in users table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("users", function (table) {
      table.tinyint('isPayoutEnable', 1).defaultTo(0).comment('0:no, 1:yes').after('stripeAccountId');
    });
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
      return knex.schema.table('users', function(table){
          table.dropColumn("isPayoutEnable");
      });
  };
  