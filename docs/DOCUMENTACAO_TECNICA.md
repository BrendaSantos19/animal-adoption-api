# Novo Lar — Documentação técnica do front-end

[← Voltar ao README principal](../README.md)

Este documento apresenta a organização técnica do front-end,
a integração entre as páginas estáticas e a aplicação React,
a gestão de estado, a comunicação com a API e as principais
decisões de implementação.

## Índice

- [Estrutura do front-end](#estrutura-do-front-end)
- [Organização e integração das páginas](#organização-e-integração-das-páginas)
- [Componentes reutilizáveis](#componentes-reutilizáveis)
- [Rotas React](#rotas-react)
- [Comunicação com a API](#comunicação-com-a-api)
- [Autenticação e gestão de sessões](#autenticação-e-gestão-de-sessões)
- [Listagem e detalhes dos animais](#listagem-e-detalhes-dos-animais)
- [Candidaturas](#candidaturas)
- [Responsividade](#responsividade)
- [Implementação das páginas estáticas](#implementação-das-páginas-estáticas)
- [Funcionalidades em desenvolvimento](#funcionalidades-em-desenvolvimento)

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
│   ├── utils/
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
| AnimalCard.jsx | Cartão individual com fotografia, nome, raça, sexo, disponibilidade e acesso aos detalhes |
| AnimalFilters.jsx | Seleção de filtros por espécie, porte e idade, com apresentação expansível no mobile |
| ApplicationCard.jsx | Apresentação dos dados do animal, estado e progresso de cada candidatura |
| AuthLayout.jsx | Estrutura visual partilhada pelo login e registo |
| ProtectedRoute | Validação da sessão e controlo de acesso às rotas privadas |
| GuestRoute | Restrição do acesso ao login e registo para utilizadores autenticados |

Os componentes `ProtectedRoute` e `GuestRoute` encontram-se
definidos no ficheiro `src/routes/ProtectedRoute.jsx` e partilham
a lógica de validação da sessão.

### Gestão de estado e serviços

| Ficheiro | Responsabilidade |
|---|---|
| AuthContext.jsx | Gestão centralizada da autenticação e sincronização da sessão |
| AppRouter.jsx | Organização das rotas públicas e protegidas |
| api.js | Comunicação com a API Laravel e tratamento de respostas HTTP |
| config.js | Configuração do endereço da API nas páginas HTML |
| sessao.js | Funções da implementação HTML anterior, pendentes de revisão após a migração das candidaturas |
| animalUtils.js | Traduções, formatação da idade, identificação do animal e associação de fotografias |
| animalProfiles.js | Perfis individuais demonstrativos associados ao identificador e à raça do animal |

### QuizStatusCard

Ficheiro `src/components/QuizStatusCard.jsx`.

Componente responsável pela apresentação da pré-avaliação
no perfil do adotante.

Recebe os dados da API através de propriedades React e apresenta:

- Estado da pré-avaliação.
- Pontuação obtida.
- Data de realização.
- Data de validade da aprovação.
- Data da próxima tentativa após reprovação.
- Ações disponíveis de acordo com o estado do utilizador.
- Estados de carregamento e erro.

A informação detalhada permanece visível no desktop e pode
ser expandida no mobile através dos elementos HTML nativos
`details` e `summary`.

O componente é apresentado exclusivamente aos adotantes.

## Rotas React

A navegação da aplicação é gerida através do React Router,
com separação entre rotas públicas, rotas exclusivas de
visitantes e rotas protegidas.

| Rota | Página | Acesso |
|---|---|---|
| `/` | Página inicial | Público |
| `/animals` | Listagem de animais | Público |
| `/animals/:id` | Detalhes de um animal | Público |
| `/login` | Autenticação | Visitante |
| `/register` | Registo de utilizador | Visitante |
| `/perfil` | Perfil do utilizador | Autenticado |
| `/minhas-candidaturas` | Consulta das candidaturas | Adotante |
| `/candidatura/:id` | Formulário de candidatura | Adotante |
| `*` | Página não encontrada | Público |

### Integração entre HTML e React

A aplicação React funciona como ponto principal de navegação,
mantendo a integração com páginas estáticas desenvolvidas
em HTML, CSS e JavaScript puro.

Foram implementadas as seguintes funcionalidades:

- Encaminhamento direto das páginas estáticas para as rotas React.
- Navegação interna através do componente Link.
- Integração com as páginas Como adotar, Quiz e Testemunhos.
- Transmissão do identificador do animal através da rota dinâmica.
- Preservação do animal selecionado após o login.
- Redirecionamento dos antigos endereços HTML das candidaturas
  para as respetivas páginas React.

Após a migração das funcionalidades, foram eliminados os ficheiros
HTML duplicados da listagem de animais, detalhes, autenticação,
formulário de candidatura e consulta das candidaturas.

A navegação interna utiliza diretamente as rotas React.
Os antigos endereços HTML eliminados deixaram de possuir
redirecionamentos individuais.

### Proteção das rotas

O componente ProtectedRoute centraliza a validação do acesso
às páginas privadas.

O componente realiza as seguintes operações:

- Verificação da existência de uma sessão.
- Validação do token através do endpoint GET /api/me.
- Apresentação de um estado de carregamento.
- Redirecionamento para o login quando não existe sessão.
- Limpeza dos dados locais quando a API devolve HTTP 401.
- Tratamento de falhas temporárias de comunicação.
- Possibilidade de repetir a validação.
- Distinção entre logout voluntário e sessão inválida.
- Verificação dos tipos de utilizador autorizados.

A utilização de Outlet e useOutletContext permite disponibilizar
às páginas protegidas os dados já obtidos durante a validação
da sessão.

A página de perfil encontra-se disponível para utilizadores
autenticados. A consulta e a submissão de candidaturas estão
reservadas aos adotantes.

### Rotas exclusivas de visitantes

O componente GuestRoute reutiliza a lógica de validação
da sessão do ProtectedRoute.

Quando um utilizador autenticado tenta aceder às páginas de
login ou registo, a aplicação confirma a validade da sessão
e encaminha-o para a página inicial.

Quando a sessão deixa de ser válida, o utilizador pode voltar
a aceder aos formulários de autenticação.

### Redirecionamento após autenticação

Quando um visitante tenta aceder a uma página privada,
a aplicação guarda o destino através do estado de navegação
do React Router.

Após o login, o utilizador pode regressar ao perfil,
à consulta das candidaturas ou ao formulário do animal
anteriormente selecionado.

Os destinos permitidos são validados antes do redirecionamento.

A autorização dos pedidos protegidos continua a ser validada
no servidor através dos mecanismos de autenticação e
autorização do Laravel.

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
| GET | /api/my-applications | Consulta das candidaturas do adotante em React |
| POST | /api/applications | Submissão de candidaturas através do formulário React |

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

A consulta e submissão de candidaturas utilizam as funções
`getMyApplications()` e `createApplication()` do serviço
centralizado `src/services/api.js`.

O tratamento de erros das candidaturas considera os códigos
HTTP e os códigos específicos devolvidos pela API.

| Código da API | Situação |
|---|---|
| DUPLICATE_APPLICATION | Candidatura ativa já existente |
| APPLICATION_LIMIT_REACHED | Limite de candidaturas atingido |
| ANIMAL_ADOPTED | Animal já adotado |
| ANIMAL_UNAVAILABLE | Animal indisponível |
| ANIMAL_NOT_FOUND | Animal não encontrado |

As mensagens são apresentadas em português. As páginas incluem
também estados de carregamento, tratamento de falhas de ligação
e possibilidade de repetir a consulta.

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
- Gestão da sessão das candidaturas através do AuthContext.
- Proteção das páginas de consulta e submissão para adotantes.
- Restrição do acesso ao login e registo com sessão válida.
- Recuperação do destino anterior após autenticação.

### Persistência da pré-avaliação

A pré-avaliação para adoção passou a estar associada à conta
do adotante na base de dados SQLite.

Foi criada uma migration para acrescentar três campos à tabela
`adopters`, preservando os registos existentes.

| Campo | Tipo | Finalidade |
|---|---|---|
| `quiz_score` | Inteiro anulável | Pontuação da última avaliação |
| `quiz_completed_at` | Data e hora anulável | Momento da realização |
| `quiz_valid_until` | Data e hora anulável | Validade da aprovação |

Os campos são atualizados explicitamente pelo controlador
e não estão disponíveis para preenchimento em massa.

A implementação guarda o resultado mais recente de cada adotante.

### Regras de negócio

| Regra | Valor |
|---|---|
| Número de perguntas | 5 |
| Pontuação mínima | 4 |
| Validade da aprovação | 180 dias |
| Espera após reprovação | 30 dias |

A pontuação e as datas são calculadas pelo servidor.

Uma submissão com respostas inválidas não inicia o período
de espera. Uma tentativa bloqueada não altera o resultado
anterior nem reinicia os prazos.

Durante uma aprovação válida, a repetição do questionário
é impedida.

### Modelo Adopter

O modelo `app/Models/Adopter.php` centraliza as regras
da pré-avaliação.

| Método | Responsabilidade |
|---|---|
| `quizStatus()` | Determinar o estado da avaliação |
| `hasValidQuiz()` | Verificar a existência de aprovação válida |
| `quizRetryAt()` | Calcular a data da próxima tentativa após reprovação |
| `canTakeQuiz()` | Verificar se uma nova tentativa é permitida |
| `quizData()` | Organizar os dados devolvidos pela API |

As regras são definidas através das constantes
`QUIZ_MIN_SCORE`, `QUIZ_TOTAL_QUESTIONS`,
`QUIZ_VALIDITY_DAYS` e `QUIZ_RETRY_DAYS`.

### Estados da pré-avaliação

| Estado | Significado |
|---|---|
| `not_completed` | Questionário ainda não realizado |
| `failed` | Pontuação insuficiente |
| `valid` | Aprovação dentro do prazo |
| `expired` | Aprovação expirada |

O campo `can_take_quiz` indica a possibilidade de realizar
uma nova tentativa.

O campo `retry_at` identifica o fim do período de espera,
quando aplicável.

### Comunicação com a API

O controlador `app/Http/Controllers/QuizController.php`
recebe as respostas através de `POST /api/quiz`.

A rota utiliza autenticação de adotantes através do Laravel
Sanctum.

A API valida as cinco respostas, aceita apenas valores
inteiros entre zero e um, calcula a pontuação e guarda
o resultado na conta autenticada.

O endpoint `GET /api/me` devolve os dados da pré-avaliação
dentro do objeto `quiz` para os adotantes.

Os funcionários continuam a receber o respetivo perfil
sem informação de pré-avaliação.

### Serviço JavaScript das páginas estáticas

Foi desenvolvido o ficheiro `public/landing/quiz-api.js`
para disponibilizar a comunicação entre o questionário
HTML e a API.

| Função | Finalidade |
|---|---|
| `obterTokenQuiz()` | Recuperar e verificar os dados da sessão |
| `pedidoQuiz()` | Executar pedidos HTTP autenticados |
| `consultarAptidao()` | Consultar a pré-avaliação através do perfil |
| `submeterQuiz()` | Enviar as respostas para avaliação pelo servidor |

O serviço reutiliza o endereço definido em `config.js`
e a função `lerSessao()` existente em `sessao.js`.

A integração deste serviço com os eventos do formulário
em `quiz.js` permanece pendente.

### Perfil do utilizador

A página `Profile.jsx` utiliza os dados disponibilizados
pela rota protegida e apresenta o componente `QuizStatusCard`
aos adotantes.

Os resultados são atualizados após o regresso à página
e permitem repetir a consulta em caso de erro.

No desktop, os dados pessoais e a pré-avaliação são
apresentados em colunas.

No mobile, a informação secundária pode ser expandida.

O perfil dos funcionários mantém uma apresentação própria,
sem a secção da pré-avaliação.

## Listagem e detalhes dos animais

A aplicação React permite pesquisar animais disponíveis para
adoção e consultar os respetivos perfis individuais através
de rotas dinâmicas.

### Organização da implementação

| Ficheiro | Responsabilidade |
|---|---|
| Animals.jsx | Consulta, filtros, paginação e apresentação dos resultados |
| AnimalCard.jsx | Apresentação individual dos animais na listagem |
| AnimalFilters.jsx | Gestão dos campos e aplicação dos filtros |
| AnimalDetails.jsx | Consulta e apresentação dos detalhes individuais |
| animalUtils.js | Traduções, fotografias e formatação dos dados |
| animalProfiles.js | Informação demonstrativa complementar |
| animals.css | Estilos responsivos da listagem e filtros |
| animal-details.css | Estilos responsivos dos detalhes |

### Listagem dos animais

A página Animals utiliza a função getAnimals do serviço
centralizado de comunicação com a API.

A consulta é realizada através do endpoint GET /api/animals.

Os resultados são apresentados através de componentes AnimalCard,
gerados dinamicamente com o método map.

Cada cartão apresenta:

- Fotografia ilustrativa.
- Nome individual.
- Raça traduzida, quando aplicável.
- Sexo demonstrativo.
- Estado de disponibilidade.
- Ligação para os detalhes.

A interface contempla estados de carregamento, erro,
ausência de resultados e repetição da consulta.

### Pesquisa e filtros

O componente AnimalFilters permite selecionar os seguintes
critérios de pesquisa:

| Filtro | Parâmetro da API |
|---|---|
| Espécie | species |
| Porte | size |
| Idade exata em anos | age |
| Página | page |

Os parâmetros são construídos através de URLSearchParams
e enviados para a API Laravel.

Exemplo de pesquisa de gatos de porte pequeno:

```http
GET /api/animals?species=cat&size=small&page=1
```

Os filtros são aplicados no servidor antes da paginação.

A interface apresenta a quantidade de resultados encontrados
e permite limpar os filtros selecionados.

### Persistência dos filtros

A utilização de useSearchParams permite manter os filtros
no endereço da página.

Os critérios selecionados são recuperados após atualização
do navegador.

Ao abrir os detalhes de um animal, os parâmetros da pesquisa
são transmitidos através do estado de navegação do React Router.

As ligações de regresso à listagem recuperam a pesquisa anterior.

### Paginação

A API devolve metadados associados à consulta dos animais.

| Campo | Finalidade |
|---|---|
| total | Quantidade total de resultados |
| current_page | Página atual |
| last_page | Última página disponível |
| per_page | Quantidade máxima de animais por página |

A interface apresenta os controlos de paginação quando
existe mais de uma página de resultados.

As alterações aos filtros reiniciam a pesquisa na primeira
página.

Quando é solicitada uma página inexistente, a interface
permite regressar à primeira página disponível.

A API utiliza dez registos por página. A validação da navegação
entre várias páginas na interface permanece pendente devido
à quantidade atual de animais disponíveis.

### Detalhes individuais

A página AnimalDetails utiliza o identificador recebido através
de useParams para consultar o endpoint GET /api/animals/{id}.

A apresentação inclui:

- Fotografia ilustrativa correspondente à listagem.
- Nome e raça.
- Espécie, sexo, idade e porte.
- Estado de disponibilidade.
- Descrição individual.
- Características da personalidade.
- Preferências do animal.
- Características do lar pretendido.
- Ligação para o formulário React de candidatura.
- Regresso à pesquisa anterior.

As características principais são apresentadas através dos
elementos semânticos dl, dt e dd.

São tratados os estados de carregamento, identificadores
inválidos, animais inexistentes e falhas de comunicação.

### Perfis demonstrativos

O ficheiro animalProfiles.js contém oito perfis fictícios
criados para complementar a apresentação académica do projeto.

Cada perfil é associado ao identificador individual do animal
e é confirmada a correspondência da raça antes da sua utilização.

Os nomes, o sexo, as descrições, a personalidade, as preferências
e as informações sobre o lar pretendido são demonstrativos.

A espécie, raça, idade, porte e disponibilidade são obtidos
através da API Laravel.

A ausência de um perfil correspondente é tratada através
de valores alternativos na interface.

### Reutilização de funções

O ficheiro animalUtils.js centraliza funções utilizadas
na listagem, detalhes e candidaturas.

| Função | Finalidade |
|---|---|
| obterTituloAnimal | Obter o nome ou identificador do animal |
| obterImagemAnimal | Identificar a fotografia ilustrativa |
| obterSexoAnimal | Consultar o sexo demonstrativo |
| traduzirRaca | Traduzir a raça |
| traduzirEspecie | Traduzir a espécie |
| traduzirPorte | Traduzir o porte |
| formatarIdade | Apresentar a idade em português |

Esta organização reduz a duplicação de código e permite manter
a consistência da informação entre diferentes páginas React.

### Adaptação a dispositivos móveis

Na versão desktop, os filtros são apresentados diretamente
acima da listagem e os cartões são organizados em várias colunas.

Na versão mobile, os filtros são apresentados num painel
expansível, com indicação da quantidade de critérios ativos.

A página de detalhes apresenta a fotografia e a informação
principal em colunas no desktop e numa sequência vertical
no mobile.

As características principais são organizadas numa grelha
de quatro colunas nos ecrãs maiores e de duas colunas nos
ecrãs mais estreitos.

As preferências e informações complementares são apresentadas
em cartões no desktop e através de elementos details e summary
no mobile.

### Estados e visibilidade dos animais

A API distingue as consultas públicas das administrativas.

| Estado | Tradução | Listagem pública | Listagem administrativa |
|---|---|---|---|
| available | Disponível | Sim | Sim |
| unavailable | Indisponível | Não | Sim |
| adopted | Adotado | Não | Sim |

A listagem React e a listagem HTML utilizam o mesmo endpoint
público, recebendo apenas os animais disponíveis.

A consulta pública individual de animais indisponíveis ou
adotados devolve HTTP 404.

Foram disponibilizados endpoints exclusivos para o staff
consultar todos os estados.

A integração destes endpoints numa interface administrativa
React permanece pendente.

## Candidaturas

A consulta e a submissão de candidaturas foram migradas para
React, mantendo a integração com a API Laravel.

### Estrutura da implementação

| Ficheiro | Responsabilidade |
|---|---|
| MyApplications.jsx | Consulta e apresentação das candidaturas |
| ApplicationCard.jsx | Cartão reutilizável de candidatura |
| ApplicationForm.jsx | Formulário, validações e submissão |
| applications.css | Apresentação responsiva da listagem |
| application-form.css | Apresentação responsiva do formulário |
| api.js | Comunicação com os endpoints da API |

### Consulta das candidaturas

A página MyApplications utiliza o endpoint GET /api/my-applications
com o token do adotante autenticado.

A aplicação apresenta os seguintes estados:

- Carregamento dos dados.
- Lista vazia.
- Erro de comunicação com possibilidade de repetir o pedido.
- Listagem das candidaturas.
- Limite de candidaturas atingido.

As candidaturas são apresentadas por ordem decrescente
do identificador.

Cada cartão é gerado através do componente ApplicationCard
e apresenta:

- Fotografia ilustrativa associada à raça.
- Raça, espécie, idade e porte.
- Data de submissão.
- Estado da candidatura em português.
- Indicador visual do progresso.

Os dados do animal são obtidos através da relação Eloquent
incluída na resposta da API.

Quando o animal associado deixa de estar disponível para
consulta, o histórico da candidatura é preservado e a interface
apresenta uma indicação adequada.

### Estados das candidaturas

| Estado na API | Apresentação |
|---|---|
| submitted | Submetida |
| under-review | Em análise |
| approved | Aprovada |
| rejected | Rejeitada |

A progressão visual apresenta as etapas Submetida, Em análise
e Decisão. Após uma decisão, a última etapa identifica
a aprovação ou rejeição.

### Gestão do limite de candidaturas

São consideradas ativas as candidaturas nos estados
`submitted` e `under-review`.

A interface apresenta um contador e uma barra de progresso
com o número de candidaturas ativas.

O botão de criação de candidatura permanece disponível enquanto
o adotante tiver menos de três candidaturas ativas.

### Formulário de candidatura

O formulário é apresentado através da rota dinâmica
`/candidatura/:id` e encontra-se protegido para adotantes.

A página reutiliza os dados do perfil disponibilizados pelo
ProtectedRoute para preencher inicialmente o nome e o telefone.

A consulta dos detalhes do animal e das candidaturas existentes
é realizada através de Promise.all.

Esta abordagem permite verificar antecipadamente:

- Disponibilidade do animal.
- Existência de uma candidatura ativa ao mesmo animal.
- Limite de três candidaturas ativas.

Quando uma candidatura não pode ser iniciada, a interface
apresenta o motivo do bloqueio e ligações para consultar
as candidaturas ou escolher outro animal.

### Validação do formulário

Foram implementadas as seguintes validações no front-end:

- Autenticação e tipo de utilizador.
- Identificador válido do animal.
- Preenchimento dos campos obrigatórios.
- Telefone com nove dígitos.
- Preenchimento da motivação.
- Aceitação dos termos de adoção responsável.
- Verificação da validade da pré-avaliação.
- Desativação do botão durante a submissão.

O pedido é enviado através do endpoint POST /api/applications,
utilizando autenticação Bearer.

A API valida a disponibilidade do animal, as candidaturas
duplicadas e o limite máximo de candidaturas ativas.

Após uma submissão bem-sucedida, é apresentada uma confirmação
e uma ligação para consultar as candidaturas.

### Integração com o quiz

O formulário React de candidatura consulta a informação
da pré-avaliação associada ao perfil autenticado através
do endpoint `GET /api/me`.

A autorização para submeter uma candidatura deixou de depender
da chave `quizPreAvaliacao` do armazenamento local.

O formulário apresenta mensagens específicas para:

- Pré-avaliação ainda não realizada.
- Reprovação durante o período de espera.
- Disponibilidade de uma nova tentativa.
- Aprovação válida.
- Aprovação expirada.
- Erro na consulta da API.

O botão de submissão permanece desativado quando não existe
uma aprovação válida ou durante a consulta da pré-avaliação.

O questionário pode ser aberto num novo separador,
preservando os dados introduzidos no formulário.

Os eventos `focus` e `pageshow` permitem atualizar
a informação quando o utilizador regressa à página.

A validação definitiva é efetuada pelo Laravel durante
a criação da candidatura.

| Código de erro | HTTP | Significado |
|---|---|---|
| `QUIZ_NOT_COMPLETED` | 422 | Questionário não realizado |
| `QUIZ_FAILED` | 422 | Pré-avaliação reprovada |
| `QUIZ_EXPIRED` | 422 | Aprovação expirada |
| `QUIZ_INVALID` | 422 | Aptidão inválida |

As verificações de disponibilidade do animal, candidaturas
duplicadas e limite de três candidaturas ativas permanecem
aplicadas.

### Adaptação a dispositivos móveis

Na versão desktop, os cartões apresentam a fotografia,
as características do animal e o progresso da candidatura.

Na versão mobile, a informação inicial é reduzida à fotografia,
identificação do animal, estado e data. Os restantes dados
podem ser consultados através dos elementos details e summary.

O formulário apresenta duas colunas no desktop. No mobile,
o animal é apresentado num cartão compacto e os campos são
organizados numa única coluna.

### Limitações atuais

- As fotografias são ilustrativas e associadas à raça.
- A integração dos eventos do formulário HTML do quiz com a API
  permanece pendente.
- A nova implementação da pré-avaliação aguarda publicação
  e validação no ambiente de produção.
- A motivação e os contactos específicos introduzidos
  na candidatura ainda não são guardados pela API.
- O cancelamento de candidaturas permanece por implementar.

### Integração com a API de produção

A comunicação do front-end com a API online foi anteriormente
testada através da versão de produção gerada pelo Vite
e executada na porta 4173.

```bash
npm run build
npm run preview
```

As páginas React de consulta e submissão de candidaturas
foram testadas localmente e através da API publicada no
Alwaysdata.

Foram confirmados o carregamento das candidaturas existentes,
os bloqueios antecipados, a submissão com HTTP 201 e a
persistência dos dados após atualização da página.

A validação da aplicação publicada no Netlify permanece
pendente.

## Responsividade

- Utilização de Flexbox, CSS Grid e media queries.
- Menu de navegação adaptado a dispositivos móveis.
- Imagens e vídeos ajustados à largura disponível.
- Apresentação das histórias de sucesso em carrossel no mobile.
- Adaptação dos formulários de autenticação a diferentes dimensões
  de ecrã.

## Implementação das páginas estáticas

### Identidade visual e navegação

As páginas estáticas utilizam HTML semântico, CSS próprio
e JavaScript puro.

Foram desenvolvidas e adaptadas as seguintes páginas:

- `index.html` — apresentação do projeto.
- `como-adotar.html` — processo de adoção e perguntas frequentes.
- `quiz.html` — pré-avaliação de aptidão para adoção.

A identidade visual Novo Lar foi aplicada às páginas de apresentação
e à página inicial da aplicação React.

Os contactos, horários e informações do abrigo encontram-se
organizados no rodapé.

### Consolidação das páginas HTML e React

Após a migração das funcionalidades para React, foram removidas
as implementações HTML duplicadas e atualizadas as ligações internas.

As páginas estáticas mantidas correspondem à apresentação
institucional, ao processo de adoção e ao questionário
em JavaScript puro.

Foram removidas funções JavaScript anteriormente utilizadas
pelas candidaturas HTML e regras CSS sem utilização nas páginas
React de autenticação e perfil.

Os estilos e scripts partilhados com as páginas estáticas
foram preservados para revisão conjunta.

### Alterações relativamente aos protótipos

A funcionalidade de favoritos representada nos wireframes
iniciais não foi mantida na versão React.

Durante o desenvolvimento, optou-se por concentrar o trabalho
na pesquisa de animais, consulta de detalhes, autenticação
e acompanhamento das candidaturas.

### Quiz de pré-avaliação

O questionário utiliza JavaScript puro, manipulação do DOM
e tratamento de eventos.

A implementação atual da interface HTML permite preencher
as cinco perguntas, validar respostas em falta e apresentar
um resultado calculado localmente.

Foi entretanto desenvolvido um serviço separado para comunicar
com a API Laravel e associar o resultado à conta autenticada.

A ligação dos eventos do formulário ao serviço `quiz-api.js`
permanece pendente.

Foi identificado que a interface ainda permite apresentar
um resultado sem autenticação. O endpoint Laravel já impede
a submissão de visitantes e funcionários.

A correção deverá garantir a utilização do resultado do servidor,
a validação da sessão e a apresentação dos períodos de validade
e de espera.

### Testemunhos e multimédia

A página de apresentação inclui uma secção dedicada
às histórias de adoção.

Foi integrado um vídeo com controlos de reprodução
e um ficheiro de legendas em formato WebVTT.

| Recurso | Localização |
|---|---|
| Vídeo | `public/media/testemunho-max.mp4` |
| Legendas | `public/media/testemunho-max.vtt` |
| JavaScript do carrossel | `public/landing/historias.js` |
| JavaScript do quiz | `public/landing/quiz.js` |
| JavaScript do menu | `public/landing/menu.js` |

Os recursos multimédia encontram-se organizados na pasta
public do front-end, permitindo a sua inclusão na versão
de produção gerada pelo Vite.

### Página inicial React

O componente Home.jsx apresenta a página inicial da aplicação React,
mantendo uma identidade visual consistente com as páginas estáticas
e permitindo o acesso às funcionalidades principais.

## Funcionalidades em desenvolvimento

### Autenticação e perfil

- Edição dos dados pessoais.
- Eliminação da conta.
- Aplicação do ProtectedRoute às futuras páginas privadas.
- Implementação e validação das futuras rotas exclusivas do staff.
- Atualização dinâmica do cabeçalho das páginas HTML.
- Validação adicional do comportamento perante tokens expirados.

### Animais

- Validação da paginação com várias páginas de resultados.
- Gestão dos perfis individuais através da API.
- Armazenamento de fotografias individuais dos animais.
- Integração das consultas administrativas na interface do staff.
- Possibilidade futura de pesquisa por sexo após suporte da API.

### Candidaturas

- Consulta detalhada de cada candidatura.
- Cancelamento de candidaturas pelo adotante.
- Armazenamento da motivação apresentada pelo adotante.
- Revisão dos contactos e restantes dados específicos da candidatura.
- Encerramento automático das restantes candidaturas ativas após adoção.
- Prevenção de múltiplas aprovações para o mesmo animal.
- Integração futura de fotografias individuais provenientes da API.

### Quiz de pré-avaliação

- Integrar os eventos do formulário HTML com o serviço `quiz-api.js`.
- Impedir a submissão do questionário por visitantes e funcionários.
- Substituir o cálculo local pelo resultado devolvido pelo Laravel.
- Apresentar a validade da aprovação e a data da próxima tentativa.
- Validar a recuperação da aptidão em dispositivos diferentes.
- Publicar e testar a implementação completa em produção.

### Área de funcionários

- Dashboard de gestão.
- Gestão de animais e candidaturas.
- Consulta de relatórios de adoção.

### Interface e validação

- Adaptação dos conteúdos e filtros à experiência mobile.
- Melhorias de acessibilidade e legibilidade.
- Validação completa da integração com a API online.
- Testes finais da aplicação publicada no Netlify.