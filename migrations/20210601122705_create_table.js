exports.up = async function (knex) {
   return Promise.all([
     /* await knex.schema.createTable('users', function (table) {
         table.increments('id').primary()
         table.text('email')
         table.text('password')
         table.text('name')
         table.text('mobile')
         table.text('avatar')
         table.text('token')
         table.text('address')
         table.text('role') //CP_Manager, Finance, Commercial_Team, Media_Team,CP, Admin
         table.text('status')
         table.text('verificationKey')
      }),
      await knex.schema.createTable('reference', function (table) {
         table.increments('id').primary()
         table.text('name')
         table.text('email')
         table.text('address')
         table.timestamps()
      }),
      await knex.schema.createTable('cp_profile', function (table) {
         table.increments('id').primary()
         table.text('provider_name', 50).nullable()
         table.text('comp_alias', 50).nullable()
         table.text('comp_address').nullable()
         table.text('comp_address2').nullable()
         table.text('comp_phone', 20).nullable()
         table.text('ceo_email', 50).nullable()
         table.text('poc1_name', 50).nullable()
         table.text('poc1_address').nullable()
         table.text('poc1_mobile1', 20).nullable()
         table.text('poc1_mobile2', 20).nullable()
         table.text('poc1_email', 50).nullable()
         table.text('poc2_name', 50).nullable()
         table.text('poc2_address').nullable()
         table.text('poc2_mobile1', 20).nullable()
         table.text('poc2_mobile2', 20).nullable()
         table.text('poc2_email', 50).nullable()
         table.text('description').nullable()
         table.text('reference_id').nullable()
         table.text('user_id').nullable()
         table.text('manager_id').nullable()
         table.integer('status').default(1) //0=No, 1=Yes
         table.text('created_by').nullable()
         table.timestamps()
      }),
      await knex.schema.createTable('contract', function (table) {
         table.increments('id').primary()
         table.text('start_date', 50).nullable()
         table.text('end_date', 50).nullable()
         table.integer('sub_license').default('0')//.comment('1=Yes, 2=No')
         table.text('cont_sig_doc', 50).nullable()
         table.text('rights_letter_doc', 50).nullable()
         table.text('bank_name', 50).nullable()
         table.text('account_title', 50).nullable()
         table.text('account_no', 50).nullable()
         table.text('iban', 50).nullable()
         table.text('branch_code', 50).nullable()
         table.text('branch_address', 50).nullable()
         table.text('swift_code', 50).nullable()
         table.text('cont_dep_platforms', 50).nullable()
         table.text('description').nullable()
         table.integer('cp_profile_id').nullable()
         table.integer('status').default('1') // .comment('0=No, 1=Yes')
         table.integer('created_by').nullable()
         table.timestamps()
      }),

      await knex.schema.createTable('cp_service', function (table) {
         table.increments('id').primary()
         table.text('cp_profile_id').nullable()
         table.text('service_id').nullable()
         table.float('rv_revenue_share', 10, 2).nullable()
         table.float('cp_revenue_share', 10, 2).nullable()
         table.float('ref_revenue_share', 10, 2).nullable()
         table.float('bad_debts', 10, 2).nullable()
         table.integer('status').default('1') // .comment('0=No, 1=Yes')
         table.integer('created_by').nullable()
         table.timestamps()
      }),

      await knex.schema.createTable('contract_region', function (table) {
         table.increments('id').primary()
         table.integer('rights_type').default('1') //.comment('1=Exclusive, 2=Non-Exclusive')
         table.integer('contract_id').nullable()
         table.integer('region_id').nullable()
         table.integer('status').default('1') //.comment('0=No, 1=Yes')
         table.integer('created_by').nullable()
         table.timestamps()
      }),
      await knex.schema.createTable('renewal', function (table) {
         table.increments('id').primary()
         table.text('document', 50).nullable()
         table.integer('contract_id').nullable()
         table.integer('status').default('1') //.comment('0=No, 1=Yes')
         table.integer('created_by').nullable()
         table.timestamps()
      }),

      await knex.schema.createTable('service', function (table) {
         table.increments('id').primary()
         table.text('title', 50).nullable()
         table.integer('type').default('1') //.comment('1=RV, 2=Third Party')
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      await knex.schema.createTable('region', function (table) {
         table.increments('id').primary()
         table.text('title', 50).nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      */
     /*
      await knex.schema.createTable('cons_report', function (table) {
         table.increments('id').primary()
         table.text('total_duration', 20).nullable()
         table.text('total_revenue', 50).nullable() //Total / jazzstream revenue
         table.text('rt_revenue', 50).nullable() //Sharable / Waridstream revenue
         table.text('op_revenue', 50).nullable() //Total shareable / non MG
         table.text('shareable_revenue', 50).nullable() //Jazz shareable revenue / MG
         table.text('revenue5', 50).nullable() //Warid shareable revenue / NA
         table.text('bad_debt', 20).nullable() 
         table.text('digital_spend', 20).nullable() 
         table.text('total_stream', 50).nullable() //Total Streams Download
         table.text('total_duration', 50).nullable() //Total duration Download
         table.text('total_paid_stream', 50).nullable() //Total paid stream download
         table.text('total_paid_duration', 50).nullable() //Total Paid duration download
         table.text('free_stream', 50).nullable() //Sum total paid download
         table.text('mg_total', 20).nullable() //MG
         table.text('non_mg_total', 20).nullable() //Non-MG
         table.text('na_total', 20).nullable() //NA
         table.json('digital_spend_raw', 20).nullable() //NA
         table.text('date', 50).nullable()
         table.integer('service_id', 50).nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      await knex.schema.createTable('cons_report_data', function (table) {
         table.increments('id').primary()
         table.text('is_mg', 50).nullable() //0 = not defined, 1 = yes, 0 = no
         table.text('col1_count', 20).nullable()
         table.text('col1_count_par', 20).nullable()
         table.text('col2_count', 20).nullable()
         table.text('col2_count_par', 20).nullable()
         table.text('revenue1', 50).nullable() //Gross / Label revenue
         table.text('revenue2', 50).nullable() //Topline revenue / Label share
         table.text('revenue3', 50).nullable() //Label revenue
         table.integer('cons_report_id').nullable()
         table.integer('label_id').nullable()
         table.integer('parent_label_id').nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      await knex.schema.createTable('parent_label', function (table) {
         table.increments('id').primary()
         table.text('title', 50).nullable()
         table.integer('label_id').nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      await knex.schema.createTable('label', function (table) {
         table.increments('id').primary()
         table.text('title', 50).nullable()
         table.integer('parent_label_id').nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      await knex.schema.createTable('label_service', function (table) {
         table.increments('id').primary()
         table.integer('label_id').nullable()
         table.integer('service_id').nullable()
         table.integer('parent_label_id').nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      await knex.schema.createTable('invoice_label_service', function (table) {
         table.increments('id').primary()
         table.integer('label_service_id').nullable()
         table.integer('invoice_id').nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      await knex.schema.createTable('invoice', function (table) {
         table.increments('id').primary()
         table.text('paid_on', 50).nullable()
         table.text('deposit_slip', 50).nullable()
         table.text('payment_rel', 20).nullable() // 0 / 1
         table.integer('status').default('0') //0 =  To be received, 1 = To be Paid, 2 = Paid
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),


      await knex.schema.createTable('content', function (table) {
         table.increments('id').primary()
         table.text('content_id', 50).nullable() 
         table.text('title', 50).nullable()
         table.integer('type').nullable() //1 = Full Track, 2 = Video, 3 = Movie, 4 = Season
         table.integer('sub_category_id').nullable()
         table.integer('category_id').nullable()
         table.integer('label_id').nullable()
         table.integer('track_id').nullable()
         table.integer('album_id').nullable()
         table.integer('service_id').nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      await knex.schema.createTable('content_singer', function (table) {
         table.increments('id').primary()
         table.integer('content_id').nullable()
         table.integer('singer_id').nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      await knex.schema.createTable('singer', function (table) {
         table.increments('id').primary()
         table.text('title', 50).nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      // await knex.schema.createTable('cont_report_data', function (table) {
      //    table.increments('id').primary()
      //    table.text('streams', 50).nullable()
      //    table.text('duration', 50).nullable()
      //    table.text('downloads', 50).nullable()
      //    table.text('cont_report_id', 50).nullable()
      //    table.integer('content_id').nullable()
      //    table.integer('status').default('1')
      //    // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
      //    // table.integer('created_by').nullable();
      //    table.timestamps();
      // }),
      await knex.schema.createTable('cont_report', function (table) {
         table.increments('id').primary()
         table.text('streams', 50).nullable()
         table.text('duration', 50).nullable()
         table.text('downloads', 50).nullable()
         table.integer('content_id').nullable()
         table.text('total', 50).nullable()
         table.text('date', 50).nullable()
         table.integer('service_id').nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      await knex.schema.createTable('category', function (table) {
         table.increments('id').primary()
         table.text('title', 50).nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      await knex.schema.createTable('sub_category', function (table) {
         table.increments('id').primary()
         table.text('title', 50).nullable()
         table.integer('category_id').nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),

      await knex.schema.createTable('album', function (table) {
         table.increments('id').primary()
         table.text('title', 50).nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
      await knex.schema.createTable('track', function (table) {
         table.increments('id').primary()
         table.text('title', 50).nullable()
         table.integer('album_id').nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }), */
      await knex.schema.createTable('cons_report_data', function (table) {
         table.increments('id').primary()
         table.text('is_mg', 50).nullable() //0 = not defined, 1 = yes, 0 = no
         table.text('col1_count', 20).nullable()
         table.text('col1_count_par', 20).nullable()
         table.text('col2_count', 20).nullable()
         table.text('col2_count_par', 20).nullable()
         table.text('revenue1', 50).nullable() //Gross / Label revenue
         table.text('revenue2', 50).nullable() //Topline revenue / Label share
         table.text('revenue3', 50).nullable() //Label revenue
         table.integer('cons_report_id').nullable()
         table.integer('label_id').nullable()
         table.integer('parent_label_id').nullable()
         table.integer('status').default('1')
         // table.tinyInteger('status').default('1').comment('0=No, 1=Yes');
         // table.integer('created_by').nullable();
         table.timestamps();
      }),
   ])
}

exports.down = function (knex) {
   return Promise.all([
      //  knex.schema.dropTable('users'),
      //  knex.schema.dropTable('reference'),
      // knex.schema.dropTable('cp_profile'),
   ])
}
