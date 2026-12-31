# Novo Lar - Documentação da API REST

[← Voltar ao README principal](../README.md)

A API REST do projeto Novo Lar foi desenvolvida em Laravel
no âmbito da unidade curricular de Programação Web (Back-End)
e reutilizada no projeto de Programação Web (Front-End).

A API permite gerir animais, adotantes, funcionários,
candidaturas de adoção e relatórios.

A autenticação é realizada através do Laravel Sanctum,
com controlo de acesso de acordo com o tipo de utilizador.

## Ambiente de produção

| Componente | Configuração |
|---|---|
| Framework | Laravel 13 |
| Linguagem | PHP 8.5 |
| Base de dados | SQLite |
| Autenticação | Laravel Sanctum |
| Alojamento | Alwaysdata |
| Comunicação | HTTPS e JSON |

### Endereços

- [Estado do servidor](https://novolar-api.alwaysdata.net/up)
- [Listagem de animais](https://novolar-api.alwaysdata.net/api/animals)
- [Exemplo de detalhe de um animal](https://novolar-api.alwaysdata.net/api/animals/1)

As instruções de criação do projeto, modelos, migrations
e controladores documentam o desenvolvimento original da API.

Para executar uma cópia existente do repositório,
consultar as instruções de instalação do README principal.

## **Tabela de Conteúdos**

1. [Instalação e Configuração](#1-instalação-e-configuração)
2. [Como executar o projeto](#2-como-executar-o-projeto)
3. [Estrutura da Base de Dados (Migrações)](#3-estrutura-da-base-de-dados-migrações)  
4. [Camada de Modelos (Models)](#4-camada-de-modelos-models)  
5. [Respostas Padronizadas (Helper)](#5-respostas-padronizadas-helper)  
6. [Alimentação da Base de Dados (Seeders)](#6-alimentação-da-base-de-dados-seeders)  
7. [Segurança e Controlo de Acesso (Middlewares RBAC)](#7-segurança-e-controlo-de-acesso-middlewares-rbac)  
8. [Controladores (Controllers)](#8-controladores-controllers)  
9. [Rotas da Aplicação (routes/api.php)](#9-rotas-da-aplicação-routesapiphp)  
10. [Modelação e Arquitetura (Diagrama ER)](#10-modelação-e-arquitetura)  
11. [Referência Completa de Endpoints](#11-referência-completa-de-endpoints)
12. [Regras de negócio das candidaturas](#12-regras-de-negócio-das-candidaturas)
13. [Filtros e paginação de animais](#13-filtros-e-paginação-de-animais)
14. [Estado da publicação](#14-estado-da-publicação)

## Estrutura do projeto

```text
animal-adoption-api/
├── app/
│   ├── Http/
│   │   ├── Controllers/   # Lógica de negócio
│   │   ├── Middleware/    # Controlo de acesso
│   │   ├── Resources/     # Formatação dos dados JSON
│   │   └── Responses/     # Padronização das respostas
│   └── Models/            # Modelos e relações Eloquent
├── bootstrap/             # Configuração da aplicação
├── config/                # Configurações do Laravel
├── database/
│   ├── migrations/        # Estrutura da base de dados
│   └── seeders/           # Dados de demonstração
├── public/                # Ponto de entrada da aplicação
├── routes/
│   └── api.php            # Definição dos endpoints
├── storage/               # Armazenamento e registos
├── artisan                # Interface de comandos Laravel
├── composer.json          # Dependências do backend
└── .env.example           # Exemplo de configuração
```

## **1. Instalação e Configuração**

### **Criar o projeto Laravel**
```bash
composer create-project laravel/laravel animal-adoption-api
cd animal-adoption-api
```
### **Garantir que o ficheiro SQLite existe**
```bash
New-Item -ItemType File -Path "database/database.sqlite" -Force
```
### **Verificar se foi criado com sucesso:**
```bash
ls database
```
### **Instalar e configurar o Sanctum**
```bash
composer require laravel/sanctum
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
```
### **Configurar Variáveis de Ambiente e Autenticação**

#### **Atualizar o ficheiro .env**
Para garantir a portabilidade e facilidade de teste do projeto, configuramos a aplicação para utilizar SQLite. Certifica-te de que o ficheiro database/database.sqlite existe e atualiza o .env com as seguintes definições:
```bash
DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite
SESSION_DRIVER=file
```
#### **Gerar chave da aplicação**
```bash
php artisan key:generate
```
#### **Configurar o Sanctum para Múltiplos Models (config/auth.php)**
Para suportar o sistema de autenticação de Adopter e Staff de forma isolada, foram implementados Guards e Providers específicos no config/auth.php.

Esta arquitetura permite que a API valide credenciais de forma independente para cada perfil através do Laravel Sanctum. Desta forma, o controlo de acesso é executado ao nível da camada de autenticação, restringindo rotas administrativas (staff) ou de utilizador (adopter) de forma segura, garantindo que a separação de responsabilidades e a integridade do sistema sejam mantidas desde a entrada da requisição.

## **2. Como executar o projeto**
Para configurar e testar esta API localmente, segue estes passos:

Instalar dependências:
```bash
composer install
```
Configurar o ambiente:
Copia o ficheiro .env.example para .env.

Gera a chave da aplicação:
```bash
php artisan key:generate
```
Executar as migrations existentes:

```bash
php artisan migrate
```
Numa base de dados local nova e vazia, inserir os animais
de demonstração:
```bash
php artisan db:seed --class=AnimalSeeder
```
> **Atenção:** executar o AnimalSeeder apenas quando a tabela
> de animais estiver vazia, para evitar registos duplicados.
> Comandos destrutivos de recriação da base de dados devem
> ser utilizados apenas em ambientes locais descartáveis,
> quando existir intenção de eliminar os dados existentes.

Iniciar o servidor:
```bash
php artisan serve
```
## **3. Estrutura da Base de Dados (Migrações)**

### **Criar as Migrações**
```bash
php artisan make:migration create_animals_table
php artisan make:migration create_adopters_table
php artisan make:migration create_staff_table
php artisan make:migration create_applications_table
```
#### **Migração de Animais (database/migrations/xxxx_create_animals_table.php)**
Esta tabela centraliza as informações sobre os animais disponíveis para adoção.

    Configuração: Utiliza enum para o campo status, garantindo que o animal só possa estar em estados controlados (available, unavailable, adopted).

    Destaque: A inclusão do softDeletes() é crucial aqui, permitindo que, se um registo for apagado por engano, seja possível recuperá-lo, preservando o histórico da base de dados.

#### **Migração de Adotantes (database/migrations/xxxx_create_adopters_table.php)**
Representa os utilizadores finais (adotantes) que interagem com o sistema.

    Configuração: O campo email possui a restrição unique(), prevenindo o registo duplicado de utilizadores.

    Flexibilidade: O campo phone é opcional (nullable), permitindo que o perfil seja criado apenas com o essencial, sendo completado posteriormente pelo utilizador.


#### Migração de Staff (`database/migrations/xxxx_create_staff_table.php`)
Dedicada à equipa administrativa que gere o sistema.

    Configuração: Segue o mesmo padrão de segurança dos adotantes, com autenticação própria.

    Objetivo: Esta separação de tabelas (adopters vs staff) permite que o sistema gerencie permissões distintas através do sistema de guards do Laravel.

#### Migração de Candidaturas (`database/migrations/xxxx_create_applications_table.php`)
Esta tabela é uma tabela pivô com atributos, que liga o Adopter ao Animal.

    Integridade: Utiliza foreignId com constrained() e onDelete('cascade'). Isso garante que, se um animal ou um adotante for removido do sistema, as suas candidaturas associadas sejam limpas automaticamente, evitando registos "órfãos".

    Controlo de Fluxo: O campo status gere todo o ciclo de vida da candidatura, enquanto o campo rejection_reason oferece transparência ao adotante caso a sua tentativa seja negada.


#### **Executar todas as migrações**
```bash
php artisan migrate
```
## **4. Camada de Modelos (Models)**

### **Criar os Modelos**
```bash
php artisan make:model Animal  
php artisan make:model Adopter  
php artisan make:model Staff  
php artisan make:model Application
```
#### **Modelo de Animais (app/Models/Animal.php)**
Representa a entidade central da aplicação.

    Função: Armazena os dados dos animais e o seu estado de adoção (available, unavailable, adopted).

    Relações: Possui uma relação de um-para-muitos (hasMany) com Application, permitindo que um animal tenha múltiplas candidaturas associadas.

#### **Modelo de Adotantes (app/Models/Adopter.php) e Staff (app/Models/Staff.php)**
São os modelos responsáveis pela autenticação no sistema.

    Configuração: Ambos estendem Authenticatable e utilizam HasApiTokens (Laravel Sanctum), permitindo a emissão de tokens de API para autenticação stateless.

    Segurança: O campo password está incluído no array $hidden, garantindo que a palavra-passe nunca seja exposta em respostas JSON da API.

#### **Modelo de Candidaturas (app/Models/Application.php)**
O modelo que estabelece a ponte entre o adotante e o animal.

    Função: Regista o interesse de um adotante num animal.

    Relações: Utiliza relações belongsTo tanto para Animal quanto para Adopter, permitindo aceder facilmente aos detalhes de quem se candidatou e a qual animal.

## **5. Respostas Padronizadas (Helper)**

### **Criar Classe Helper de Resposta (app/Http/Responses/ApiResponse.php)**
Para assegurar a consistência e previsibilidade da API, foi implementada uma classe estática ApiResponse. Esta classe garante que todas as respostas seguem o mesmo contrato de dados, simplificando o tratamento de erros no cliente.

Estrutura de resposta:
*Sucesso (200 OK / 201 Created):*
    JSON
    {
    "data": { ... },
    "meta": { ... },
    "errors": null
    }  
*Erro (4xx / 5xx):*
    JSON
    {
    "data": null,
    "meta": null,
    "errors": { "message": "Descrição do erro" }
    }

### **Camada de Apresentação (API Resources)**
```bash
php artisan make:resource ApplicationsResource
php artisan make:resource AnimalResource
```
Para garantir que a API é eficiente e segura, utilizamos os *Laravel API Resources*. Esta camada atua como um intermediário entre os Modelos e a resposta JSON final.

    Abstração: O cliente da API não conhece a estrutura real da base de dados, apenas o contrato definido nos Resources.

    Ocultação de Dados: Campos sensíveis (como password, deleted_at, ou chaves internas) são automaticamente filtrados, prevenindo fugas de dados (Data Exposure).

    Transformação: Permite formatar dados complexos (como converter datas para Y-m-d ou incluir apenas campos específicos de entidades relacionadas, como o breed do animal dentro da candidatura).

## **6. Alimentação da Base de Dados (Seeders)**

### **Criar os Seeders**
```bash
php artisan make:seeder AnimalSeeder  
php artisan make:seeder AdopterSeeder  
php artisan make:seeder StaffSeeder  
php artisan make:seeder ApplicationSeeder
```
Para facilitar a demonstração e os testes, criamos Seeders que preenchem a base de dados com um conjunto de dados iniciais. Isto permite verificar imediatamente:

    Autenticação: Contas de Staff e Adopter pré-criadas.

    Estado de Adoção: Animais em diferentes estados (available, adopted, etc.).

    Processos de Negócio: Candidaturas (applications) em vários estágios (submitted, approved, rejected), incluindo motivos de rejeição.

#### **Executar migrações e popular base de dados:**
    Executar as migrations existentes:
```bash
php artisan migrate
```
Numa base de dados local nova e vazia, inserir os animais
de demonstração:
```bash
php artisan db:seed --class=AnimalSeeder
```
> **Atenção:** executar o AnimalSeeder apenas quando a tabela
> de animais estiver vazia, para evitar registos duplicados.
> Comandos destrutivos de recriação da base de dados devem
> ser utilizados apenas em ambientes locais descartáveis,
> quando existir intenção de eliminar os dados existentes.

## **7. Segurança e Controlo de Acesso (Middlewares RBAC)**
    Para garantir que apenas os utilizadores com o perfil correto possam aceder a determinadas rotas (ex: apenas Staff pode criar animais), implementamos filtros de middleware personalizados.

### **Criar Filtros de Controlo de Acesso**
```bash
php artisan make:middleware IsStaff  
php artisan make:middleware IsAdopter
```
#### **Middleware Staff (app/Http/Middleware/IsStaff.php) e Adotante (app/Http/Middleware/IsAdopter.php)**
Os Middlewares IsStaff e IsAdopter atuam como "porteiros" da API. Eles verificam a instância do utilizador autenticado ($request->user()) antes de permitir que a requisição chegue ao controlador.

    IsStaff: Restringe o acesso a rotas administrativas (ex: criação de novos funcionários, relatórios e gestão de estatutos de candidatura).

    IsAdopter: Restringe o acesso a rotas exclusivas do utilizador final (ex: submissão de candidaturas).

#### **Registar os Aliases (bootstrap/app.php)**
O registo foi efetuado no ficheiro bootstrap/app.php através da definição de aliases, permitindo que sejam aplicados de forma limpa nas rotas da API.

## **8. Controladores (Controllers)**
A lógica de negócio foi organizada de forma modular, com cada controlador a responder por um domínio específico da aplicação, garantindo a separação de responsabilidades.

### **Criar controllers**
```bash
php artisan make:controller AuthController
php artisan make:controller AnimalController
php artisan make:controller ApplicationController
php artisan make:controller AnimalApplicationController
php artisan make:controller ReportController
php artisan make:controller StaffController
```
#### **Controlador de Autenticação (app/Http/Controllers/AuthController.php)**
Implementação de um fluxo unificado de autenticação que suporta múltiplos guards (adopter e staff), utilizando *instanceof* para identificação de tipos de forma segura.
**Boas Práticas Implementadas:**
    Prevenção de Problema N+1: Utilização de $query->with(['animal', 'adopter']) para otimizar o carregamento de relações.

    Segurança de Acesso: Verificação de permissões e regras de negócio diretamente nos métodos de criação e atualização.

    Padronização: Todos os controladores utilizam a classe ApiResponse para garantir que o formato JSON de saída seja sempre previsível.

#### Controlador de Animais (`app/Http/Controllers/AnimalController.php`)

O controlador separa a consulta pública da consulta administrativa.

A listagem pública apresenta exclusivamente animais com o estado
`available`. Os animais indisponíveis e adotados também ficam
inacessíveis através da consulta pública individual.

As rotas administrativas permitem consultar animais de todos
os estados, mediante autenticação de um funcionário.

| Método | Responsabilidade |
|---|---|
| index | Listagem pública de animais disponíveis |
| staffIndex | Listagem administrativa de todos os estados |
| listar | Aplicação das regras de visibilidade, filtros e paginação |
| show | Consulta pública de um animal disponível |
| staffShow | Consulta administrativa de um animal |
| detalhe | Preparação da resposta individual |
| store | Criação de um animal |
| update | Atualização de um animal |
| destroy | Remoção lógica de um animal |

Os filtros de espécie, porte e idade são aplicados antes da
paginação. A filtragem por estado encontra-se reservada ao staff.

A paginação devolve até dez animais por página, ordenados
pelo identificador.

#### Controlador de Candidaturas (`app/Http/Controllers/ApplicationController.php`)

O controlador permite criar, consultar e gerir candidaturas
de adoção.

Na criação de uma candidatura são realizadas as seguintes
verificações:

1. Validação do identificador do animal.
2. Identificação do adotante autenticado.
3. Verificação da existência e disponibilidade do animal.
4. Verificação da existência de uma candidatura ativa duplicada.
5. Verificação do limite de três candidaturas ativas.
6. Criação da candidatura com o estado submitted.

As verificações das regras de negócio e a criação do registo
são realizadas dentro de uma transação da base de dados,
com possibilidade de repetição em determinados erros de concorrência.

A prevenção de duplicados encontra-se implementada ao nível
da aplicação.

O método myApplications utiliza Eager Loading do Eloquent
para obter os dados dos animais associados às candidaturas,
evitando a necessidade de pedidos HTTP individuais para
cada animal.

A atualização do estado de uma candidatura pelo staff
utiliza uma transação para sincronizar a aprovação da candidatura
com a alteração do estado do animal.

O encerramento automático das restantes candidaturas concorrentes
permanece por implementar.

#### **Controlador de Relatórios (app/Http/Controllers/ReportController.php)**
Utilização de Query Builder avançado com agregações (COUNT, AVG, GROUP BY) para fornecer métricas de negócio, como taxa de adoção e tempo médio de espera.

## **9. Rotas da Aplicação (routes/api.php)**

### **Configuração Completa do Ficheiro de Rotas**
A API foi estruturada para ser intuitiva e segura, utilizando grupos de rotas protegidos por Middlewares e Guards específicos. Esta organização garante que as permissões de acesso sejam verificadas no momento da entrada.

#### **Níveis de acesso**
| Grupo    | Objetivo                                      | Autenticação       | 
| -------- | --------------------------------------------- | ------------------ | 
| Público  | Listagem e visualização de animais            | Livre acesso       |           
| Comum    | Gestão de conta (me, logout, refresh, update) | auth:adopter,staff |  
| Adotante | Submissão e consulta de candidaturas          | auth:adopter       |  
| Staff    | Gestão de animais, staff e relatórios         | auth:staff         |  


#### **Estratégia de Roteamento**
    Throttle: Todas as rotas autenticadas possuem um limite de 60 requisições por minuto (throttle:60,1) para prevenir ataques de brute-force e sobrecarga do servidor.

    Isolamento: A utilização de guards distintos (adopter e staff) assegura que um utilizador de um perfil não consiga, por erro ou manipulação, aceder a rotas exclusivas do outro perfil.

    Flexibilidade: A criação de um grupo "Comum" evita a duplicação de código para endpoints como o /me ou /logout, mantendo a arquitetura D.R.Y (Don't Repeat Yourself).
    
## **10. Modelação e Arquitetura**

### **Diagrama ER**
+-------------+        +------------------+        +-------------+  
|   Adopter   | 1    N |   Application    | N    1 |    Animal   |  
+-------------+        +------------------+        +-------------+  
| id          |        | id               |        | id          |  
| name        |        | animal_id        |        | species     |  
| email       |        | adopter_id       |        | breed       |  
| password    |        | status           |        | age         |  
| phone       |        | rejection_reason |        | size        |  
+-------------+        +------------------+        | status      |  
                                                   +-------------+

+--------------+  
|     Staff    |  
+--------------+  
| id           |  
| name         |  
| email        |  
| password     |  
+--------------+

### **Decisões de Design**

**Sanctum Polimórfico:** Utilizamos o Laravel Sanctum para autenticação por tokens, permitindo uma separação clara entre as entidades Adopter e Staff sem a necessidade de um sistema de autorização monolítico. Isto facilita a gestão de permissões distintas.

**Segurança em Camadas:** Combinamos Guards (para autenticação de identidade) com Middlewares RBAC (para autorização de ações), criando uma defesa em profundidade.

**Persistência Histórica (SoftDeletes):** Implementamos SoftDeletes em modelos críticos como Animal. O sistema não remove registos fisicamente, permitindo que a administração recupere informações importantes, minimizando o impacto de operações acidentais.

**Eficiência de Dados:** Utilizamos paginação de tamanho fixo em endpoints de listagem e Eager Loading (with()) para prevenir o problema de consultas N+1, otimizando drasticamente a performance da base de dados. 

### **Tratamento de Casos de Fronteira (Edge Cases)**

**Integridade Transacional:** Utilizamos DB::transaction em operações sensíveis (como a aprovação de uma adoção). Isto garante que, se algo falhar entre a atualização do estado da candidatura e a atualização do status do animal, a base de dados reverte para um estado consistente.

**Validação Proativa:** Todas as entradas de dados passam por validações rigorosas antes de chegarem à camada de persistência, bloqueando payloads incompatíveis.

**Regras de Negócio Invioláveis:** Implementamos restrições condicionais, como o limite de 3 candidaturas ativas por adotante e o bloqueio de candidaturas para animais que não estejam com o status available.

### **Observações Importantes para Operação**

**Consistência JSON:** Todas as respostas da API, sejam erros ou sucesso, seguem um contrato estrito definido na classe ApiResponse. Isto facilita a integração com qualquer front-end. 

**Gestão de Datas:** As datas de criação e atualização nas respostas são formatadas de forma consistente via API Resources, garantindo uma interface previsível para o consumidor final.

## **11. Referência Completa de Endpoints**

### **Autenticação**

| Método | Endpoint             | Acesso      | Descrição                                     |
| ------ | -------------------- | ----------- | --------------------------------------------- |
| POST   | /api/register        | Público     | Registar uma conta nova de adotante           |
| POST   | /api/login           | Público     | Autenticar utilizador (devolve token Sanctum) |
| GET    | /api/me              | Autenticado | Obter o perfil do utilizador ligado           |
| POST   | /api/refresh         | Autenticado | Revogar e repor um novo token de acesso       |
| PATCH  | /api/me              | Autenticado | Atualiza dados do utilizador                  |
| POST   | /api/logout          | Autenticado | Terminar a sessão e revogar token atual       |
| POST   | /api/register-staff  | Staff       | Registar um novo utilizador administrativo    |

### Animais

| Método | Endpoint | Acesso | Descrição |
|---|---|---|---|
| GET | `/api/animals` | Público | Listar animais disponíveis |
| GET | `/api/animals/{id}` | Público | Consultar um animal disponível |
| GET | `/api/staff/animals` | Staff | Listar animais de todos os estados |
| GET | `/api/staff/animals/{id}` | Staff | Consultar um animal independentemente do estado |
| POST | `/api/animals` | Staff | Registar um animal |
| PATCH | `/api/animals/{id}` | Staff | Atualizar os dados de um animal |
| DELETE | `/api/animals/{id}` | Staff | Remover logicamente um animal |

### Candidaturas

| Método | Endpoint | Acesso | Descrição |
|---|---|---|---|
| POST | `/api/applications` | Adotante | Submeter uma candidatura |
| GET | `/api/my-applications` | Adotante | Consultar as próprias candidaturas e os animais associados |
| GET | `/api/applications` | Staff | Consultar o histórico paginado de candidaturas |
| GET | `/api/animals/{id}/applications` | Staff | Consultar as candidaturas de um animal |
| PATCH | `/api/applications/{id}/status` | Staff | Atualizar o estado de uma candidatura |

### Relatórios

| Método | Endpoint | Acesso | Descrição |
|---|---|---|---|
| GET | `/api/reports/adoptions` | Staff | Consultar relatórios estatísticos de adoção |

Os endpoints protegidos exigem o envio do cabeçalho
`Authorization: Bearer <token>`.

## 12. Regras de negócio das candidaturas

### Estados

| Estado | Significado | Conta para o limite de candidaturas ativas |
|---|---|---|
| submitted | Submetida | Sim |
| under-review | Em análise | Sim |
| approved | Aprovada | Não |
| rejected | Rejeitada | Não |

O Model Application centraliza os estados ativos através
da constante `ACTIVE_STATUSES` e do método `scopeActive()`.

### Regras implementadas

- Cada adotante pode ter até três candidaturas ativas.
- Cada adotante pode ter apenas uma candidatura ativa por animal.
- Adotantes diferentes podem candidatar-se ao mesmo animal.
- Uma candidatura rejeitada permite uma nova tentativa,
  desde que o animal permaneça disponível.
- Animais adotados ou indisponíveis não aceitam novas candidaturas.
- O adotante apenas pode consultar as suas próprias candidaturas.
- Os animais adotados permanecem identificados no histórico
  das candidaturas existentes.
- A remoção lógica de um animal preserva o registo da candidatura.

### Códigos de resposta na submissão

| Código interno | HTTP | Significado |
|---|---:|---|
| ANIMAL_NOT_FOUND | 404 | Animal não encontrado na consulta do Model |
| ANIMAL_ADOPTED | 422 | Animal já adotado |
| ANIMAL_UNAVAILABLE | 422 | Animal indisponível |
| DUPLICATE_APPLICATION | 409 | Candidatura ativa duplicada |
| APPLICATION_LIMIT_REACHED | 422 | Limite de candidaturas ativas atingido |

A validação inicial do Laravel pode também devolver HTTP 422
quando o identificador do animal é inválido ou inexistente.

### Pré-avaliação para adoção

#### POST /api/quiz

Permite submeter as respostas da pré-avaliação e guardar
o resultado na conta do adotante autenticado.

Autenticação obrigatória através de Bearer Token.

**Exemplo de pedido**

```json
{
  "answers": [1, 1, 0, 1, 1]
}
```

Cada resposta deve ser um número inteiro com valor zero ou um.
A lista deve conter exatamente cinco respostas.

A API calcula a pontuação e determina a aprovação.

**Exemplo ilustrativo de resposta HTTP 200**

```json
{
  "data": {
    "status": "valid",
    "approved": true,
    "score": 4,
    "total": 5,
    "completed_at": "2026-12-31T12:00:00.000000Z",
    "valid_until": "2027-06-29T12:00:00.000000Z",
    "can_take_quiz": false,
    "retry_at": null
  },
  "meta": null,
  "errors": null
}
```

| HTTP | Código | Significado |
|---|---|---|
| 200 | — | Avaliação processada, aprovada ou reprovada |
| 401 | — | Autenticação de adotante inexistente ou inválida |
| 409 | QUIZ_ALREADY_VALID | Aprovação ainda válida |
| 409 | QUIZ_RETRY_BLOCKED | Período de espera ainda em curso |
| 422 | INVALID_QUIZ_ANSWERS | Respostas inválidas ou incompletas |

A aprovação tem validade de 180 dias e exige pelo menos
quatro respostas favoráveis.

Uma reprovação impede uma nova tentativa durante 30 dias.

#### GET /api/me — informação complementar

A resposta do perfil do adotante inclui o objeto `data.quiz`,
com o mesmo formato dos dados devolvidos após a submissão.

Os perfis de funcionários não incluem este objeto.

#### POST /api/applications — validação adicional

A criação de candidaturas exige uma pré-avaliação válida.

| HTTP | Código |
|---|---|
| 422 | QUIZ_NOT_COMPLETED |
| 422 | QUIZ_FAILED |
| 422 | QUIZ_EXPIRED |
| 422 | QUIZ_INVALID |

### Estado da atualização da pré-avaliação

A versão local inclui nove migrations e 21 rotas da API.

As alterações foram verificadas em desenvolvimento e aguardam
publicação no Alwaysdata e validação em produção.

### Regras pendentes

- Cancelamento de candidaturas.
- Armazenamento da motivação apresentada pelo adotante.
- Encerramento automático de candidaturas concorrentes após adoção.
- Prevenção de múltiplas aprovações para o mesmo animal.

## 13. Filtros e paginação de animais

### Parâmetros disponíveis

| Parâmetro | Descrição | Público | Staff |
|---|---|---|---|
| species | Espécie | Sim | Sim |
| size | Porte | Sim | Sim |
| age | Idade exata | Sim | Sim |
| status | Estado de disponibilidade | Não | Sim |
| page | Número da página | Sim | Sim |

### Exemplos de consultas públicas

- `/api/animals`
- `/api/animals?species=dog`
- `/api/animals?size=small`
- `/api/animals?species=cat&age=2`
- `/api/animals?page=2`

### Exemplos de consultas administrativas

- `/api/staff/animals`
- `/api/staff/animals?status=available`
- `/api/staff/animals?status=unavailable`
- `/api/staff/animals?status=adopted`
- `/api/staff/animals?species=dog&size=large`

Os endpoints administrativos de consulta estão protegidos
através de `auth:staff` e do middleware `is_staff`.

O parâmetro status é ignorado na consulta pública, mantendo-se
sempre a restrição aos animais disponíveis.

A paginação é aplicada após a filtragem e disponibiliza os
metadados total, current_page, last_page e per_page.

## 14. Estado da publicação

A API encontra-se publicada no Alwaysdata.

- Endereço base: https://novolar-api.alwaysdata.net/api
- Framework: Laravel 13
- Base de dados: SQLite
- Autenticação: Laravel Sanctum

### Atualização do servidor

Antes da atualização foi criada uma cópia de segurança da base de
dados SQLite e verificada a respetiva integridade.

A atualização foi realizada através do Git, preservando as
configurações do ambiente de produção e os dados existentes.

Foram posteriormente verificadas as dependências, as migrations,
as rotas e os registos da base de dados.

| Verificação | Resultado |
|---|---|
| Cópia de segurança da base de dados | Concluída |
| Atualização do código através do Git | Concluída |
| Requisitos das dependências | Verificados |
| Migrations | 8 executadas |
| Rotas da API | 20 rotas |
| Preservação dos dados existentes | Confirmada |

### Funcionalidades validadas na API online

- Consulta pública exclusiva de animais disponíveis.
- Restrição de detalhes de animais indisponíveis e adotados.
- Autenticação e consulta do perfil.
- Consulta das candidaturas com os dados dos animais.
- Prevenção de candidaturas ativas duplicadas com HTTP 409.
- Limite de três candidaturas ativas com HTTP 422.
- Restrição das consultas administrativas através de pedidos JSON.
- Terminação da sessão.

### Tratamento de pedidos não autenticados

Durante os testes de integração foi identificado um erro HTTP 500
ao aceder diretamente pelo navegador às rotas administrativas
protegidas sem autenticação.

Os mesmos pedidos devolviam corretamente HTTP 401 quando
solicitavam uma resposta JSON.

A reprodução do problema no ambiente local permitiu identificar
a exceção `Route [login] not defined.`. O Laravel tentava
redirecionar o utilizador para uma rota de login inexistente
no back-end, uma vez que a autenticação visual é realizada
através do React.

A configuração do ficheiro `bootstrap/app.php` foi alterada
para impedir esse redirecionamento nas rotas da API e garantir
a apresentação das exceções em formato JSON.

Foram realizados testes manuais e automatizados no ambiente local.

| Endpoint sem autenticação | Resultado após correção |
|---|---|
| GET /api/staff/animals | HTTP 401 |
| GET /api/staff/animals/1 | HTTP 401 |
| GET /api/me | HTTP 401 |
| GET /api/my-applications | HTTP 401 |

A correção foi validada localmente através de dois novos testes
automatizados, com vinte verificações.

Após a atualização do servidor Alwaysdata, foram repetidos os
pedidos sem autenticação através do navegador.

Os quatro endpoints protegidos testados passaram a devolver
HTTP 401 e respostas JSON, eliminando o erro HTTP 500
anteriormente identificado.

Foi também confirmado o funcionamento das consultas públicas
de animais e a manutenção da resposta HTTP 404 para animais
indisponíveis.

### Integração das candidaturas React com a API online

Após a migração das páginas de candidaturas para React,
foram realizados testes de integração através do Vite Preview,
utilizando a API publicada no Alwaysdata.

Foram confirmadas as seguintes funcionalidades:

- Autenticação e consulta do perfil.
- Consulta das candidaturas existentes.
- Apresentação dos dados dos animais associados.
- Identificação antecipada de candidaturas duplicadas.
- Identificação do limite de três candidaturas ativas.
- Submissão de uma nova candidatura com HTTP 201.
- Atualização do contador após a submissão.
- Persistência dos dados após atualização da página.
- Terminação da sessão.

### Dados complementares dos animais

A API disponibiliza o identificador, espécie, raça, idade,
porte e estado de disponibilidade dos animais.

O front-end complementa estes dados com perfis demonstrativos
associados ao identificador e à raça de cada animal.

Os nomes, o sexo, as descrições, os traços de personalidade,
as preferências e as características do lar pretendido
encontram-se definidos no front-end.

As fotografias são ilustrativas e associadas à raça.

A gestão destes dados através da API constitui uma melhoria
futura.

### Validações pendentes em produção

- Consulta administrativa com uma conta de staff autorizada.
- Confirmação da invalidação do token após terminar sessão.

Os resultados detalhados encontram-se em [TESTES.md](TESTES.md).