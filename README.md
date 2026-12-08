# Foco — Backend

API REST para gerenciamento de tarefas, desenvolvida com **Node.js**, **Express 5** e **MongoDB/Mongoose**. O projeto oferece CRUD completo, filtros de busca e importação em massa de tarefas por arquivo CSV.

## Funcionalidades

- Criar, listar, atualizar e remover tarefas.
- Filtrar tarefas por título e descrição, com busca parcial e sem diferenciar maiúsculas de minúsculas.
- Filtrar tarefas pelo status de conclusão.
- Marcar uma tarefa como concluída.
- Importar até 1.000 tarefas de uma só vez por arquivo CSV.
- Validar os dados recebidos e retornar mensagens de erro claras.

## Tecnologias

- Node.js 20.19 ou superior
- Express 5
- MongoDB e Mongoose 9
- csv-parse
- Multer
- dotenv
- cors

## Pré-requisitos

- Node.js LTS instalado (versão 20.19 ou superior).
- npm instalado.
- Uma instância MongoDB local ou uma conta gratuita no MongoDB Atlas.

## Configuração do MongoDB Atlas

1. Acesse https://www.mongodb.com/atlas/database e crie uma conta gratuita.
2. Crie um cluster.
3. Em **Database Access**, crie um usuário e uma senha para o banco.
4. Em **Network Access**, permita o IP da máquina que executará a API. Para testes acadêmicos, liberar 0.0.0.0/0 facilita a conexão, mas é menos restritivo e não deve ser usado como configuração permanente em produção.
5. Clique em **Connect**, escolha a conexão por aplicação e copie a connection string.
6. Substitua o usuário, a senha e o nome do banco na URL.

Exemplo de formato:

    mongodb+srv://USUARIO:SENHA@cluster.exemplo.mongodb.net/foco?retryWrites=true&w=majority

Se a senha possuir caracteres especiais, use a versão codificada para URL.

## Como executar

1. Abra o terminal na pasta do projeto.
2. Instale as dependências:

    npm install

3. Crie um arquivo .env copiando o .env.example.
4. Preencha a variável MONGODB_URI com a URL do teu banco:

    PORT=3333
    MONGODB_URI=mongodb+srv://USUARIO:SENHA@cluster.exemplo.mongodb.net/foco?retryWrites=true&w=majority

5. Inicie o servidor em modo de desenvolvimento:

    npm run dev

Ou em modo normal:

    npm start

A API ficará disponível em http://localhost:3333. A rota /health informa se a conexão com o MongoDB está ativa.

## Rotas da API

URL base local: http://localhost:3333

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | /api/tasks | Lista todas as tarefas; aceita filtros |
| POST | /api/tasks | Cria uma tarefa |
| PUT | /api/tasks/:id | Atualiza uma tarefa |
| PATCH | /api/tasks/:id/complete | Marca uma tarefa como concluída |
| DELETE | /api/tasks/:id | Remove uma tarefa |
| POST | /api/tasks/import | Importa tarefas de um arquivo CSV |
| GET | /health | Verifica a API e a conexão com o banco |

### Criar tarefa

**POST** http://localhost:3333/api/tasks

Corpo JSON:

    {
      "title": "Estudar Node.js",
      "description": "Revisar rotas e middlewares",
      "priority": "high"
    }

Valores aceitos para priority: low, medium e high. O campo completed começa como false automaticamente.

### Listar e filtrar tarefas

**GET** http://localhost:3333/api/tasks

Os filtros podem ser combinados:

- title: procura parte do título.
- description: procura parte da descrição.
- completed: aceita true ou false.

Exemplos:

    GET /api/tasks?title=node
    GET /api/tasks?description=rotas
    GET /api/tasks?title=estudar&description=node&completed=false

### Atualizar tarefa

**PUT** http://localhost:3333/api/tasks/ID_DA_TAREFA

É possível enviar apenas os campos que serão alterados:

    {
      "title": "Estudar Express",
      "priority": "medium"
    }

### Marcar como concluída

**PATCH** http://localhost:3333/api/tasks/ID_DA_TAREFA/complete

Não precisa enviar corpo. A API atualiza completed para true e retorna a tarefa atualizada.

### Remover tarefa

**DELETE** http://localhost:3333/api/tasks/ID_DA_TAREFA

Não é necessário enviar corpo.

### Importar tarefas por CSV

**POST** http://localhost:3333/api/tasks/import

A requisição deve usar multipart/form-data, com o arquivo no campo **file**. O arquivo precisa ter extensão .csv e pode conter até 5 MB e 1.000 tarefas.

O cabeçalho deve possuir a coluna obrigatória title. As colunas description, priority e completed são opcionais.

Exemplo de arquivo:

    title,description,priority,completed
    "Estudar Node.js","Revisar rotas e middlewares",high,false
    "Organizar tarefas","Separar as atividades da semana",medium,true

Regras da importação:

- title: obrigatório, com até 90 caracteres.
- description: opcional, com até 300 caracteres.
- priority: opcional; aceita low, medium ou high. O padrão é medium.
- completed: opcional; aceita true/false, 1/0 ou sim/não. O padrão é false.
- Se alguma linha possuir dados inválidos, o arquivo é rejeitado e nenhuma tarefa é importada.
- O retorno informa a quantidade de tarefas importadas e apresenta os registros criados.

É possível testar com o arquivo de exemplo incluído em examples/tasks.csv:

    curl -X POST http://localhost:3333/api/tasks/import -F "file=@./examples/tasks.csv"

A biblioteca **csv-parse** interpreta o conteúdo CSV, enquanto **Multer** recebe o arquivo enviado na requisição.

## Estrutura do projeto

    foco-backend/
    ├── examples/
    │   └── tasks.csv
    ├── src/
    │   ├── middleware/
    │   │   ├── errorHandler.js
    │   │   └── upload.js
    │   ├── models/
    │   │   └── Task.js
    │   ├── routes/
    │   │   └── taskRoutes.js
    │   └── server.js
    ├── .env.example
    ├── .gitignore
    ├── package.json
    └── README.md

## Integração com o frontend

O frontend Foco consome os endpoints desta API. Para testar em um celular físico, inicie o servidor no computador e configure no arquivo de ambiente do frontend o IP local do computador, por exemplo http://192.168.0.15:3333/api.

## Segurança

O arquivo .env contém credenciais e não deve ser enviado ao GitHub. O .gitignore já impede o envio desse arquivo. Publique apenas o .env.example, sem senhas reais.
