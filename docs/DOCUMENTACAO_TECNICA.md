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

### Estados e visibilidade dos animais

A API foi adaptada para distinguir a consulta pública
da consulta administrativa.

| Estado | Tradução | Listagem pública | Listagem administrativa |
|---|---|---|---|
| available | Disponível | Sim | Sim |
| unavailable | Indisponível | Não | Sim |
| adopted | Adotado | Não | Sim |

A listagem React e a listagem HTML utilizam o mesmo endpoint
público, recebendo apenas os animais disponíveis.

A filtragem é realizada diretamente no Laravel antes da paginação,
garantindo que os totais correspondem aos animais que podem
efetivamente ser apresentados.

A consulta pública individual de animais indisponíveis ou adotados
devolve HTTP 404.

Foram também disponibilizados endpoints exclusivos para o staff
consultar todos os estados. A integração destes endpoints
na interface administrativa React permanece pendente.

A apresentação das fotografias nos detalhes, a descrição individual,
os filtros e a paginação na interface React encontram-se
em desenvolvimento.

## Candidaturas

As páginas de consulta e submissão de candidaturas encontram-se
atualmente implementadas em HTML e JavaScript puro, estando
prevista a sua migração para React.

### Submissão de candidaturas

O formulário comunica com o endpoint POST /api/applications
e utiliza o token do adotante autenticado.

Foram implementadas as seguintes validações no front-end:

- Existência de sessão e identificação do tipo de utilizador.
- Seleção de um animal.
- Preenchimento dos campos obrigatórios.
- Validação do formato do telefone.
- Aceitação dos termos.
- Verificação local da aptidão para adoção.
- Tratamento das respostas de erro da API.

A API valida ainda a disponibilidade do animal, o limite
de três candidaturas ativas e a existência de candidaturas
ativas duplicadas.

### Consulta das candidaturas

O endpoint GET /api/my-applications devolve as candidaturas
do adotante autenticado juntamente com os dados do animal associado.

A relação entre candidaturas e animais é carregada através
de Eager Loading do Eloquent.

Cada cartão apresenta:

- Raça do animal.
- Espécie traduzida para português.
- Idade.
- Porte traduzido para português.
- Data de submissão.
- Estado da candidatura.
- Linha temporal do processo.

Os dados recebidos da API relativos à identificação e às
características do animal são apresentados através de textContent.

Quando os dados do animal deixam de estar disponíveis devido
a uma remoção lógica, a interface mantém o registo da candidatura
e apresenta uma indicação de indisponibilidade.

### Gestão das candidaturas ativas

São consideradas ativas as candidaturas nos estados submitted
e under-review.

O botão de criação de candidatura permanece disponível enquanto
o adotante tiver menos de três candidaturas ativas.

A API impede a existência de uma nova candidatura ativa do mesmo
adotante ao mesmo animal através da validação implementada
no controlador.

A implementação das novas regras e da consulta relacionada
dos animais foi validada localmente e através da API publicada
no Alwaysdata.

### Integração com a API de produção

A comunicação do front-end com a API online foi testada através
da versão de produção gerada pelo Vite e executada em ambiente
de pré-visualização na porta 4173.

Foram utilizados os seguintes comandos:

```bash
npm run build
npm run preview
```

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
- `candidatura.html` — formulário de candidatura.
- `minhas-candidaturas.html` — consulta de candidaturas.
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
- Integração dos endpoints administrativos de animais na interface React do staff.
- Adaptação dos filtros e da apresentação dos animais à versão mobile.

### Candidaturas

- Migração das páginas de candidaturas para React.
- Melhoria da apresentação das candidaturas do utilizador.
- Consulta detalhada das candidaturas.
- Cancelamento de candidaturas.
- Revisão das validações e dos dados submetidos.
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