// Each user can drag projects into their own order on the home page. The order
// is a list of project ids; projects missing from it come after, in the default
// order. It's a personal field, so only its owner sees or changes it.
exports.up = async (knex) => {
  await knex.schema.alterTable('user_account', (table) => {
    table.jsonb('custom_project_order');
  });
};

exports.down = async (knex) => {
  await knex.schema.alterTable('user_account', (table) => {
    table.dropColumn('custom_project_order');
  });
};
