/* Ranking semanal: só o que pode ser visto por outra pessoa (apelido, inicial,
   XP e ofensiva). O progresso detalhado fica em `progresso`, fechado ao dono. */

migrate(
  (app) => {
    const collection = new Collection({
      name: 'ranking',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule:
        "@request.auth.id != '' && @request.body.user_id = @request.auth.id",
      updateRule: "@request.auth.id != '' && user_id = @request.auth.id",
      deleteRule: "@request.auth.id != '' && user_id = @request.auth.id",
      fields: [
        {
          name: 'user_id',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          cascadeDelete: true,
          maxSelect: 1,
        },
        { name: 'nome', type: 'text', max: 40 },
        { name: 'inicial', type: 'text', max: 2 },
        { name: 'semana', type: 'text', required: true, max: 20 },
        { name: 'xp_semana', type: 'number', onlyInt: true },
        { name: 'xp_total', type: 'number', onlyInt: true },
        { name: 'ofensiva', type: 'number', onlyInt: true },
        { name: 'codigo', type: 'text', max: 12 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX idx_ranking_user_semana ON ranking (user_id, semana)',
        'CREATE INDEX idx_ranking_semana_xp ON ranking (semana, xp_semana DESC)',
        'CREATE UNIQUE INDEX idx_ranking_codigo ON ranking (codigo)',
      ],
    })
    app.save(collection)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('ranking'))
  },
)
