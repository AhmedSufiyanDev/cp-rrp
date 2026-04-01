// exports.up = async function (knex) {
//    return Promise.all([
//       await knex.schema.createTable('users', function (table) {
//          table.increments('id').primary()
//          table.text('email')
//          table.text('password')
//          table.text('name')
//          table.text('mobile')
//          table.text('avatar')
//          table.text('token')
//          table.text('address')
//          table.text('role') //Admin 1, CP_Manager 2, CP 3, Finance 4, Commercial_Team 5, Media_Team 6'
//          table.text('status')
//          table.timestamps()
//       }),
//       await knex.schema.createTable('reference', function (table) {
//          table.increments('id').primary()
//          table.text('name')
//          table.text('email')
//          table.text('address')
//          table.timestamps()
//       }),
//       await knex.schema.createTable('cp_profile', function (table) {
//          table.increments('id').primary()
//          table.text('provider_name', 50).nullable()
//          table.text('comp_alias', 50).nullable()
//          table.text('comp_address').nullable()
//          table.text('comp_address_2').nullable()
//          table.text('comp_phone', 20).nullable()
//          table.text('ceo_email', 50).nullable()
//          table.text('poc1_name', 50).nullable()
//          table.text('poc1_address').nullable()
//          table.text('poc1_mob1_no', 20).nullable()
//          table.text('poc1_mob2_no', 20).nullable()
//          table.text('poc1_email', 50).nullable()
//          table.text('poc2_name', 50).nullable()
//          table.text('poc2_address').nullable()
//          table.text('poc2_mob1_no', 20).nullable()
//          table.text('poc2_mob2_no', 20).nullable()
//          table.text('poc2_email', 50).nullable()
//          table.text('description').nullable()
//          table.text('reference_id').nullable()
//          table.text('user_id').nullable()
//          table.text('manager_id').nullable()
//          table.integer('status').default(1) //0=No, 1=Yes
//          table.text('created_by').nullable()
//          table.timestamps()
//       }),
//    ])
// }

// exports.down = function (knex) {
//    return Promise.all([
//   //   knex.schema.dropTable('users'),
//     // knex.schema.dropTable('reference'),
//     // knex.schema.dropTable('cp_profile'),
//    ])
// }
