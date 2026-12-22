# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## API e autenticação

O frontend usa `POST /api/v1/auth/login` para entrar e `GET /api/v1/auth/me` para
restaurar uma sessão. O token Bearer é anexado automaticamente às chamadas da API;
uma resposta `401` encerra a sessão e limpa os dados em cache.

O primeiro Admin é provisionado pelo comando local interativo documentado no
README do backend. Não existe cadastro público para primeiro acesso.

Por padrão, a URL da API é derivada do host atual e usa a porta `8080`. Acesse o
frontend pelo subdomínio da loja, por exemplo
`http://kingcell.localhost:5173`, para que a API identifique o tenant correto.
`VITE_API_URL` pode ser configurada quando a API estiver em outro endereço.

As rotas e ações da interface respeitam os papéis `ADMIN`, `ATTENDANT` e
`TECHNICIAN`; o backend continua sendo a autoridade final de permissão. A tela
`/users`, exclusiva para Admin, cria, edita, ativa, desativa e exclui
permanentemente contas da equipe. A exclusão permanente exige confirmação.
