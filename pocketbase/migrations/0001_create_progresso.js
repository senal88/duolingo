/* Progresso do jogador: um registro por conta, com o estado completo em JSON
   e os números que o app consulta fora do JSON replicados em colunas. */

migrate(
  (app) => {
    const collection = new Collection({
      name: 'progresso',
      type: 'base',
      listRule: "@request.auth.id != '' && user_id = @request.auth.id",
      viewRule: "@request.auth.id != '' && user_id = @request.auth.id",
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
        { name: 'estado', type: 'json', maxSize: 3000000 },
        { name: 'versao', type: 'number', onlyInt: true },
        { name: 'xp', type: 'number', onlyInt: true },
        { name: 'ofensiva', type: 'number', onlyInt: true },
        { name: 'origem', type: 'text', max: 40 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX idx_progresso_user ON progresso (user_id)',
      ],
    })
    app.save(collection)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('progresso'))
  },
)
