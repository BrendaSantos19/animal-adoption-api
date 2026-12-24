# **API Adoção Animais**

Projeto de uma API REST completa para gestão de processos de adoção de animais, controlo de candidaturas, controlo de acessos baseado em papéis (RBAC), paginação, filtros e relatórios consolidados.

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

## **Estrutura do projeto**
animal-adoption-api/
├── app/
│   ├── Http/
│   │   ├── Controllers/   # Lógica de negócio
│   │   ├── Middleware/    # Filtros de acesso (RBAC)
│   │   ├── Resources/     # Formatação de saída JSON
│   │   └── Responses/     # Classe ApiResponse (Helper)
│   └── Models/            # Modelos e Eloquent
├── bootstrap/             # Configuração de aliases e kernel
├── database/
│   ├── migrations/        # Estrutura da base de dados
│   └── seeders/           # Dados de teste
├── routes/                # Definição dos endpoints (api.php)
└── .env                   # Configurações do ambiente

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
Preparar a base de dados:
```bash
php artisan migrate:fresh --seed
```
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


#### **Migração de Staff (database/migrations/xxxx_create_staff_table.php)
Dedicada à equipa administrativa que gere o sistema.

    Configuração: Segue o mesmo padrão de segurança dos adotantes, com autenticação própria.

    Objetivo: Esta separação de tabelas (adopters vs staff) permite que o sistema gerencie permissões distintas através do sistema de guards do Laravel.

#### **Migração de Candidaturas (database/migrations/xxxx_create_applications_table.php)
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
```bash
php artisan migrate:fresh --seed
```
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

#### **Controlador de Animais (app/Http/Controllers/AnimalController.php)**
Suporte a filtragem dinâmica de resultados (espécie, tamanho, idade) com paginação integrada para performance.

#### **Controlador de Candidaturas (app/Http/Controllers/ApplicationController.php)**
Implementação de Transações Atómicas (DB::transaction). Isto garante que, ao aprovar uma candidatura, o sistema altera o estado da candidatura e do animal de forma sincronizada ou não altera nada, evitando inconsistências na base de dados.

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

### **Animais**

| Método | Endpoint                       | Acesso   | Descrição                                       |
| ------ | ------------------------------ | -------- | ----------------------------------------------- |
| GET    | /api/animals                   | Público  | Listar animais (Filtros: species, size, status) |
| GET    | /api/animals/{id}              | Público  | Consultar a ficha detalhada de um animal        |
| POST   | /api/animals                   | Staff    | Registar um animal no abrigo                    |
| PATCH  | /api/animals/{id}              | Staff    | Atualizar dados cadastrais de um animal         |
| DELETE | /api/animals/{id}              | Staff    | Remover animal do abrigo (Soft Delete)          |

### **Candidaturas**

| Método | Endpoint                       | Acesso      | Descrição                                    |
| ------ | ------------------------------ | ----------- | -------------------------------------------- |
| POST   | /api/applications              | Adotante    | Submeter nova candidatura para adoção        |
| GET    | /api/my-applications           | Adotante    | Consultar candidaturas do próprio utilizador |
| GET    | /api/applications              | Staff       | Consultar histórico paginado de candidaturas |
| GET    | /api/animals/{id}/applications | Staff       | Consultar candidaturas para um animal        |
| PATCH  | /api/applications/{id}/status  | Staff       | Atualizar o estado da candidatura            |
| GET    | /api/reports/adoptions         | Staff       | Gerar relatórios estatísticos                |


**Nota:** Toda a comunicação protegida exige o envio de um header Authorization: Bearer \<token\>.


# **Front-End (React)**

# Front-End — Novo Lar

O front-end do projeto Novo Lar consiste numa aplicação de adoção
de animais desenvolvida com React e Vite, integrada com uma API
REST desenvolvida anteriormente em Laravel.

O projeto inclui também páginas de apresentação desenvolvidas
em HTML, CSS e JavaScript puro, de acordo com os requisitos
definidos no enunciado.

## Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript
- React
- Vite
- React Router DOM
- Fetch API
- Laravel Sanctum
- Git e GitHub
- Netlify
- Alwaysdata (alojamento da API Laravel)
- SQLite (base de dados)
- Laravel Sanctum (autenticação por token)

## Estrutura do front-end

```text
animal-adoption-frontend/
├── public/
│   ├── img/
│   ├── media/
│   ├── landing/
│   └── _redirects
├── src/
│   ├── components/
│   ├── context/
│   ├── css/
│   ├── pages/
│   ├── routes/
│   ├── services/
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Organização e integração das páginas

- Reorganização das páginas estáticas para a pasta public/landing,
  permitindo a sua inclusão na compilação de produção do Vite.
- Remoção de imagens e ficheiros multimédia duplicados.
- Separação da lógica JavaScript do quiz, menu e carrossel.
- Integração da navegação entre páginas HTML e rotas React.
- Uniformização dos estilos visuais entre HTML e React.
- Correção de problemas de scroll horizontal em dispositivos móveis.
- Configuração do ficheiro _redirects para suportar as rotas
  da aplicação React no Netlify.

## Componentes reutilizáveis

| Componente | Responsabilidade |
|---|---|
| Navbar.jsx | Navegação principal, menu responsivo e apresentação da sessão |
| Footer.jsx | Rodapé comum às páginas React |
| AnimalCard.jsx | Apresentação individual dos animais e acesso aos detalhes |
| AuthLayout.jsx | Estrutura visual partilhada pelo login e registo |
| ProtectedRoute.jsx | Validação da sessão e controlo de acesso às rotas privadas |

### Gestão de estado e serviços

| Ficheiro | Responsabilidade |
|---|---|
| AuthContext.jsx | Gestão centralizada da autenticação e sincronização da sessão |
| AppRouter.jsx | Organização das rotas públicas e protegidas |
| api.js | Comunicação com a API Laravel e tratamento de respostas HTTP |
| config.js | Configuração do endereço da API nas páginas HTML |
| sessao.js | Gestão da sessão e tratamento de erros das candidaturas em HTML |

## Rotas React

A navegação da aplicação React é gerida através do React Router,
com separação entre rotas públicas e rotas protegidas.

| Rota | Página | Acesso |
|---|---|---|
| `/` | Página inicial | Público |
| `/animals` | Listagem de animais | Público |
| `/animals/:id` | Detalhes de um animal | Público |
| `/login` | Autenticação | Público |
| `/register` | Registo de utilizador | Público |
| `/perfil` | Perfil do utilizador | Autenticado |
| `*` | Página não encontrada | Público |

### Integração entre HTML e React

A aplicação React funciona como ponto principal de navegação,
mantendo a integração com páginas estáticas desenvolvidas
em HTML, CSS e JavaScript puro.

Foram implementadas as seguintes alterações:

- Redirecionamento do logótipo Novo Lar para a página inicial React.
- Uniformização dos links de acesso à listagem de animais.
- Utilização do componente Link do React Router na navegação interna.
- Utilização de ligações HTML na transição entre React e páginas estáticas.
- Preservação do acesso às páginas Como adotar, Quiz e Testemunhos.
- Integração dos detalhes React com o formulário de candidatura HTML.
- Transmissão do identificador do animal através do parâmetro animalId.
- Regresso à listagem React ao cancelar uma candidatura.

Algumas páginas HTML mantêm-se temporariamente disponíveis enquanto
as respetivas funcionalidades são migradas para React.

### Proteção das rotas

Foi desenvolvido o componente reutilizável `ProtectedRoute.jsx`
para centralizar o controlo de acesso às páginas privadas da SPA.

O componente realiza as seguintes operações:

- Verificação da existência de uma sessão.
- Validação do token através do endpoint GET /api/me.
- Apresentação de um estado de carregamento durante a validação.
- Redirecionamento para o login quando não existe sessão.
- Limpeza dos dados locais quando a API devolve HTTP 401.
- Apresentação de uma mensagem de erro em caso de falha de ligação.
- Possibilidade de repetir a validação sem perder a sessão.
- Distinção entre logout voluntário e sessão inválida.
- Verificação opcional dos tipos de utilizador autorizados.

A utilização de Outlet e useOutletContext permite disponibilizar
às páginas protegidas os dados já obtidos durante a validação,
evitando a repetição desnecessária de pedidos à API.

Atualmente, a proteção centralizada encontra-se aplicada à página
de perfil. A estrutura está preparada para receber futuras rotas
exclusivas de adotantes e funcionários.

A autorização dos pedidos protegidos continua a ser validada
no servidor através dos mecanismos de autenticação e autorização
do Laravel.

## Comunicação com a API

A comunicação entre o front-end e a API REST desenvolvida em Laravel
é realizada através da Fetch API, utilizando pedidos HTTP e respostas
em formato JSON.

Na aplicação React, as funções responsáveis pelos pedidos à API
encontram-se centralizadas no ficheiro `src/services/api.js`.

Nas páginas HTML estáticas, o endereço da API encontra-se centralizado
no ficheiro `public/landing/config.js`.

### Ambientes de desenvolvimento e produção

O projeto suporta a utilização da API local e da API alojada
no Alwaysdata.

| Ambiente | Endereço da API |
|---|---|
| Desenvolvimento local | `http://127.0.0.1:8000/api` |
| Produção | `https://novolar-api.alwaysdata.net/api` |

Na aplicação React, a seleção do endereço é realizada através
da variável de ambiente `VITE_API_URL` e da identificação do
ambiente de execução pelo Vite.

Para utilizar a seleção automática, a variável pode permanecer
vazia no ficheiro `.env` do front-end.

```env
VITE_API_URL=
```

Nas páginas HTML estáticas, a seleção é realizada através do
domínio e da porta de execução da aplicação.

| Execução | API utilizada por defeito |
|---|---|
| Desenvolvimento local na porta 5173 | API local |
| Pré-visualização da produção na porta 4173 | API online |
| Aplicação publicada no Netlify | API online |

A configuração das páginas HTML estáticas considera a porta 5173
para desenvolvimento local. Caso seja utilizada outra porta,
essas páginas recorrem à API online.

### Alojamento da API

A API Laravel encontra-se alojada no Alwaysdata e utiliza uma
base de dados SQLite independente da base de dados local.

Foram realizadas as seguintes configurações:

- Configuração do PHP 8.5.
- Instalação das dependências através do Composer.
- Configuração do ambiente de produção do Laravel.
- Criação da base de dados SQLite.
- Execução das migrations.
- Inserção inicial de oito animais através do AnimalSeeder.
- Configuração da pasta pública do Laravel.
- Disponibilização da API através de HTTPS.
- Verificação inicial da comunicação entre diferentes origens (CORS).

### Endereços públicos

- [Estado da aplicação Laravel](https://novolar-api.alwaysdata.net/up)
- [Listagem de animais](https://novolar-api.alwaysdata.net/api/animals)
- [Exemplo de detalhe de um animal](https://novolar-api.alwaysdata.net/api/animals/1)

As contas e candidaturas existentes na base de dados local
não foram transferidas para o servidor de produção.

### Endpoints integrados

| Método | Endpoint | Funcionalidade |
|---|---|---|
| GET | /api/animals | Listagem de animais |
| GET | /api/animals/{id} | Consulta de um animal |
| POST | /api/login | Autenticação |
| POST | /api/register | Registo de adotante |
| GET | /api/me | Consulta do perfil |
| POST | /api/logout | Terminar sessão e revogar o token atual |
| GET | /api/my-applications | Consulta de candidaturas em HTML |
| POST | /api/applications | Submissão de candidaturas em HTML |

Os pedidos protegidos utilizam o token de autenticação
no cabeçalho HTTP `Authorization`, através do esquema Bearer.

### Tratamento de erros da API

Foi implementado um mecanismo centralizado de tratamento de erros
para os pedidos de autenticação, registo e consulta do perfil
na aplicação React.

No ficheiro `src/services/api.js` foram desenvolvidas as seguintes
funções e estruturas:

| Elemento | Responsabilidade |
|---|---|
| ApiError | Representação de erros identificados pela aplicação |
| pedidoApi() | Execução dos pedidos HTTP e interpretação das respostas |
| obterMensagemErro() | Conversão dos códigos HTTP em mensagens compreensíveis |
| obterErroValidacao() | Identificação dos erros de validação dos formulários |

Os pedidos utilizam o cabeçalho `Accept: application/json`
para solicitar respostas em formato JSON.

Nas páginas HTML de candidaturas foram implementadas funções
específicas no ficheiro `sessao.js` para interpretar os erros
devolvidos pela API e apresentar mensagens acessíveis ao utilizador.

#### Tratamento dos principais códigos HTTP

| Código | Significado | Tratamento previsto na interface |
|---|---|---|
| 200 | Pedido concluído | Apresentação dos dados solicitados |
| 201 | Registo criado | Confirmação da operação |
| 400 | Pedido inválido | Indicação para verificar os dados |
| 401 | Não autenticado | Credenciais inválidas ou necessidade de nova autenticação |
| 403 | Acesso proibido | Informação sobre falta de permissão |
| 404 | Recurso não encontrado | Informação de indisponibilidade do recurso |
| 409 | Conflito | Tratamento de conflitos previstos nas candidaturas |
| 422 | Erro de validação | Apresentação do motivo da rejeição do pedido |
| 429 | Demasiados pedidos | Indicação para aguardar antes de repetir |
| 5xx | Erro no servidor | Informação de indisponibilidade temporária |

Foram ainda implementadas melhorias na validação dos formulários:

- Identificação de emails já registados.
- Validação dos campos obrigatórios.
- Confirmação da palavra-passe.
- Validação do número de telefone no front-end.
- Distinção entre erros de validação e falhas de comunicação.
- Apresentação de mensagens específicas para animais indisponíveis
  ou adotados.
- Apresentação do motivo de bloqueio quando é atingido o limite
  de candidaturas ativas.
- Validação individual da aceitação dos termos.
- Nova verificação da validade do quiz no momento da submissão.

## Autenticação e gestão de sessões

- Implementação dos formulários de login e registo.
- Criação de um componente reutilizável para o layout de autenticação.
- Validação de campos obrigatórios e confirmação da palavra-passe.
- Armazenamento do token, utilizador e tipo de conta no localStorage.
- Centralização dos dados da sessão através da Context API do React.
- Redirecionamento para a página inicial após login normal ou registo.
- Regresso à página de perfil após autenticação quando o utilizador
  tentou aceder previamente a essa página sem sessão.
- Consulta dos dados pessoais através do endpoint GET /api/me.
- Apresentação diferenciada dos dados de adotantes e funcionários.
- Atualização da Navbar React em função da sessão iniciada.
- Utilização do Bearer Token nos pedidos protegidos implementados.
- Implementação da funcionalidade de terminar sessão através do
  endpoint `POST /api/logout`.
- Revogação do token de autenticação atual através do Laravel Sanctum
  quando o pedido de logout é concluído com sucesso.
- Limpeza dos dados da sessão no navegador.
- Atualização do estado de autenticação através do AuthContext.
- Redirecionamento para a página inicial após terminar sessão.
- Redirecionamento dos antigos acessos à página `auth.html`
  para as páginas de login e registo desenvolvidas em React.
- Partilha dos dados de autenticação entre React e as páginas
  HTML de candidaturas através da chave `auth` do localStorage.

## Listagem e detalhes dos animais

A aplicação React permite consultar a listagem de animais
e aceder aos detalhes individuais através de rotas dinâmicas.

A página `AnimalDetails.jsx` utiliza o identificador recebido
através de useParams para consultar o endpoint GET /api/animals/{id}.

### Funcionalidades implementadas

- Consulta dos dados individuais do animal através da API.
- Apresentação da raça, espécie, idade, porte e estado.
- Tradução das espécies, portes e estados para português
  na página de detalhe React.
- Apresentação da idade com singular e plural.
- Tratamento dos estados de carregamento e erro.
- Navegação de regresso à listagem React.
- Apresentação do botão de candidatura para animais disponíveis.
- Desativação do botão para animais indisponíveis ou adotados.
- Apresentação de mensagens específicas conforme o estado do animal.
- Encaminhamento para o formulário HTML com o identificador
  do animal selecionado.

### Estados dos animais

| Estado na API | Apresentação nos detalhes React | Candidatura |
|---|---|---|
| available | Disponível | Permitida conforme as restantes validações |
| unavailable | Indisponível | Botão desativado |
| adopted | Adotado | Botão desativado |

A apresentação da fotografia, a descrição individual dos animais,
os filtros, a paginação e a separação da listagem pública da área
de gestão encontram-se em desenvolvimento.

## Candidaturas

As páginas de consulta e submissão de candidaturas encontram-se
atualmente implementadas em HTML e JavaScript, estando prevista
a sua migração para React.

Foram realizadas as seguintes melhorias:

- Uniformização da leitura da sessão entre React e HTML.
- Verificação do tipo de utilizador.
- Contagem das candidaturas ativas.
- Apresentação do botão de criação de candidatura quando existem
  menos de três candidaturas ativas.
- Validação da existência de um animal selecionado antes da submissão.
- Tratamento de respostas de sessão expirada e acesso não autorizado.
- Implementação da função limparSessao() para centralizar a remoção
  dos dados locais de autenticação.
- Utilização de useCallback para manter uma referência estável
  à função de limpeza da sessão.
- Validação da sessão através da API antes de apresentar o perfil.
- Preservação da sessão em caso de falha temporária de comunicação.
- Utilização de useLocation para identificar a origem do pedido
  de autenticação.
- Utilização de Navigate para controlar redirecionamentos.
- Reutilização dos dados do perfil através de useOutletContext.

Para efeitos do limite de três candidaturas, são considerados
os estados submitted e under-review, de acordo com a regra
implementada na API Laravel.

## Responsividade

- Utilização de Flexbox, CSS Grid e media queries.
- Menu de navegação adaptado a dispositivos móveis.
- Imagens e vídeos ajustados à largura disponível.
- Apresentação das histórias de sucesso em carrossel no mobile.
- Adaptação dos formulários de autenticação a diferentes dimensões
  de ecrã.

## Testes e validação

Durante o desenvolvimento foram realizados testes funcionais manuais
no navegador, testes de integração entre o front-end e a API Laravel,
verificações de código e testes de compilação da aplicação.

Os testes tiveram como objetivo validar o percurso de um utilizador,
desde o registo de uma conta até à submissão e consulta de candidaturas
de adoção.

### Ambiente de testes

| Componente | Configuração |
|---|---|
| Front-end | React, Vite, HTML, CSS e JavaScript |
| Execução do front-end | Pré-visualização da versão de produção |
| Endereço de teste | http://localhost:4173 |
| Backend | Laravel 13.9.0 |
| PHP | 8.5 |
| Alojamento da API | Alwaysdata |
| Base de dados | SQLite |
| Autenticação | Laravel Sanctum |
| Ferramentas de verificação | DevTools, Network e Local Storage |

Os testes foram realizados com uma conta de demonstração e dados
fictícios, utilizando a API alojada no servidor de produção.

### Testes de infraestrutura e integração

| Teste | Resultado |
|---|---|
| Disponibilidade pública da API Laravel | Aprovado |
| Ligação à base de dados SQLite | Aprovado |
| Execução das migrations | Aprovado |
| Consulta dos oito animais iniciais | Aprovado |
| Consulta individual de um animal | Aprovado |
| Comunicação através de HTTPS | Aprovado |
| Seleção da API conforme o ambiente de execução | Aprovado |
| Integração das páginas HTML com a API online | Aprovado nos fluxos testados |
| Integração da aplicação React com a API online | Aprovado nos fluxos testados |
| Compilação de produção com Vite | Aprovado |
| Comunicação CORS | Verificação preliminar concluída |
| Análise de código com lint | Sem erros, com avisos a rever |

### Testes funcionais

| ID | Funcionalidade | Resultado | Observações |
|---|---|---|---|
| T01 | Consulta pública de animais | Aprovado | Listagem e detalhes obtidos através da API. |
| T02 | Proteção dos endpoints sem autenticação | Aprovado | Os endpoints de perfil e candidaturas devolveram HTTP 401. |
| T03 | Registo de adotante | Aprovado | Conta criada, sessão iniciada e redirecionamento para a página inicial. |
| T04 | Registo com email duplicado | Aprovado após correção | Inicialmente apresentava uma mensagem genérica. Após a correção, a API devolveu HTTP 422 e foi apresentada uma mensagem específica de email já registado. |
| T05 | Login com credenciais inválidas | Aprovado na interface | Email inexistente e palavra-passe incorreta apresentaram a mesma mensagem. |
| T06 | Login com credenciais válidas | Aprovado | Autenticação concluída com HTTP 200. |
| T07 | Consulta do perfil | Aprovado | Apresentação dos dados do utilizador autenticado. |
| T08 | Persistência da sessão | Aprovado | A sessão foi mantida após atualização da página. |
| T09 | Navegação entre HTML e React | Parcial | A navegação principal foi uniformizada e o regresso à página inicial React foi corrigido e testado. A atualização dinâmica do cabeçalho HTML permanece pendente. |
| T10 | Terminar sessão | Aprovado | HTTP 200, limpeza dos dados locais, atualização da navegação e redirecionamento. |
| T11 | Consulta de candidaturas sem registos | Aprovado | Apresentação do estado vazio e do botão de criação. |
| T12 | Candidatura sem quiz concluído | Aprovado no front-end | Submissão impedida pelo JavaScript. Falta validação no servidor. |
| T13 | Realização do quiz de pré-avaliação | Aprovado no front-end | Validação de respostas, pontuação, aptidão e armazenamento local. |
| T14 | Submissão de candidatura | Parcial | HTTP 201 e criação do registo. A análise do backend identificou dados adicionais do formulário que não são guardados. |
| T15 | Consulta das candidaturas submetidas | Parcial | Registos apresentados e mantidos após atualização, mas com identificação incompleta dos animais. |
| T16 | Candidatura a animais indisponíveis e adotados | Aprovado nos cenários corrigidos | A API bloqueou as candidaturas com HTTP 422. Após a correção, foram apresentadas mensagens específicas e o botão foi desativado nos detalhes React. |
| T17 | Limite de três candidaturas ativas | Aprovado | A terceira candidatura foi aceite, o botão foi ocultado e a quarta candidatura foi bloqueada com HTTP 422. Após a correção, o formulário passou a apresentar a mensagem específica do limite atingido. |
| T18 | Candidatura duplicada ao mesmo animal | Reprovado | A API permitiu uma segunda candidatura ativa do mesmo adotante ao mesmo animal, devolvendo HTTP 201. |
| T19 | Recuperação de candidaturas após novo login | Aprovado | As três candidaturas permaneceram associadas à conta. |
| T20 | Recuperação da aptidão após novo login | Reprovado | O resultado do quiz foi eliminado no logout e não foi recuperado após nova autenticação. |
| T21 | Acesso ao perfil sem autenticação | Aprovado | O utilizador foi encaminhado para o login sem apresentação dos dados privados. |
| T22 | Regresso à página protegida após login | Aprovado | Após tentar aceder ao perfil sem sessão, o utilizador regressou ao perfil depois de se autenticar. |
| T23 | Validação da sessão através da API | Aprovado | A consulta ao endpoint GET /api/me permitiu apresentar os dados do utilizador autenticado. |
| T24 | Logout voluntário após centralização das rotas | Aprovado | A sessão foi encerrada e o utilizador regressou à página inicial. |
| T25 | Login normal através da Navbar | Aprovado | O utilizador foi encaminhado para a página inicial após autenticação. |
| T26 | Falha temporária de comunicação durante a validação | Aprovado | Foi apresentada uma mensagem de erro e foi possível repetir a validação após recuperar a ligação, sem perder a sessão. |

### Testes de regressão após as correções

Após a primeira ronda de testes funcionais, foram realizadas
correções e repetidos os cenários anteriormente identificados
como problemáticos.

| Funcionalidade | Resultado após correção |
|---|---|
| Registo com email duplicado | Mensagem específica e HTTP 422 |
| Login com credenciais inválidas | Mensagem adequada |
| Registo com telefone inválido | Validação no front-end |
| Candidatura com campos incompletos | Mensagem específica |
| Candidatura sem aceitação dos termos | Mensagem específica |
| Candidatura a animal indisponível | Mensagem específica e HTTP 422 |
| Candidatura a animal adotado | Mensagem específica e HTTP 422 |
| Limite de candidaturas atingido | Mensagem específica e HTTP 422 |
| Regresso à página inicial através do logótipo | Verificado |
| Navegação das páginas HTML para a listagem React | Verificado |
| Apresentação dos dados traduzidos nos detalhes React | Verificado |
| Desativação do botão para animais indisponíveis | Verificado |
| Transporte do identificador do animal para o formulário | Verificado |
| Manutenção da sessão entre HTML e React | Verificado |
| Regresso à página protegida após autenticação | Verificado |
| Recuperação após falha temporária de ligação | Verificado |

### Validação do quiz de pré-avaliação

Foram realizados testes adicionais ao funcionamento do quiz
desenvolvido em JavaScript puro.

| Cenário | Resultado |
|---|---|
| Questionário com respostas em falta | Submissão bloqueada |
| Pontuação inferior ao mínimo exigido | Aptidão não concedida |
| Pontuação igual ou superior a quatro respostas corretas | Aptidão concedida |
| Apresentação da data de validade | Verificada |
| Armazenamento no localStorage | Verificado |
| Reconhecimento da aptidão pelo formulário de candidatura | Verificado |
| Manutenção do resultado após atualizar a página | Verificada |
| Recuperação da aptidão após terminar sessão | Por implementar |
| Validação da aptidão diretamente na API | Por implementar |

A validade do quiz é atualmente calculada para um período
de 180 dias e armazenada no navegador.

A associação do resultado à conta do adotante encontra-se
prevista para uma próxima etapa de desenvolvimento.

### Validação das regras de negócio das candidaturas

| Regra | Estado atual |
|---|---|
| Exigir autenticação para consultar candidaturas | Implementada e testada |
| Impedir a submissão de formulários incompletos | Implementada no front-end |
| Exigir a aceitação dos termos | Implementada no front-end |
| Exigir aptidão válida para adoção | Implementada apenas no front-end |
| Impedir candidaturas a animais indisponíveis | Implementada e testada na API |
| Impedir candidaturas a animais adotados | Implementada e testada na API |
| Limitar cada adotante a três candidaturas ativas | Implementada e testada |
| Impedir candidaturas ativas duplicadas | Por implementar |
| Encerrar candidaturas concorrentes após aprovação | Por implementar |
| Permitir o cancelamento de candidaturas | Por implementar |

### Problemas identificados e corrigidos

- Mensagens genéricas nos erros de autenticação e registo.
- Mensagens genéricas nos erros de submissão de candidaturas
  relacionados com disponibilidade e limites.
- Redirecionamento incorreto após terminar sessão.
- Regresso à página HTML através do logótipo da aplicação React.
- Inconsistências nos destinos do menu Animais.
- Ausência de ligação entre os detalhes React e o formulário
  de candidatura.
- Apresentação dos estados, espécies e portes em inglês
  na página de detalhes React.
- Ausência de controlo centralizado do acesso ao perfil.
- Perda do destino pretendido após autenticação.

### Problemas e limitações pendentes

- Atualização dinâmica do cabeçalho das páginas HTML conforme a sessão.
- Existência temporária de páginas com funcionalidades duplicadas.
- Identificação incompleta dos animais nas candidaturas.
- Ausência de persistência de alguns dados do formulário de candidatura.
- Possibilidade de submeter candidaturas duplicadas ao mesmo animal.
- Ausência de associação da aptidão do quiz à conta do adotante.
- Ausência de validação da aptidão diretamente na API.
- Apresentação pública de animais indisponíveis e adotados.
- Tratamento incompleto das candidaturas concorrentes após adoção.
- Avisos identificados durante a análise de código com lint.

### Melhorias previstas

- Concluir a migração das funcionalidades principais para React.
- Apresentar publicamente apenas os animais disponíveis para adoção.
- Impedir candidaturas duplicadas.
- Melhorar a apresentação e a gestão das candidaturas.
- Desativar a submissão quando não estiverem reunidas
  todas as condições necessárias.
- Guardar e validar a aptidão do quiz através da API.
- Rever as regras de aprovação e encerramento das candidaturas.
- Aplicar a proteção centralizada às futuras páginas privadas
  e às áreas específicas de cada tipo de utilizador.

### Testes pendentes

- Comportamento perante um token anteriormente válido que tenha
  sido revogado ou expirado.
- Controlo de acesso às rotas exclusivas de adotantes e funcionários.
- Repetição dos testes de candidaturas duplicadas após correção.
- Validação da versão mais recente publicada no Netlify.
- Testes de edição e eliminação de conta.
- Testes de cancelamento de candidaturas.
- Testes da área de funcionários.
- Testes das regras de aprovação e rejeição de candidaturas.
- Testes de persistência da aptidão entre dispositivos.
- Testes finais de acessibilidade com Lighthouse.
- Testes de navegação por teclado.
- Testes de responsividade em diferentes dispositivos e resoluções.

## Execução local do front-end

Aceder à pasta do front-end a partir da raiz do repositório.

```bash
cd animal-adoption-frontend
```

Instalar as dependências.

```bash
npm install
```

### Desenvolvimento com a API local

Iniciar a API Laravel num terminal separado, a partir da raiz
do repositório, após a respetiva configuração.

```bash
php artisan serve
```

Na pasta do front-end, iniciar o servidor de desenvolvimento.

```bash
npm run dev
```

Aceder ao endereço indicado pelo Vite, normalmente:

```text
http://localhost:5173
```

### Verificação do código

```bash
npm run lint
```

### Pré-visualização da versão de produção

Gerar a versão de produção.

```bash
npm run build
```

Iniciar a pré-visualização.

```bash
npm run preview
```

Aceder ao endereço indicado pelo Vite, normalmente:

```text
http://localhost:4173
```

Com a configuração automática da API, esta versão utiliza
o servidor do Alwaysdata, permitindo testar a aplicação
sem iniciar o Laravel localmente.

Os registos e alterações efetuados nesta versão podem afetar
a base de dados online.

### Publicação

- Front-end alojado no Netlify.
- API Laravel alojada no Alwaysdata.
- Base de dados SQLite alojada no servidor da API.
- Pasta de publicação do front-end: `animal-adoption-frontend/dist`.

O ficheiro `public/_redirects` permite o acesso direto às rotas
da aplicação React no Netlify.

A integração da versão mais recente do front-end publicado
com a API online encontra-se em fase de validação.

## Funcionalidades em desenvolvimento

### Autenticação e perfil

- Edição dos dados pessoais.
- Eliminação da conta.
- Aplicação do ProtectedRoute às futuras páginas privadas.
- Implementação e validação das restrições por tipo de utilizador.
- Encaminhamento de utilizadores autenticados que acedam
  diretamente às páginas de login e registo.
- Atualização dinâmica do cabeçalho das páginas HTML.
- Validação adicional do comportamento perante tokens expirados.

### Animais

- Filtros e paginação na listagem React.
- Apresentação do estado de disponibilidade nos cartões da listagem.
- Tradução das informações apresentadas na listagem.
- Melhoria visual da página de detalhe.
- Apresentação da fotografia e descrição individual do animal.
- Manutenção da mesma fotografia entre listagem e detalhe.
- Apresentação pública exclusiva dos animais disponíveis para adoção.
- Consulta de animais de todos os estados através da área de staff.
- Adaptação dos filtros e da apresentação dos animais à versão mobile.

### Candidaturas

- Migração das páginas de candidaturas para React.
- Melhoria da apresentação das candidaturas do utilizador.
- Consulta detalhada das candidaturas.
- Cancelamento de candidaturas.
- Revisão das validações e dos dados submetidos.
- Prevenção de candidaturas ativas duplicadas ao mesmo animal.
- Apresentação dos dados do animal associado a cada candidatura.
- Armazenamento da motivação apresentada pelo adotante.
- Encerramento automático das restantes candidaturas ativas após adoção.
- Prevenção de múltiplas aprovações para o mesmo animal.
- Desativação do botão de candidatura quando não estiverem
  reunidas as condições necessárias.

### Quiz de pré-avaliação

- Associação do resultado do quiz ao perfil do utilizador.
- Registo e validação da validade da aptidão através da API.

### Área de funcionários

- Dashboard de gestão.
- Gestão de animais e candidaturas.
- Consulta de relatórios de adoção.

### Interface e validação

- Adaptação dos conteúdos e filtros à experiência mobile.
- Melhorias de acessibilidade e legibilidade.
- Validação completa da integração com a API online.
- Testes finais da aplicação publicada no Netlify.

## **Trabalho Realizado (landing/ e Home.jsx)**

### **Pasta `landing/` — Páginas Estáticas, Multimédia, Quiz e Integração (Novo Lar)**

- **Identidade e navegação nas páginas estáticas:**
  - Atualização das páginas estáticas da pasta `landing/` (`index.html`, `animais.html`, `como-adotar.html`, `quiz.html`, `detalhe.html`, `candidatura.html`, `minhas-candidaturas.html` e `auth.html`) com a identidade **Novo Lar** nos títulos e cabeçalhos.
  - Remoção de **Contactos** da barra de navegação superior (`<nav>`), mantendo morada, horário e contactos no rodapé (`<footer>`) no final das páginas, tal como na página inicial.
- **Integração de `animais.html` com a API:**
  - Ligação ao endpoint `GET /api/animals` para carregar a lista de animais a partir da API Laravel, com seleção do servidor local ou do Alwaysdata através do ficheiro `config.js`.
  - Normalização dos campos devolvidos pelo `AnimalResource` (`breed`, `species`, `age`, `size`, `status` e fallback para `id` quando não existe `name`), filtros dinâmicos e gestão de favoritos em `localStorage`.
- **Quiz de pré-avaliação em JavaScript puro (`quiz.html`):**
  - Implementação em JavaScript puro (DOM e eventos) com 5 perguntas de preparação para adoção, validação de respostas, cálculo de aptidão e validade de 180 dias guardada em `localStorage` do navegador, ainda sem associação individual à conta do utilizador.
- **Secção de testemunhos e multimédia (`index.html`):**
  - Estruturação da secção de histórias de adoção com elemento `<video>`, legendas sincronizadas via `<track kind="captions" src="assets/media/testemunho-max.vtt">`, histórias de sucesso e rodapé com morada, horário e contactos.

### **Front-End React (`Home.jsx`)**

- Implementação e ajuste da vista inicial (`Home.jsx`) na aplicação React + Vite, alinhada com a navegação da aplicação e sem **Contactos** na barra superior.

### **Comandos Usados para Ligar a API e Ver o Site**

- **Arrancar a API Laravel (PHP 8.5 em `http://127.0.0.1:8000`):**
  ```powershell
  $env:Path = "C:\php-8.5;" + $env:Path
  php artisan serve
  ```
- **Arrancar o servidor do site / React no PowerShell:**
  ```powershell
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
  cd animal-adoption-frontend
  npm run dev
  ```
- **Visualização no navegador:** abertura da aplicação no endereço local indicado pelo servidor (ex.: `http://localhost:5173/`) para verificar as alterações no site e a resposta da API.[cite: 5, 6]