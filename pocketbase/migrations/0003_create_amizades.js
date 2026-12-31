/* Amizade: convite por código. O par não pode ser criado por quem não é um
   dos dois lados — a regra de criação exige que o chamador seja o solicitante. */

migrate(
  (app) => {
    const collection = new Collection({
      name: 'amizades',
      type: 'base',
      listRule:
        "@request.auth.id != '' && (de = @request.auth.id || para = @request.auth.id)",
      viewRule:
        "@request.auth.id != '' && (de = @request.auth.id || para = @request.auth.id)",
      createRule:
        "@request.auth.id != '' && @request.body.de = @request.auth.id",
      updateRule:
        "@request.auth.id != '' && (de = @request.auth.id || para = @request.auth.id)",
      deleteRule:
        "@request.auth.id != '' && (de = @request.auth.id || para = @request.auth.id)",
      fields: [
        {
          name: 'de',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'para',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'status',
          type: 'select',
          values: ['pendente', 'aceita', 'recusada'],
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX idx_amizades_par ON amizades (de, para)',
        'CREATE INDEX idx_amizades_para_status ON amizades (para, status)',
      ],
    })
    app.save(collection)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('amizades'))
  },
)
