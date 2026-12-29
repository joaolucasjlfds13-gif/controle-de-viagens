# COSAMPA · ADM

Avaliação e one-on-one da equipe administrativa de obras. HTML, CSS e JavaScript puro, com login e dados no Firebase.

| Arquivo | Para que serve |
|---|---|
| `index.html` | O app inteiro |
| `manifest.webmanifest`, `icons/` | Instalação no celular e no computador |
| `firestore.rules` | Regras de segurança: cada gestor só acessa os próprios dados |
| `firebase.json` | Configuração da publicação |
| `testes/regras.test.mjs` | Teste das regras no emulador |

# No ar

O app está em https://cosampa-adm-jl.web.app, no projeto Firebase `cosampa-adm-jl`:

- login por e-mail e senha, com o cadastro aberto desligado;
- banco Firestore em São Paulo (`southamerica-east1`);
- regras de `firestore.rules` publicadas.

## Cadastrar um gestor

1. Abra [Authentication > Usuários](https://console.firebase.google.com/project/cosampa-adm-jl/authentication/users) e clique em **Adicionar usuário**.
2. Informe o e-mail e uma senha provisória.
3. O gestor abre o app, digita o e-mail e toca em **Esqueci a senha** para criar a própria.

Não apague e recrie a conta de um gestor: a conta nova tem outro código interno e não enxerga os dados da antiga.

## Trazer os dados da versão antiga

O navegador guarda os dados por endereço, então o site novo não enxerga sozinho os do antigo.

1. No app antigo, em cada aparelho com avaliações, use **Config > Exportar backup**.
2. No app novo, entre com a conta do gestor e use **Config > Importar backup**.
3. Compare as quantidades com as do app antigo antes de limpar qualquer coisa. Repetir a importação não duplica nada.

O app relê a nuvem e só confirma se todos os registros chegaram.

## Publicar uma mudança

**Dentro da pasta `cosampa-adm`** (na raiz do repositório, o comando publicaria o outro app):

```powershell
firebase deploy
```

## Como funciona

- Cada gestor vê só os colaboradores e as avaliações da própria conta. Um colaborador avaliado por dois gestores é cadastrado nas duas contas.
- Quem administra o projeto no console do Firebase consegue ver todos os dados.
- Sem internet, com o app já aberto, o que for salvo fica na fila e sobe quando a conexão voltar.
- **Importar backup** soma ao que existe, sem apagar. Antes, ele substituía tudo.
- **Sair** apaga do aparelho a cópia dos dados da nuvem. Os dados da versão antiga continuam no navegador.
