# Meus apps

Este repositório guarda dois apps independentes. Cada um tem o próprio projeto no Firebase, as próprias regras e a própria publicação.

| App | O que faz | Onde está o código | Endereço |
|---|---|---|---|
| **Rota 2027** (Controle de Viagens) | Viagens, consumo e gastos de combustível, e painel de vida | [`public/`](public) | https://controle-de-viagens-jl.web.app |
| **COSAMPA · ADM** | Avaliação e one-on-one da equipe administrativa de obras | [`cosampa-adm/`](cosampa-adm) | ainda não publicado |

## Rota 2027 (Controle de Viagens)

| Arquivo | Para que serve |
|---|---|
| `public/index.html` | App de viagens |
| `public/painel.html` | Painel de Vida |
| `public/nuvem.js`, `public/painel-nuvem.js` | Login com Google e sincronização |
| `public/sw.js` | Funcionamento sem internet |
| `firebase.json`, `.firebaserc`, `firestore.rules` | Publicação e regras de segurança **deste app** |
| `index.html`, `sw.js` (na raiz) | Página do endereço antigo (GitHub Pages), que leva a pessoa e os dados para o endereço novo. Não apagar nem mover |

Para publicar, rode `firebase deploy` **na raiz** do repositório.

## COSAMPA · ADM

Tudo fica dentro de [`cosampa-adm/`](cosampa-adm), com um guia próprio de configuração.

Para publicar, rode o `firebase deploy` **de dentro da pasta `cosampa-adm`**. Na raiz, o comando publicaria o Rota 2027 no lugar dele.

## Cuidado

O repositório é público. Não envie para cá backups (`.json` exportado dos apps), chaves de conta de serviço nem dados de colaboradores.
