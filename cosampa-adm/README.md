# COSAMPA · ADM

Avaliação e one-on-one da equipe administrativa de obras. HTML, CSS e JavaScript puro, com login e dados no Firebase.

| Arquivo | Para que serve |
|---|---|
| `index.html` | O app inteiro |
| `firestore.rules` | Regras de segurança: cada gestor só acessa os próprios dados |
| `firebase.json` | Configuração da publicação |
| `testes/regras.test.mjs` | Teste das regras no emulador |

# Como colocar no ar

Os nomes dos menus podem mudar um pouco no console do Firebase.

## 0. Antes de tudo: backup

No app antigo, em **cada aparelho** que tenha avaliações, abra **Config > Exportar backup** e guarde o arquivo.
Não limpe os dados do navegador antes de terminar o passo 7.

## 1. Criar o projeto

1. Abra https://console.firebase.google.com e clique em **Criar projeto**.
2. Dê um nome, por exemplo `cosampa-adm`. O Google Analytics pode ficar desligado.
3. Use um projeto só para este app. Publicar as regras dele em outro projeto substituiria as regras do outro app.

## 2. Ligar o login por e-mail e senha

1. Abra **Authentication > Vamos começar**.
2. Em **Método de login**, escolha **E-mail/senha**, ative a primeira opção e salve.
3. Em **Configurações > Ações do usuário**, desmarque a permissão de criar contas. Assim só você cadastra gestores.

## 3. Cadastrar os gestores

Em **Authentication > Usuários > Adicionar usuário**, informe o e-mail e uma senha provisória.
Depois o gestor usa **Esqueci a senha** no app para criar a própria senha.

Não apague e recrie a conta de um gestor: a conta nova tem outro código interno e não enxerga os dados da antiga.

## 4. Criar o banco

1. Abra **Firestore Database > Criar banco de dados**.
2. Escolha a edição **Standard** e o local `southamerica-east1` (São Paulo). O local não pode ser trocado depois.
3. Escolha o **modo de produção**.

## 5. Publicar as regras de segurança

1. Abra **Firestore Database > Regras**.
2. Apague o que estiver lá, cole todo o conteúdo de `firestore.rules` e clique em **Publicar**.

## 6. Pegar o firebaseConfig

1. Clique na engrenagem > **Configurações do projeto > Geral > Seus apps**.
2. Clique no ícone **</>** (Web), dê um nome e registre o app.
3. Copie o bloco `const firebaseConfig = { ... }`. Ele entra no `index.html`, no lugar de `const firebaseConfig=null;`.

O firebaseConfig não é segredo, porque todo site Firebase o expõe. Quem protege os dados são o login e as regras.
Nunca envie a ninguém o arquivo de **conta de serviço** (chave privada).

## 7. Publicar e migrar

Abra o terminal **dentro da pasta `cosampa-adm`** (na raiz do repositório, o comando publicaria o outro app) e rode um comando por vez:

```powershell
firebase login
```

```powershell
firebase deploy --only "hosting,firestore:rules" --project ID-DO-PROJETO
```

O endereço será `https://ID-DO-PROJETO.web.app`. Depois, em cada aparelho com dados antigos:

- **Endereço novo (caso normal):** entre com a conta do gestor e use **Config > Importar backup** com o arquivo do passo 0.
  O navegador guarda os dados por endereço, então o site novo não enxerga sozinho os do antigo.
- **Mesmo endereço de antes:** aparece o aviso **Dados salvos só neste aparelho**. Toque em **Enviar para a nuvem**.

Nos dois casos o app relê a nuvem, confere se todos os registros chegaram e mostra as quantidades.
Compare com os números da tela inicial do app antigo. Repetir a importação não duplica nada.

## Como funciona

- Cada gestor vê só os colaboradores e as avaliações da própria conta. Um colaborador avaliado por dois gestores é cadastrado nas duas contas.
- Quem administra o projeto no console do Firebase consegue ver todos os dados.
- Sem internet, com o app já aberto, o que for salvo fica na fila e sobe quando a conexão voltar.
- **Importar backup** soma ao que existe, sem apagar. Antes, ele substituía tudo.
- **Sair** apaga do aparelho a cópia dos dados da nuvem. Os dados da versão antiga continuam no navegador.
