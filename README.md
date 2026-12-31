# Novo Lar — Plataforma de Adoção de Animais

Projeto desenvolvido no âmbito da unidade curricular de
Programação Web (Front-End), no ano letivo de 2026/2027.

O Novo Lar é uma aplicação web que pretende facilitar o processo
de adoção responsável de animais, aproximando potenciais adotantes
e entidades responsáveis pela sua gestão.

A plataforma combina uma página de apresentação desenvolvida
em HTML, CSS e JavaScript puro com uma aplicação de página única
(SPA) desenvolvida em React e integrada com uma API REST em Laravel.

## Equipa

| Elemento | Responsabilidades principais |
|---|---|
| Alexandra Martins | Páginas estáticas, conteúdos multimédia, JavaScript puro, responsividade e acessibilidade |
| Brenda Santos | Aplicação React, componentes, rotas, gestão de estado, autenticação e integração com a API Laravel |

A publicação, os testes de integração, a documentação e a gestão
do repositório são responsabilidades partilhadas.

## Aplicação e repositório

| Recurso | Ligação |
|---|---|
| Aplicação web | [Novo Lar — Netlify](https://novo-lar-adocao.netlify.app/) |
| Repositório | [GitHub](https://github.com/BrendaSantos19/animal-adoption-api) |
| API REST | [Alwaysdata](https://novolar-api.alwaysdata.net/api/animals) |
| Estado do servidor | [Laravel Health Check](https://novolar-api.alwaysdata.net/up) |

## Funcionalidades

### Área pública

- Apresentação da plataforma e do processo de adoção.
- Listagem exclusiva de animais disponíveis para adoção.
- Pesquisa de animais por espécie, porte e idade.
- Listagem com fotografias, disponibilidade e paginação.
- Perfis individuais com nome, raça, sexo, idade, porte,
  personalidade e descrição demonstrativa.
- Apresentação responsiva com filtros expansíveis no mobile.
- Quiz de pré-avaliação para adoção.
- Testemunhos e conteúdos multimédia.
- Registo e autenticação de utilizadores.

### Área do adotante

- Consulta do perfil e gestão da sessão.
- Submissão e acompanhamento de candidaturas em React.
- Formulário com preenchimento automático e validações.
- Cartões com fotografias ilustrativas e progresso das candidaturas.
- Limite de três candidaturas ativas por adotante.
- Prevenção de candidaturas duplicadas e validação antecipada do limite.
- Consulta do histórico de candidaturas.

### Área de funcionários

A API disponibiliza endpoints protegidos para:

- Consulta de animais disponíveis, indisponíveis e adotados.
- Filtragem de animais por estado, espécie, idade e porte.
- Criação, edição e eliminação de animais.
- Consulta e gestão de candidaturas.
- Consulta de relatórios de adoção.

A interface administrativa em React encontra-se em desenvolvimento.

## Tecnologias

| Área | Tecnologias |
|---|---|
| Estrutura e apresentação | HTML5, CSS3, Flexbox e Grid |
| Interatividade | JavaScript, DOM e eventos |
| SPA | React, Vite e React Router |
| Gestão de estado | React Hooks e Context API |
| Comunicação | Fetch API, HTTP e JSON |
| Backend | PHP, Laravel e Laravel Sanctum |
| Base de dados | SQLite |
| Publicação | Netlify e Alwaysdata |
| Controlo de versões | Git e GitHub |

## Arquitetura

A aplicação está organizada em três componentes principais.

```text
Utilizador
    |
    v
Front-end — Netlify
HTML, CSS, JavaScript e React
    |
    | HTTPS / JSON
    v
API REST — Alwaysdata
Laravel e Sanctum
    |
    v
Base de dados SQLite
```

O front-end comunica com a API através de pedidos HTTP.
Os pedidos protegidos utilizam autenticação por Bearer Token.

### Estrutura do repositório

```text
animal-adoption-api/
├── animal-adoption-frontend/
│   ├── public/
│   │   ├── landing/
│   │   ├── img/
│   │   └── media/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── css/
│       ├── pages/
│       ├── routes/
│       └── services/
├── app/
├── database/
├── routes/
├── docs/
├── README.md
└── REGISTO_IA.md
```

## Principais decisões técnicas

- **React e Vite:** organização da SPA em páginas e componentes
  reutilizáveis, com gestão de estado através de Hooks.
- **React Router** — organização das rotas públicas, exclusivas
  de visitantes e protegidas por autenticação e tipo de utilizador.
  - **Perfis dos animais** — utilização de funções reutilizáveis
  para traduções, fotografias e formatação dos dados. Os nomes,
  o sexo e as descrições individuais são dados demonstrativos
  complementares à informação disponibilizada pela API.
- **Context API:** centralização da sessão e partilha dos dados
  de autenticação entre componentes.
- **HTML, CSS e JavaScript puro:** desenvolvimento independente
  da página de apresentação, quiz e funcionalidades interativas.
- **Fetch API:** comunicação com o Laravel e tratamento dos estados
  de carregamento, ausência de resultados e erro.
- **Laravel Sanctum:** autenticação por token e autorização
  das operações protegidas no servidor.
- **SQLite:** reutilização da base de dados da API desenvolvida
  anteriormente, com ambientes local e de produção independentes.
- **Responsividade:** utilização de CSS próprio, Flexbox, Grid
  e media queries para adaptar a apresentação a diferentes ecrãs.
- **Publicação:** separação do alojamento do front-end e da API,
  permitindo executar a aplicação sem um servidor Laravel local.

## Instalação e execução

### Pré-requisitos

- Git
- Node.js 22.12 ou superior
- npm

Para executar também a API localmente, utilizar PHP 8.5,
Composer e suporte para SQLite e PDO SQLite.

### 1. Clonar o repositório

```bash
git clone https://github.com/BrendaSantos19/animal-adoption-api.git
cd animal-adoption-api
```

### 2. Instalar o front-end

```bash
cd animal-adoption-frontend
npm ci
```

### 3. Executar com a API online

Para testar a versão de produção sem instalar o backend localmente:

```bash
npm run build
npm run preview
```

Aceder ao endereço apresentado pelo Vite, normalmente
[http://localhost:4173](http://localhost:4173).

Os pedidos de escrita nesta versão podem alterar os dados
existentes na API online. Utilizar dados de demonstração.

### 4. Executar com a API local

Num terminal separado, a partir da raiz do repositório,
instalar as dependências do Laravel.

```bash
composer install
```

Numa instalação nova, copiar o ficheiro `.env.example` para
`.env` e confirmar que `DB_CONNECTION=sqlite`.

Criar o ficheiro `database/database.sqlite` caso ainda não exista.

Executar os seguintes comandos na raiz do repositório:

```bash
php artisan key:generate
php artisan migrate
php artisan db:seed --class=AnimalSeeder
php artisan serve
```

Executar o AnimalSeeder apenas numa tabela de animais vazia.

Na pasta `animal-adoption-frontend`, iniciar o Vite:

```bash
npm run dev
```

Aceder a [http://localhost:5173](http://localhost:5173).

### Configuração dos ambientes

| Ambiente | Endereço da API |
|---|---|
| Desenvolvimento local | `http://127.0.0.1:8000/api` |
| Produção | `https://novolar-api.alwaysdata.net/api` |

O serviço React utiliza a variável `VITE_API_URL` quando definida.
Na ausência de um valor, seleciona o endereço conforme o ambiente.

As páginas HTML utilizam `public/landing/config.js` e consideram
a porta 5173 em localhost como ambiente de desenvolvimento.

## Navegação principal

| Página | Rota |
|---|---|
| Início | `/` |
| Animais | `/animals` |
| Detalhes do animal | `/animals/:id` |
| Login | `/login` |
| Registo | `/register` |
| Perfil | `/perfil` |
| As minhas candidaturas | `/minhas-candidaturas` |
| Formulário de candidatura | `/candidatura/:id` |
| Apresentação HTML | `/landing/index.html` |
| Como adotar | `/landing/como-adotar.html` |
| Quiz | `/landing/quiz.html` |

## Requisitos do projeto

| Requisito | Implementação ou evidência |
|---|---|
| R1 | Página HTML semântica, CSS próprio, Flexbox e Grid |
| R2 | Vídeo de testemunho com legendas WebVTT |
| R3 | Quiz, carrossel e menu em JavaScript puro |
| R4 | SPA React com Vite, componentes reutilizáveis, estado, listagem, detalhe e formulários |
| R5 | Leitura de dados, registo, autenticação, submissão de candidaturas, Bearer Token e tratamento dos estados de carregamento, vazio e erro |
| R6 | Navegação por teclado e avaliação Lighthouse em validação |
| R7 | Repositório GitHub e alojamento no Netlify e Alwaysdata |
| R8 | README, documentação técnica e registo de IA em atualização |

## Testes e estado do desenvolvimento

Foram realizados testes funcionais manuais e de integração,
incluindo autenticação, proteção de rotas, consulta de animais,
quiz e gestão de candidaturas.

Foram também desenvolvidos testes automatizados da API
através do PHPUnit e do Laravel, utilizando SQLite em memória.

| Conjunto de testes | Testes aprovados | Verificações |
|---|---:|---:|
| Candidaturas | 8 | 50 |
| Visibilidade e permissões dos animais | 6 | 33 |
| Autenticação e respostas da API | 2 | 20 |
| **Total** | **16** | **103** |

A API publicada no Alwaysdata inclui a prevenção de candidaturas
duplicadas, a consulta dos animais associados às candidaturas e
a separação entre consultas públicas e administrativas.

Foram realizados testes de integração com a API online através
da pré-visualização da versão de produção do front-end, incluindo
autenticação, consulta de animais, candidaturas e permissões de acesso.

A aplicação encontra-se publicada no Netlify e ligada ao repositório
GitHub para publicação contínua a partir da branch `main`.

Foi validada a comunicação da versão publicada com a API do Alwaysdata,
incluindo a consulta de animais, autenticação, persistência da sessão
e acesso às candidaturas do utilizador.

Os resultados detalhados estão disponíveis em
[TESTES.md](docs/TESTES.md).

### Principais funcionalidades em desenvolvimento

- Persistência e validação da aptidão do quiz na API.
- Cancelamento de candidaturas e armazenamento da motivação.
- Validação da paginação com várias páginas de resultados.
- Gestão dos perfis individuais dos animais através da API.
- Edição do perfil e eliminação da conta.
- Interface de gestão de animais e candidaturas pelo staff.
- Revisão das regras de aprovação das candidaturas.

## Documentação complementar

- [Documentação da API](docs/API.md)
- [Documentação técnica do front-end](docs/DOCUMENTACAO_TECNICA.md)
- [Testes funcionais e resultados](docs/TESTES.md)
- [Registo de utilização de IA](REGISTO_IA.md)

## Utilização de inteligência artificial

Durante o desenvolvimento foram utilizadas ferramentas de inteligência
artificial para apoiar o planeamento, a compreensão de conceitos,
a geração e revisão de código, a resolução de problemas e os testes.

Os principais pedidos, as sugestões aproveitadas e os procedimentos
de verificação encontram-se documentados no ficheiro
[REGISTO_IA.md](REGISTO_IA.md).