/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  
    await knex.raw('SET FOREIGN_KEY_CHECKS = 0');
    // truncate admin table
    await knex('metaAvatar').truncate()
    await knex('metaAvatar').insert([
      {imageName: 'user.png', status:1},
      {imageName: 'user-1.png', status:1},
      {imageName: 'user-2.png', status:1},
      {imageName: 'user-3.png', status:1},
      {imageName: 'user-4.png', status:1},
      {imageName: 'user-5.png', status:1},
      {imageName: 'user-6.png', status:1},
      {imageName: 'user-7.png', status:1},
      {imageName: 'user-8.png', status:1},
      {imageName: 'user-9.png', status:1},
      {imageName: 'user-10.png', status:1},
      {imageName: 'user-11.png', status:1},
      {imageName: 'user-12.png', status:1},
      {imageName: 'user-13.png', status:1},
      {imageName: 'user-14.png', status:1},
      {imageName: 'user-15.png', status:1},
      {imageName: 'user-16.png', status:1}
    ]);
    await knex.raw('SET FOREIGN_KEY_CHECKS = 1');
  };
  