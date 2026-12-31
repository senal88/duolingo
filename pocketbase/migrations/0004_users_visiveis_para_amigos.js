/* O convite de amigo precisa mostrar o nome de quem convidou. A coleção
   `users` nasce fechada, então o `expand` volta vazio. Aqui abre-se apenas
   nome e id para contas autenticadas — e-mail continua privado. */

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    users.listRule = "@request.auth.id != ''"
    users.viewRule = "@request.auth.id != ''"
    // O update continua restrito ao próprio dono, sem tocar em campos de permissão.
    users.updateRule = 'id = @request.auth.id'
    app.save(users)
  },
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    users.listRule = null
    users.viewRule = null
    app.save(users)
  },
)
