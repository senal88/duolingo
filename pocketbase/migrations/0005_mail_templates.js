/* Templates de e-mail do PocketBase: redefinição de senha e verificação.
   Estavam vazios, então quem esquecia a senha não recebia nada. Aqui os
   templates ganham conteúdo em português e um link que abre a tela
   /redefinir do app. O envio (SMTP) é gerido pelo painel Skip Cloud. */

const ASSUNTO_RESET = 'Redefinir sua senha do Duolingo Smart'
const CORPO_RESET = `<div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #1f2937;">
  <h1 style="font-size: 20px; margin: 0 0 12px;">Redefinir sua senha</h1>
  <p style="font-size: 14px; line-height: 1.6; margin: 0 0 16px;">
    Recebemos um pedido para redefinir a senha da sua conta {APP_NAME}.
    Clique no botão abaixo para escolher uma nova senha:
  </p>
  <p style="margin: 0 0 16px;">
    <a href="{ACTION_URL}" style="display: inline-block; background: #58cc02; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 15px; padding: 12px 24px; border-radius: 8px;">Redefinir senha</a>
  </p>
  <p style="font-size: 13px; line-height: 1.6; margin: 0 0 8px;">
    Se o botão não funcionar, copie e cole este endereço no navegador:
  </p>
  <p style="font-size: 13px; word-break: break-all; margin: 0 0 16px;">
    <a href="{ACTION_URL}" style="color: #1cb0f6;">{ACTION_URL}</a>
  </p>
  <p style="font-size: 13px; line-height: 1.6; color: #6b7280; margin: 0;">
    Não pediu isso? Pode ignorar este e-mail: sua senha continua a mesma e
    sua conta segue funcionando normalmente.
  </p>
</div>`

const ASSUNTO_VERIFICACAO = 'Confirme seu e-mail no Duolingo Smart'
const CORPO_VERIFICACAO = `<div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #1f2937;">
  <h1 style="font-size: 20px; margin: 0 0 12px;">Confirme seu e-mail</h1>
  <p style="font-size: 14px; line-height: 1.6; margin: 0 0 16px;">
    Toque no botão abaixo para confirmar o e-mail da sua conta {APP_NAME}:
  </p>
  <p style="margin: 0 0 16px;">
    <a href="{ACTION_URL}" style="display: inline-block; background: #58cc02; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 15px; padding: 12px 24px; border-radius: 8px;">Confirmar e-mail</a>
  </p>
  <p style="font-size: 13px; line-height: 1.6; color: #6b7280; margin: 0;">
    Confirmar o e-mail é opcional: você já pode usar o app normalmente.
  </p>
</div>`

const ASSUNTO_TROCA = 'Confirme sua troca de e-mail no Duolingo Smart'
const CORPO_TROCA = `<div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #1f2937;">
  <h1 style="font-size: 20px; margin: 0 0 12px;">Confirmar novo e-mail</h1>
  <p style="font-size: 14px; line-height: 1.6; margin: 0 0 16px;">
    Toque no botão abaixo para confirmar o novo e-mail da sua conta {APP_NAME}:
  </p>
  <p style="margin: 0 0 16px;">
    <a href="{ACTION_URL}" style="display: inline-block; background: #58cc02; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 15px; padding: 12px 24px; border-radius: 8px;">Confirmar e-mail</a>
  </p>
  <p style="font-size: 13px; line-height: 1.6; color: #6b7280; margin: 0;">
    Não pediu isso? Pode ignorar este e-mail: seu e-mail atual continua valendo.
  </p>
</div>`

const aplicarTemplates = (col) => {
  // As opções da coleção de autenticação (incluídos os templates de e-mail)
  // só são acessíveis via serialização JSON: unmarshal aplica as chaves
  // promovidas do struct embutido collectionAuthOptions.
  unmarshal(
    {
      resetPasswordTemplate: { subject: ASSUNTO_RESET, body: CORPO_RESET },
      verificationTemplate: {
        subject: ASSUNTO_VERIFICACAO,
        body: CORPO_VERIFICACAO,
      },
      confirmEmailChangeTemplate: { subject: ASSUNTO_TROCA, body: CORPO_TROCA },
    },
    col,
  )
}

const limparTemplates = (col) => {
  unmarshal(
    {
      resetPasswordTemplate: { subject: '', body: '' },
      verificationTemplate: { subject: '', body: '' },
      confirmEmailChangeTemplate: { subject: '', body: '' },
    },
    col,
  )
}

migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('_pb_users_auth_')

    aplicarTemplates(col)

    // Nada muda nas regras: o cadastro continua livre (sem verificação de
    // e-mail) e a recuperação vale para qualquer conta — a migração 0004
    // já garante que o update é só do próprio dono, sem exigir e-mail
    // verificado em nenhum fluxo.

    app.save(col)
  },
  (app) => {
    const col = app.findCollectionByNameOrId('_pb_users_auth_')
    limparTemplates(col)
    app.save(col)
  },
)
