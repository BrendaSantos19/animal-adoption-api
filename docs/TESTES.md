# Novo Lar — Testes e validação

[← Voltar ao README principal](../README.md)

## Objetivo e metodologia

Durante o desenvolvimento foram realizados testes funcionais manuais
no navegador, testes de integração entre o front-end e a API Laravel,
verificações de código e testes de compilação da aplicação.

Os testes tiveram como objetivo validar o percurso de um utilizador,
desde o registo de uma conta até à submissão e consulta de candidaturas
de adoção.

## Ambiente de testes

| Componente | Configuração |
|---|---|
| Front-end | React, Vite, HTML, CSS e JavaScript |
| Execução do front-end | Pré-visualização local e publicação no Netlify |
| Endereço de teste local | http://localhost:4173 |
| Endereço público | https://novo-lar-adocao.netlify.app/ |
| Backend | Laravel 13.9.0 |
| PHP | 8.5 |
| Alojamento da API | Alwaysdata |
| Base de dados | SQLite |
| Autenticação | Laravel Sanctum |
| Ferramentas de verificação | DevTools, Network e Local Storage |

Os testes foram realizados com uma conta de demonstração e dados
fictícios, utilizando a API alojada no servidor de produção.

## Testes de infraestrutura e integração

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

## Testes automatizados da API

Foram desenvolvidos testes de integração da API Laravel através
do PHPUnit, utilizando pedidos HTTP simulados, autenticação
de utilizadores fictícios e verificações da base de dados.

### Ambiente dos testes automatizados

| Componente | Configuração |
|---|---|
| Framework | Laravel 13 |
| Ferramenta | PHPUnit 12.5.25 |
| Tipo de teste | Feature Tests |
| Base de dados | SQLite em memória |
| Isolamento dos dados | RefreshDatabase |
| Autenticação | Laravel Sanctum e actingAs |

Os testes utilizam dados fictícios e uma base de dados temporária,
independente das bases de dados de desenvolvimento e produção.

### Testes das candidaturas

Ficheiro [ApplicationTest.php](../tests/Feature/ApplicationTest.php)

| ID | Cenário | Resultado |
|---|---|---|
| AT01 | Impedir candidaturas sem autenticação | Aprovado |
| AT02 | Impedir candidaturas duplicadas e permitir outro animal | Aprovado |
| AT03 | Bloquear duplicação durante análise e permitir nova tentativa após rejeição | Aprovado |
| AT04 | Permitir candidatos diferentes ao mesmo animal e restringir a consulta às próprias candidaturas | Aprovado |
| AT05 | Impedir mais de três candidaturas ativas por adotante | Aprovado |
| AT06 | Bloquear candidaturas a animais indisponíveis e adotados | Aprovado |
| AT07 | Incluir os dados do animal associado à candidatura | Aprovado |
| AT08 | Preservar a candidatura após remoção lógica do animal | Aprovado |

Resultado de oito testes aprovados e cinquenta verificações.

### Testes de visibilidade e permissões dos animais

Ficheiro [AnimalVisibilityTest.php](../tests/Feature/AnimalVisibilityTest.php)

| ID | Cenário | Resultado |
|---|---|---|
| AT09 | Apresentar publicamente apenas animais disponíveis e restringir detalhes | Aprovado |
| AT10 | Impedir acesso administrativo sem autenticação | Aprovado |
| AT11 | Impedir acesso administrativo com token de adotante | Aprovado |
| AT12 | Permitir ao staff consultar e filtrar todos os estados | Aprovado |
| AT13 | Contabilizar apenas animais disponíveis na paginação pública | Aprovado |
| AT14 | Preservar o animal adotado no histórico de candidaturas | Aprovado |

Resultado de seis testes aprovados e trinta e três verificações.

### Testes de autenticação e respostas da API

Ficheiro [ApiAuthenticationTest.php](../tests/Feature/ApiAuthenticationTest.php)

Estes testes foram desenvolvidos após a identificação de um
erro HTTP 500 no acesso direto através do navegador a rotas
protegidas da API.

| ID | Cenário | Resultado |
|---|---|---|
| AT15 | Garantir que pedidos HTML sem autenticação recebem HTTP 401 e uma resposta JSON nas rotas protegidas testadas | Aprovado |
| AT16 | Garantir que pedidos JSON sem autenticação continuam a receber HTTP 401 nas consultas administrativas | Aprovado |

O teste AT15 foi inicialmente executado antes da correção,
permitindo reproduzir o erro HTTP 500 e identificar a exceção
associada à inexistência da rota de login no Laravel.

Após a alteração da configuração de autenticação e tratamento
de exceções, os dois testes foram aprovados.

Resultado de dois testes aprovados e vinte verificações.

### Execução dos testes

Na raiz do repositório, com as dependências de desenvolvimento
do Composer instaladas e o ambiente de testes configurado,
é possível executar cada conjunto de testes individualmente.

**Testes das candidaturas**

```bash
php artisan test --filter=ApplicationTest
```

**Testes de visibilidade e permissões dos animais**

```bash
php artisan test --filter=AnimalVisibilityTest
```

**Testes de autenticação e respostas da API**

```bash
php artisan test --filter=ApiAuthenticationTest
```

**Execução conjunta dos três conjuntos de testes**

```bash
php artisan test --filter="ApplicationTest|AnimalVisibilityTest|ApiAuthenticationTest"
```

### Resultado global

| Conjunto | Testes | Verificações | Estado |
|---|---:|---:|---|
| ApplicationTest | 8 | 50 | Aprovado |
| AnimalVisibilityTest | 6 | 33 | Aprovado |
| ApiAuthenticationTest | 2 | 20 | Aprovado |
| **Total** | **16** | **103** | **Aprovado** |

Os testes foram executados com sucesso no ambiente local
em 26/12/2026, utilizando SQLite em memória.

Os resultados correspondem exclusivamente aos três conjuntos
de testes desenvolvidos para estas funcionalidades.

### Validação em ambiente de produção

A API publicada no Alwaysdata foi submetida a testes funcionais
de integração com a versão de produção do front-end executada
através do Vite Preview.

A correção do erro HTTP 500 em pedidos HTML não autenticados
foi publicada e validada no Alwaysdata.

Os quatro endpoints protegidos testados passaram a devolver
HTTP 401 em formato JSON sem autenticação.

Os resultados encontram-se na secção de testes de integração
com a API online.

## Testes funcionais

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
| T15 | Consulta das candidaturas submetidas | Aprovado após correção local | A consulta passou a incluir os dados dos animais associados. A interface apresenta raça, espécie, idade e porte. |
| T16 | Candidatura a animais indisponíveis e adotados | Aprovado nos cenários corrigidos | A API bloqueou as candidaturas com HTTP 422. Após a correção, foram apresentadas mensagens específicas e o botão foi desativado nos detalhes React. |
| T17 | Limite de três candidaturas ativas | Aprovado | A terceira candidatura foi aceite, o botão foi ocultado e a quarta candidatura foi bloqueada com HTTP 422. Após a correção, o formulário passou a apresentar a mensagem específica do limite atingido. |
| T18 | Candidatura duplicada ao mesmo animal | Aprovado após correção local | Inicialmente a API permitia a duplicação com HTTP 201. Após a correção, a segunda candidatura ativa ao mesmo animal é bloqueada com HTTP 409. |
| T19 | Recuperação de candidaturas após novo login | Aprovado | As três candidaturas permaneceram associadas à conta. |
| T20 | Recuperação da aptidão após novo login | Reprovado | O resultado do quiz foi eliminado no logout e não foi recuperado após nova autenticação. |
| T21 | Acesso ao perfil sem autenticação | Aprovado | O utilizador foi encaminhado para o login sem apresentação dos dados privados. |
| T22 | Regresso à página protegida após login | Aprovado | Após tentar aceder ao perfil sem sessão, o utilizador regressou ao perfil depois de se autenticar. |
| T23 | Validação da sessão através da API | Aprovado | A consulta ao endpoint GET /api/me permitiu apresentar os dados do utilizador autenticado. |
| T24 | Logout voluntário após centralização das rotas | Aprovado | A sessão foi encerrada e o utilizador regressou à página inicial. |
| T25 | Login normal através da Navbar | Aprovado | O utilizador foi encaminhado para a página inicial após autenticação. |
| T26 | Falha temporária de comunicação durante a validação | Aprovado | Foi apresentada uma mensagem de erro e foi possível repetir a validação após recuperar a ligação, sem perder a sessão. |

## Testes de regressão após as correções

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

## Validação do quiz de pré-avaliação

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

## Validação das regras de negócio das candidaturas

| Regra | Estado atual |
|---|---|
| Exigir autenticação para consultar candidaturas | Implementada e testada |
| Impedir a submissão de formulários incompletos | Implementada no front-end |
| Exigir a aceitação dos termos | Implementada no front-end |
| Exigir aptidão válida para adoção | Implementada apenas no front-end |
| Impedir candidaturas a animais indisponíveis | Implementada e testada na API |
| Impedir candidaturas a animais adotados | Implementada e testada na API |
| Limitar cada adotante a três candidaturas ativas | Implementada e testada |
| Impedir candidaturas ativas duplicadas | Implementada e testada localmente |
| Permitir candidaturas de adotantes diferentes ao mesmo animal | Implementada e testada localmente |
| Preservar animais adotados no histórico das candidaturas | Implementada e testada localmente |
| Restringir a listagem pública aos animais disponíveis | Implementada e testada localmente |
| Permitir a consulta administrativa de todos os estados | Implementada e testada localmente |
| Encerrar candidaturas concorrentes após aprovação | Por implementar |
| Permitir o cancelamento de candidaturas | Por implementar |

## Problemas identificados e corrigidos

Durante os testes funcionais foram identificados problemas
de navegação, validação e comunicação com a API.

Após a implementação das correções, foram repetidos os cenários
afetados para verificar o comportamento da aplicação.

| Problema identificado | Correção realizada |
|---|---|
| Mensagem genérica no registo com email duplicado | Tratamento da resposta HTTP 422 e apresentação de uma mensagem específica |
| Mensagens genéricas nos erros de autenticação | Centralização do tratamento de erros através do serviço da API |
| Mensagens genéricas nas candidaturas | Interpretação das respostas devolvidas pelo Laravel |
| Redirecionamento incorreto após logout | Regresso à página inicial após terminar sessão |
| Logótipo encaminhava para a página inicial HTML | Uniformização do destino para a página inicial React |
| Navegação inconsistente entre páginas HTML e React | Atualização das ligações da navegação principal |
| Ausência de acesso à candidatura nos detalhes React | Integração do formulário HTML com o identificador do animal |
| Características dos animais apresentadas em inglês | Tradução das informações na página de detalhe React |
| Possibilidade de iniciar uma candidatura a partir dos detalhes React de um animal indisponível | Desativação do botão conforme o estado do animal |
| Ausência de controlo centralizado do acesso ao perfil | Implementação do componente ProtectedRoute |
| Perda do destino pretendido após autenticação | Redirecionamento para o perfil quando o login é iniciado através de uma rota protegida |
| Falha temporária na consulta do perfil | Apresentação de mensagem de erro e possibilidade de repetir a validação |
| Possibilidade de criar candidaturas ativas duplicadas | Implementação da validação por adotante, animal e estado ativo, com resposta HTTP 409 |
| Apresentação de Animal #1 em vez dos dados do animal | Carregamento da relação Eloquent e apresentação das características na interface |
| Apresentação pública de animais indisponíveis e adotados | Restrição das consultas públicas ao estado available |
| Ausência de separação entre consultas públicas e administrativas | Criação de endpoints específicos para o staff e validação das permissões |

## Acompanhamento de problemas e limitações

A tabela apresenta os problemas identificados durante os testes
funcionais e a análise do código, incluindo as correções realizadas
e as validações ainda necessárias.

| ID | Problema ou limitação | Estado |
|---|---|---|
| P01 | Cabeçalho das páginas HTML não acompanha dinamicamente a autenticação | Pendente |
| P02 | Existência temporária de páginas HTML e React com funcionalidades semelhantes | Pendente |
| P03 | Dados adicionais do formulário de candidatura não são guardados integralmente na API | Pendente |
| P04 | Resultado do quiz armazenado apenas no navegador | Pendente |
| P05 | Ausência de validação da aptidão diretamente no servidor | Pendente |
| P06 | Tratamento incompleto das candidaturas concorrentes após aprovação | Pendente |
| P07 | Ausência de cancelamento de candidaturas pelo adotante | Pendente |
| P08 | Avisos identificados durante a análise de código com lint | A rever |
| P09 | Erro HTTP 500 no acesso direto a rotas protegidas sem autenticação | Corrigido e validado no Alwaysdata |
| P10 | Página de login acessível com sessão autenticada | Corrigido com GuestRoute e testado localmente |
| P11 | Comportamento da página de registo com sessão autenticada | Corrigido com GuestRoute e testado localmente |
| P12 | Formulário de candidatura acessível antes da autenticação | Corrigido através de ProtectedRoute |
| P13 | Ausência de bloqueio antecipado de candidaturas duplicadas | Corrigido e testado localmente |
| P14 | Ausência de bloqueio antecipado quando o limite é atingido | Corrigido e testado localmente |
| P15 | Cartões das candidaturas sem fotografias e com apresentação visual a melhorar | Corrigido através de ApplicationCard |
| P16 | Adaptação do conteúdo das candidaturas a dispositivos móveis | Implementada e verificada em simulação mobile |

## Melhorias previstas

- Uniformizar a apresentação da sessão nas páginas estáticas.
- Guardar os dados relevantes submetidos pelo adotante.
- Permitir o cancelamento de candidaturas.
- Associar o resultado e a validade do quiz à conta do utilizador.
- Validar a aptidão para adoção diretamente na API.
- Rever as regras de aprovação e encerramento das candidaturas.
- Implementar as futuras páginas exclusivas do staff.
- Validar a navegação entre várias páginas de resultados.
- Integrar os perfis individuais dos animais na API.
- Rever a qualidade e correspondência das fotografias ilustrativas.
- Rever os avisos identificados pelo lint.
- Concluir a validação da versão publicada em dispositivos móveis.
- Confirmar a publicação automática após um novo push para a branch main.

## Acompanhamento dos testes adicionais

A tabela seguinte acompanha os testes adicionais definidos
durante o desenvolvimento e a correção das funcionalidades.

Os resultados distinguem os testes realizados localmente
dos testes de integração realizados com a API publicada
no Alwaysdata.

| ID | Cenário de teste | Estado |
|---|---|---|
| T27 | Acesso ao perfil com token anteriormente válido que tenha sido revogado ou expirado | Pendente |
| T28 | Restrição de acesso às páginas exclusivas de adotantes e funcionários | Parcialmente validado |
| T29 | Bloqueio de candidaturas ativas duplicadas após correção | Aprovado localmente e com a API online |
| T30 | Consulta dos dados completos do animal associado à candidatura | Aprovado localmente e com a API online |
| T31 | Apresentação pública exclusiva de animais disponíveis | Aprovado localmente e com a API online |
| T32 | Edição dos dados pessoais | Pendente |
| T33 | Eliminação da conta | Pendente |
| T34 | Cancelamento de candidaturas | Pendente |
| T35 | Recuperação da aptidão após novo login | Não aprovado — aptidão removida ao terminar sessão |
| T36 | Recuperação da aptidão noutro dispositivo | Pendente |
| T37 | Bloqueio da candidatura com aptidão expirada através da API | Pendente |
| T38 | Aprovação e rejeição de candidaturas pelo staff | Pendente |
| T39 | Encerramento das candidaturas concorrentes após adoção | Pendente |
| T40 | Prevenção de múltiplas aprovações para o mesmo animal | Pendente |
| T41 | Validação da versão mais recente publicada no Netlify | Aprovado |
| T42 | Validação final da navegação por teclado | Pendente |
| T43 | Avaliação de acessibilidade através do Lighthouse | Pendente |
| T44 | Validação da responsividade em diferentes dispositivos | Pendente |

## Testes funcionais da migração das candidaturas para React

### Ambiente

| Elemento | Configuração |
|---|---|
| Data | 27/12/2026 |
| Front-end | React e Vite |
| API | Laravel local |
| Endereço do front-end | http://localhost:5173 |
| Endereço da API | http://127.0.0.1:8000/api |
| Tipo de testes | Funcionais e visuais manuais |

### Proteção das rotas

| ID | Cenário | Resultado |
|---|---|---|
| T45 | Acesso ao login sem autenticação | Aprovado |
| T46 | Acesso ao registo sem autenticação | Aprovado |
| T47 | Redirecionamento do login com sessão válida | Aprovado |
| T48 | Redirecionamento do registo com sessão válida | Aprovado |
| T49 | Manutenção da proteção do perfil após a implementação de GuestRoute | Aprovado |
| T50 | Acesso às candidaturas reservado a adotantes | Implementado, validação adicional com staff pendente |

### Consulta das candidaturas em React

| ID | Cenário | Resultado |
|---|---|---|
| T51 | Consulta das candidaturas através da API | Aprovado |
| T52 | Apresentação de fotografias ilustrativas | Aprovado |
| T53 | Apresentação das características do animal | Aprovado |
| T54 | Apresentação do estado e progresso da candidatura | Aprovado |
| T55 | Contagem das candidaturas ativas | Aprovado |
| T56 | Apresentação do botão de nova candidatura abaixo do limite | Aprovado |
| T57 | Expansão dos detalhes dos cartões em mobile | Aprovado |
| T58 | Navegação para as candidaturas através da aplicação React | Aprovado |
| T59 | Redirecionamento da antiga página HTML de candidaturas | Aprovado |

### Formulário de candidatura em React

| ID | Cenário | Resultado |
|---|---|---|
| T60 | Apresentação dos dados e fotografia do animal selecionado | Aprovado |
| T61 | Preenchimento inicial dos dados do perfil | Aprovado |
| T62 | Apresentação da validade da pré-avaliação | Aprovado |
| T63 | Desativação do botão de submissão sem aptidão válida | Implementado |
| T64 | Preservação do formulário durante a realização do quiz noutro separador | Implementado |
| T65 | Validação dos campos obrigatórios e do telefone | Implementado |
| T66 | Bloqueio da submissão sem aceitação dos termos | Aprovado |
| T67 | Apresentação da confirmação após submissão | Aprovado |
| T68 | Bloqueio antecipado de uma candidatura duplicada | Aprovado |
| T69 | Bloqueio antecipado quando existem três candidaturas ativas | Aprovado |
| T70 | Tratamento de animais indisponíveis ou adotados | Aprovado |
| T71 | Preservação do animal selecionado após autenticação | Implementado |
| T72 | Compatibilidade com o endereço antigo do formulário HTML | Implementado |

### Apresentação responsiva

Foram analisadas as páginas de consulta e submissão de
candidaturas em desktop e em simulação de dispositivos móveis.

Na listagem, a versão mobile apresenta cartões compactos
com informação adicional expansível.

No formulário, a apresentação passa de duas colunas para
uma coluna, com redução da informação secundária do animal
e reorganização dos botões.

Foram verificadas visualmente a apresentação dos dados,
as mensagens de erro, a confirmação de submissão e as
mensagens de bloqueio.

### Validação técnica

| Verificação | Resultado |
|---|---|
| Compilação de produção com Vite | Concluída sem erros |
| Módulos processados | 45 |
| Análise com Oxlint | 6 avisos já existentes |
| Novos avisos identificados nesta alteração | Nenhum |

Os cenários identificados como implementados necessitam
de confirmação individual dos respetivos resultados.

### Repetição dos testes das candidaturas com a API online

A versão React das candidaturas foi posteriormente testada
através do Vite Preview, utilizando a API publicada no
Alwaysdata.

| Cenário | Resultado |
|---|---|
| Proteção das páginas de login e registo | Aprovado |
| Regresso às candidaturas após autenticação | Aprovado |
| Consulta das três candidaturas existentes | Aprovado |
| Apresentação de fotografias e indicadores de progresso | Aprovado |
| Contador e barra de limite atingido | Aprovado |
| Ocultação da opção de nova candidatura no limite | Aprovado |
| Apresentação mobile dos cartões | Aprovado |
| Bloqueio antecipado de candidatura duplicada | Aprovado |
| Bloqueio antecipado do limite de candidaturas | Aprovado |
| Redirecionamento do antigo formulário HTML | Aprovado |
| Submissão de uma nova candidatura | HTTP 201 |
| Atualização do contador para uma de três candidaturas | Aprovado |
| Persistência da candidatura após F5 | Aprovado |
| Terminação da sessão | Aprovado |

A consulta das candidaturas foi validada na versão publicada
no Netlify, com autenticação através da API do Alwaysdata
e manutenção da sessão após a atualização da página.

## Testes funcionais da listagem e detalhes dos animais

### Ambiente de testes

| Elemento | Configuração |
|---|---|
| Data | 30/12/2026 |
| Front-end | React e Vite |
| API | Laravel |
| Tipo de testes | Funcionais e visuais manuais |
| Dispositivos | Desktop e simulação mobile |

### Listagem e filtros

| ID | Cenário | Resultado |
|---|---|---|
| T73 | Apresentação dos quatro animais disponíveis | Aprovado |
| T74 | Apresentação das fotografias ilustrativas | Aprovado |
| T75 | Apresentação do estado de disponibilidade | Aprovado |
| T76 | Filtragem por espécie | Aprovado |
| T77 | Filtragem por porte | Aprovado |
| T78 | Filtragem por idade | Aprovado |
| T79 | Combinação de diferentes filtros | Aprovado |
| T80 | Limpeza dos filtros | Aprovado |
| T81 | Apresentação da quantidade de resultados | Aprovado |
| T82 | Tratamento de pesquisas sem resultados | Aprovado |
| T83 | Persistência dos filtros após atualização da página | Aprovado |
| T84 | Apresentação expansível dos filtros no mobile | Aprovado |
| T85 | Tratamento de uma página de resultados inexistente | Aprovado |
| T86 | Navegação entre várias páginas de resultados existentes | Pendente |

### Resultados das pesquisas

| Critério | Resultado observado |
|---|---|
| Sem filtros | 4 animais |
| Cães | 2 animais |
| Gatos | 2 animais |
| Porte grande | 2 animais |
| Idade de três anos | 2 animais |
| Gato de porte pequeno com um ano | 1 animal |
| Cão de porte pequeno | 0 animais |

### Detalhes e perfis individuais

| ID | Cenário | Resultado |
|---|---|---|
| T87 | Apresentação do nome individual e da raça nos cartões | Aprovado |
| T88 | Correspondência da fotografia entre listagem e detalhes | Aprovado |
| T89 | Apresentação das características individuais | Aprovado |
| T90 | Apresentação da descrição e personalidade | Aprovado |
| T91 | Apresentação das preferências e do lar pretendido | Aprovado |
| T92 | Regresso à listagem com preservação dos filtros | Aprovado |
| T93 | Apresentação expansível dos detalhes adicionais no mobile | Aprovado |
| T94 | Consistência dos nomes entre detalhes e candidaturas | Aprovado |
| T95 | Manutenção das restrições de animais indisponíveis e adotados | Aprovado |
| T96 | Associação do sexo aos oito perfis demonstrativos | Verificado através do código |
| T97 | Apresentação visual do sexo nos cartões e detalhes | Aprovado |

### Verificação da compilação

| Verificação | Resultado |
|---|---|
| Compilação de produção com Vite | Concluída sem erros |
| Módulos processados | 50 |
| Análise com Oxlint | 6 avisos já existentes |
| Novos erros identificados | Nenhum |

### Limitações dos testes

A API disponibiliza quatro animais para consulta pública
e utiliza dez registos por página.

A navegação entre duas ou mais páginas de resultados existentes
permanece pendente de validação na interface.

Os perfis individuais são demonstrativos e complementam os
dados recebidos da API.

Foi confirmada a publicação da versão atualizada das páginas
de animais no Netlify e a comunicação com a API online.
A validação visual final em dispositivos móveis permanece pendente.

## Testes de integração com a API online

### Ambiente de testes

| Elemento | Configuração |
|---|---|
| Front-end | React, Vite e páginas HTML |
| Execução | Vite Preview |
| Endereço local | http://127.0.0.1:4173 |
| API | https://novolar-api.alwaysdata.net/api |
| Base de dados | SQLite no Alwaysdata |
| Ferramentas | DevTools, Network, Console e Local Storage |
| Tipo de testes | Funcionais e de integração manuais |

Os testes foram realizados após a atualização da API no
Alwaysdata, utilizando a versão de produção do front-end
executada localmente.

Os resultados da validação da versão publicada no Netlify
encontram-se registados no teste TI08.

### TI01 — Listagem e detalhes dos animais

| Verificação | Resultado |
|---|---|
| Comunicação das páginas React com a API online | Aprovado |
| Comunicação das páginas HTML com a API online | Aprovado |
| Apresentação dos quatro animais disponíveis | Aprovado |
| Consulta dos detalhes do Labrador Retriever | HTTP 200 |
| Consulta de um animal indisponível | HTTP 404 |
| Consulta de um animal adotado | HTTP 404 |
| Apresentação da mensagem de animal não encontrado | Aprovado |

Estado geral — Aprovado.

### TI02 — Autenticação e persistência da sessão

| Verificação | Resultado |
|---|---|
| Login com credenciais válidas | HTTP 200 |
| Consulta do utilizador autenticado | HTTP 200 |
| Apresentação dos dados do perfil | Aprovado |
| Persistência da sessão após atualização da página | Aprovado |
| Persistência durante a navegação | Aprovado |
| Restrição do acesso ao login com sessão iniciada | A melhorar |
| Acesso ao registo com sessão iniciada | A investigar |

Estado geral — Aprovado com ressalvas.

### TI03 — Consulta das candidaturas

| Verificação | Resultado |
|---|---|
| Consulta das candidaturas do adotante | HTTP 200 |
| Preservação das três candidaturas anteriores | Aprovado |
| Apresentação da raça, espécie, idade e porte | Aprovado |
| Apresentação da mensagem de limite atingido | Aprovado |
| Persistência dos dados após atualização da página | Aprovado |

Foram identificadas oportunidades de melhoria na apresentação
visual dos cartões e na adaptação ao mobile.

Estado geral — Aprovado funcionalmente.

### TI04 — Prevenção de candidaturas duplicadas

Foi submetida uma nova candidatura a um animal para o qual
o adotante já possuía uma candidatura ativa.

| Verificação | Resultado |
|---|---|
| Identificação da duplicação | Aprovado |
| Resposta do servidor | HTTP 409 |
| Código de erro | DUPLICATE_APPLICATION |
| Apresentação da mensagem específica | Aprovado |
| Manutenção das três candidaturas existentes | Aprovado |

A API apresentou a mensagem «Já tens uma candidatura ativa
para este animal.».

As candidaturas duplicadas criadas antes da implementação
da regra foram preservadas.

Estado geral — Aprovado.

### TI05 — Limite de candidaturas ativas

Foi realizada uma tentativa de candidatura a outro animal
disponível, com três candidaturas ativas já existentes.

| Verificação | Resultado |
|---|---|
| Persistência da aptidão durante a sessão | Aprovado |
| Identificação do limite atingido | Aprovado |
| Resposta do servidor | HTTP 422 |
| Código de erro | APPLICATION_LIMIT_REACHED |
| Apresentação da mensagem específica | Aprovado |
| Impedimento da quarta candidatura | Aprovado |

A mensagem apresentada foi «Limite de 3 candidaturas
ativas atingido.».

Estado geral — Aprovado.

### TI06 — Permissões administrativas

Foram realizados pedidos de consulta com e sem autenticação,
utilizando uma conta de adotante.

| Pedido | Resultado |
|---|---|
| GET /api/me com token de adotante | HTTP 200 |
| GET /api/animals sem autenticação | HTTP 200 |
| GET /api/staff/animals sem autenticação e com resposta JSON | HTTP 401 |
| GET /api/staff/animals com token de adotante | HTTP 401 |
| GET /api/staff/animals/1 com token de adotante | HTTP 401 |
| Acesso direto pelo navegador às consultas administrativas com pedido HTML | HTTP 500 inicialmente, corrigido e validado com HTTP 401 no Alwaysdata |

A sessão do adotante permaneceu válida após a recusa dos
pedidos administrativos.

Não foram apresentados dados administrativos nos acessos
não autorizados testados.

A validação online com uma conta de staff autorizada
permanece pendente.

Estado geral — Aprovado com ressalvas.

### Correção e repetição do teste no ambiente local

Em 26/12/2026, o erro foi reproduzido através de um teste
automatizado que simulava um pedido HTML sem autenticação.

A alteração do ficheiro `bootstrap/app.php` permitiu eliminar
a tentativa de redirecionamento para uma rota de login
inexistente e devolver uma resposta JSON com HTTP 401.

| Verificação | Resultado |
|---|---|
| Acesso administrativo à listagem de animais | HTTP 401 |
| Acesso administrativo aos detalhes de um animal | HTTP 401 |
| Consulta do perfil sem autenticação | HTTP 401 |
| Consulta das candidaturas sem autenticação | HTTP 401 |
| Repetição dos 14 testes automatizados anteriores | Aprovado |
| Execução dos dois novos testes automatizados | Aprovado |

### Repetição dos testes no Alwaysdata

Após a publicação da correção, foram repetidos os pedidos
através do navegador sem autenticação.

| Endpoint | Antes da correção | Após a correção |
|---|---:|---:|
| GET /api/staff/animals | 500 | 401 |
| GET /api/staff/animals/1 | 500 | 401 |
| GET /api/me | 500 | 401 |
| GET /api/my-applications | 500 | 401 |

Foi confirmada a apresentação das respostas em formato JSON.

As consultas públicas continuaram a devolver HTTP 200 para
animais disponíveis e HTTP 404 para o animal indisponível testado.

A correção do erro HTTP 500 encontra-se validada em produção.

A consulta com uma conta de staff autorizada permanece
pendente de validação online.

### TI07 — Logout e proteção das páginas privadas

| Verificação | Resultado |
|---|---|
| Pedido de logout | HTTP 200 |
| Redirecionamento para a página inicial | Aprovado |
| Remoção da chave auth | Aprovado |
| Remoção da chave quizPreAvaliacao | Confirmada |
| Proteção do perfil após terminar sessão | Aprovado |
| Proteção das candidaturas ao voltar atrás | Aprovado |
| Bloqueio da submissão sem autenticação | Aprovado |
| Bloqueio antecipado do preenchimento do formulário | A melhorar |
| Acesso ao registo sem sessão através da ligação direta | Aprovado |
| Acesso ao registo sem sessão através da navegação | Aprovado |

A remoção da aptidão do quiz ao terminar sessão implica
a necessidade de repetir a pré-avaliação após novo login.

A persistência da aptidão na conta do adotante e a validação
da revogação do token através de um pedido posterior permanecem
pendentes.

Estado geral — Aprovado com ressalvas.

### TI08 — Integração com o Netlify

**Data:** 31/12/2026

**Ambiente:** versão de produção publicada no Netlify.

- Front-end: https://novo-lar-adocao.netlify.app/
- API: https://novolar-api.alwaysdata.net/api

**Objetivo**

Verificar a publicação da aplicação React e a comunicação
com a API Laravel alojada no Alwaysdata.

**Procedimento**

1. Aceder à aplicação através de uma janela anónima.
2. Confirmar o carregamento da versão atualizada.
3. Verificar os endereços utilizados nos pedidos à API.
4. Consultar os animais disponíveis.
5. Iniciar sessão com uma conta de teste.
6. Consultar o perfil do utilizador.
7. Atualizar a página através do F5.
8. Consultar as candidaturas existentes.

**Resultados**

| Verificação | Resultado | Estado |
|---|---|---|
| Acesso público sem autenticação | HTTP 200 | Aprovado |
| Publicação da versão React atualizada | Confirmada | Aprovado |
| Acesso direto às rotas React | HTTP 200 | Aprovado |
| Acesso às páginas HTML | HTTP 200 | Aprovado |
| Comunicação com a API do Alwaysdata | Funcional | Aprovado |
| GET /api/animals | HTTP 200 | Aprovado |
| GET /api/animals/5 | HTTP 200 | Aprovado |
| POST /api/login | HTTP 200 | Aprovado |
| GET /api/me | HTTP 200 | Aprovado |
| GET /api/my-applications | HTTP 200 | Aprovado |
| Persistência da sessão após F5 | Sessão mantida | Aprovado |
| Apresentação das candidaturas | Dados apresentados corretamente | Aprovado |
| Acesso à API privada sem autenticação | HTTP 401 | Aprovado |
| Comunicação entre domínios (CORS) | Permitida | Aprovado |

**Observações**

A publicação anterior utilizava uma versão desatualizada
do front-end com referência à API local.

Foi criada uma nova publicação associada ao repositório GitHub,
utilizando a pasta animal-adoption-frontend e a versão
de produção gerada pelo Vite.

A integração funcional com a API online foi confirmada.

**Validações complementares pendentes**

- Confirmar a publicação automática após um novo push.
- Concluir os testes em dispositivos móveis na versão publicada.

**Estado geral:** Aprovado com ressalvas.

### Resumo dos testes de integração

| Estado | Quantidade |
|---|---:|
| Aprovados funcionalmente | 4 |
| Aprovados com ressalvas | 4 |
| Pendentes | 0 |
| Total | 8 |

Os problemas encontrados permanecem registados para correção
e posterior repetição dos respetivos testes.

## Avaliação de acessibilidade

O requisito R6 estabelece a necessidade de garantir navegação
completa por teclado e uma pontuação de acessibilidade igual
ou superior a 90 no Lighthouse.

A avaliação final deverá incluir as páginas estáticas
e as principais páginas da aplicação React.

| Verificação | Estado |
|---|---|
| Navegação completa através do teclado | Pendente de validação final |
| Ordem de foco dos elementos | Pendente de validação final |
| Visibilidade do foco | Pendente de validação final |
| Contraste entre texto e fundo | Pendente de validação final |
| Textos alternativos das imagens | Pendente de validação final |
| Identificação dos campos dos formulários | Pendente de validação final |
| Legendas do vídeo | Implementadas, validação final pendente |
| Comportamento em dispositivos móveis | Pendente de validação final |
| Relatório Lighthouse | Pendente |

Os resultados finais e as respetivas evidências serão acrescentados
após a avaliação da versão publicada.