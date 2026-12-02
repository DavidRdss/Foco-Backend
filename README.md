# Foco — Backend

API REST do aplicativo **Foco**, um gerenciador de tarefas. A API foi desenvolvida com Node.js, Express 5 e Mongoose 9, utilizando MongoDB para armazenar os registros.

## Funcionalidades

CRUD completo da entidade `Task`:

- **Create:** cadastrar uma tarefa.
- **Read:** listar as tarefas.
- **Update:** editar título, descrição, prioridade e status de conclusão.
- **Delete:** excluir uma tarefa.

Cada registro possui título, descrição, prioridade, status de conclusão e datas de criação/atualização.

## Tecnologias

- Node.js
- Express 5
- MongoDB Atlas ou MongoDB local
- Mongoose 9
- dotenv
- cors

## Pré-requisitos

- Node.js LTS instalado (Node 20.19 ou superior).
- npm instalado.
- Uma instância MongoDB local ou uma conta gratuita no MongoDB Atlas.

## Como configurar o MongoDB Atlas

1. Acesse [MongoDB Atlas](https://www.mongodb.com/atlas/database) e crie uma conta gratuita.
2. Crie um cluster.
3. Em **Database Access**, crie um usuário e uma senha para o banco.
4. Em **Network Access**, permita o IP da máquina que executará a API. Para um projeto acadêmico, `0.0.0.0/0` facilita testes, mas é menos restritivo e não deve ser usado como configuração permanente em produção.
5. Clique em **Connect**, escolha a opção de conexão por aplicação e copie a connection string.
6. Substitua o usuário, a senha e o nome do banco na URL.

Exemplo de formato:

```text
mongodb+srv://USUARIO:SENHA@cluster.exemplo.mongodb.net/foco?retryWrites=true&w=majority
```

Se a senha tiver caracteres especiais, use a versão codificada para URL.

## Como executar

1. Abra o terminal nesta pasta.
2. Instale as dependências:

   ```bash
   npm install
   ```

3. Crie um arquivo `.env` copiando o `.env.example`.
4. Preencha a variável `MONGODB_URI` com a URL do teu banco:

   ```env
   PORT=3333
   MONGODB_URI=mongodb+srv://USUARIO:SENHA@cluster.exemplo.mongodb.net/foco?retryWrites=true&w=majority
   ```

5. Inicie o servidor em modo de desenvolvimento:

   ```bash
   npm run dev
   ```

   Ou em modo normal:

   ```bash
   npm start
   ```

Se tudo estiver correto, o terminal mostrará que o MongoDB foi conectado e que a API está disponível na porta `3333`.

## Rotas da API

Base URL local: `http://localhost:3333`

| Método | Rota | Descrição | Resposta esperada |
| --- | --- | --- | --- |
| GET | `/api/tasks` | Lista todas as tarefas | `200 OK` |
| POST | `/api/tasks` | Cria uma tarefa | `201 Created` |
| PUT | `/api/tasks/:id` | Atualiza uma tarefa | `200 OK` |
| DELETE | `/api/tasks/:id` | Exclui uma tarefa | `200 OK` |
| GET | `/health` | Verifica API e conexão com banco | `200 OK` |

### Exemplo de cadastro (POST)

URL: `http://localhost:3333/api/tasks`

Corpo JSON:

```json
{
  "title": "Estudar React Native",
  "description": "Revisar componentes e estados",
  "priority": "high"
}
```

Valores aceitos para `priority`: `low`, `medium` e `high`. O campo `completed` começa como `false` automaticamente.

### Exemplo de edição (PUT)

URL: `http://localhost:3333/api/tasks/ID_DA_TAREFA`

Corpo JSON:

```json
{
  "completed": true
}
```

### Exemplo de exclusão (DELETE)

URL: `http://localhost:3333/api/tasks/ID_DA_TAREFA`

Não é necessário enviar corpo.

## Estrutura do projeto

```text
foco-backend/
├── src/
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── models/
│   │   └── Task.js
│   ├── routes/
│   │   └── taskRoutes.js
│   └── server.js
├── .env.example
├── .gitignore
└── package.json
```

## Integração com o frontend

O frontend `foco-frontend` consome os endpoints desta API. Para testar em um celular físico, inicie o servidor no computador e configure no `.env` do frontend o IP local do computador, por exemplo `http://192.168.0.15:3333/api`.

## Segurança

O arquivo `.env` contém credenciais e não deve ser enviado ao GitHub. O `.gitignore` já impede o envio desse arquivo. Publique apenas o `.env.example`, sem senhas reais.
