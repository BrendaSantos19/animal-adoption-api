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

- Redirecionamento do logótipo para a página inicial React.
- Navegação interna através do componente Link.
- Integração com as páginas Como adotar, Quiz e Testemunhos.
- Transmissão do identificador do animal através da rota dinâmica.
- Preservação do animal selecionado após o login.
- Redirecionamento dos antigos endereços HTML das candidaturas
  para as respetivas páginas React.

Os ficheiros HTML antigos de consulta e submissão de candidaturas
foram mantidos como redirecionamentos para preservar a
compatibilidade com as ligações existentes.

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
- Redirecionamento dos antigos acessos à página `auth.html`
  para as páginas de login e registo desenvolvidas em React.
- Gestão da sessão das candidaturas através do AuthContext.
- Proteção das páginas de consulta e submissão para adotantes.
- Restrição do acesso ao login e registo com sessão válida.
- Recuperação do destino anterior após autenticação.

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

A existência e a validade da aprovação no quiz são consultadas
através da chave `quizPreAvaliacao` do localStorage.

Quando não existe aprovação válida, o botão de submissão
permanece desativado.

O quiz pode ser aberto num novo separador, permitindo manter
o formulário e o animal selecionado na página original.

A validade é novamente consultada quando o utilizador regressa
à página e no momento da submissão.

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
- A aptidão do quiz permanece armazenada no navegador.
- A validade da aptidão ainda não é confirmada pelo Laravel.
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
- `animais.html` — versão estática da listagem de animais.
- `detalhe.html` — versão estática dos detalhes do animal.
- `candidatura.html` — redirecionamento para o formulário React,
  preservando o identificador do animal.
- `minhas-candidaturas.html` — redirecionamento para a consulta
  das candidaturas em React.
- `auth.html` — redirecionamento para a autenticação em React.

A identidade visual Novo Lar foi aplicada às páginas de apresentação
e à página inicial da aplicação React.

Os contactos, horários e informações do abrigo encontram-se
organizados no rodapé.

### Listagem estática de animais

A implementação HTML da listagem inclui:

- Comunicação com o endpoint GET /api/animals.
- Normalização dos dados recebidos da API.
- Filtros dinâmicos.
- Gestão de favoritos através do localStorage.
- Acesso à página de detalhe.

A navegação principal utiliza atualmente a listagem React.
A versão HTML permanece disponível durante o processo
de migração das funcionalidades.

### Quiz de pré-avaliação

O quiz foi desenvolvido em JavaScript puro, recorrendo
à manipulação do DOM e ao tratamento de eventos.

Inclui:

- Cinco perguntas relacionadas com a preparação para adoção.
- Validação do preenchimento das respostas.
- Cálculo da pontuação.
- Aprovação a partir de quatro respostas corretas.
- Apresentação do resultado e da data de validade.
- Armazenamento local através da chave quizPreAvaliacao.

A validade é atualmente calculada para 180 dias.
A associação do resultado à conta do adotante está prevista
para uma próxima etapa.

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