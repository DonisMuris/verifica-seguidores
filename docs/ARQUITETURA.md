# Arquitetura

Como o app é montado e por quê, para quem for ler ou mexer no código.

## Visão geral

O app é um único arquivo HTML que roda no navegador, sem servidor e sem rede. O código
vive em módulos em `src/`, e o `build.js` junta tudo com o `index.html` num arquivo só.

```mermaid
flowchart LR
    subgraph Entrada
        Z[".zip do export<br/>ou .json avulsos"]
    end

    subgraph Leitura
        ZIP["zip.js<br/>lê o diretório central<br/>e descomprime"]
        PAR["parser.js<br/>classifica e extrai<br/>Map‹@, timestamp›"]
    end

    subgraph Núcleo
        AN["analysis.js<br/>diff entre snapshots<br/>e situação de cada perfil"]
    end

    subgraph Estado
        ST[("storage.js<br/>localStorage<br/>+ backup JSON")]
        EX["exemplo.js<br/>3 exports sintéticos"]
    end

    subgraph Tela
        APP["app.js<br/>estado e orquestração"]
        UI["ui.js<br/>abas, lista, paginação"]
        TR["triagem.js<br/>revisão um a um"]
    end

    Z --> ZIP --> PAR --> APP
    EX --> APP
    APP <--> ST
    APP --> AN --> APP
    APP --> UI
    APP --> TR

    I18N["i18n.js · tema.js · icones.js"] -.-> UI
    I18N -.-> TR
```

| Módulo | Papel |
|---|---|
| `zip.js` | Lê o `.zip` sem biblioteca: só as 2 ou 3 entradas que interessam, com `DecompressionStream` nativo |
| `parser.js` | Reconhece `followers_N.json` e `following.json` e extrai cada lista preservando os timestamps |
| `analysis.js` | O núcleo: compara snapshots e decide a situação de cada perfil. Não toca o DOM |
| `storage.js` | Guarda snapshots e histórico no `localStorage`; gera e restaura o backup |
| `exemplo.js` | Gera a demonstração com um PRNG de semente fixa |
| `app.js` | Estado da tela, entrada de arquivos e eventos |
| `ui.js`, `triagem.js` | Desenham a lista e a revisão um a um |
| `i18n.js` | Textos em português e inglês |
| `tema.js`, `icones.js` | Claro/escuro e ícones SVG inline |

## A restrição que define tudo

**Um único export não diz quem deixou de te seguir.** Quando a pessoa sai, o perfil
some de `followers_N.json`, e com ele o registro de que já te seguiu. No arquivo,
"nunca te seguiu" e "seguia e parou" são o mesmo estado: ausência.

Uma heurística por proximidade no tempo foi testada e descartada: a janela mede quando
**você** estava ativo, não o que a outra pessoa fez. O README explica com um exemplo
sintético: [O experimento](../README.md#o-experimento). Os números do teste original
não são publicados, porque descrevem pessoas reais.

A solução é comparar snapshots: com dois exports de datas diferentes, a diferença
mostra quem saiu, e os timestamps dizem quem seguiu primeiro. O app também não tenta
adivinhar intenção. Uma pontuação de "isca" existiu e saiu, porque nenhum dado do
export separa quem seguiu pensando em sair de quem só perdeu o interesse.

## Modelo de dados

Cada lista é um `Map<username, timestamp>`, nunca um `Set<string>`:

- o timestamp de `followers_N.json` é **quando a pessoa te seguiu**;
- o de `following.json` é **quando você seguiu**.

Um snapshot é `{ takenAt, followers: {...}, following: {...} }`, serializável direto
para JSON. Cada perfil cai numa situação:

| Situação | Condição |
|---|---|
| `NAO_SEGUE` | você segue, não é seguido, e nunca constou como seguidor |
| `DEIXOU_DE_SEGUIR` | você segue, constava num export anterior e não consta no último |
| `MUTUO` | vocês dois se seguem |
| `SO_TE_SEGUE` | te segue, você não segue |

`fatosDoPerfil()` transforma o perfil nas frases da tela. É uma função pura do motor,
usada pela lista e pela revisão, para as duas nunca dizerem coisas diferentes.

## Decisões de leitura

- **Classificação pelo conteúdo.** O usuário solta tudo de uma vez. `following.json`
  se identifica pelo conteúdo, mesmo renomeado. `followers_N.json` é um array sem
  marca interna e exige o nome, porque `close_friends.json` tem formato idêntico e
  misturaria a lista de melhores amigos na análise.
- **Export recortado.** Se o seguidor mais antigo é muito mais recente que o seu
  follow mais antigo, o pedido provavelmente usou um intervalo de datas curto. O app
  avisa antes de salvar, porque isso faria todo seguidor antigo parecer ter saído.
- **Meia carga.** Seguidores de um export com "seguindo" de outro produzem uma análise
  plausível e errada. Nesse estado o app mostra o que dá, mas não deixa salvar.

## Interface

- **Os cartões de métrica são as abas.** Um controle só para o número e o filtro,
  nomeado pela pergunta de quem usa ("Não me seguem de volta"), não pelo vocabulário
  do motor.
- **Tokens de design.** Cores, raios e sombras são variáveis CSS no `:root`, e o tema
  escuro troca só esses valores. A identidade é um acento índigo sobre neutros frios,
  com gradiente apenas na marca. O tema inicial é aplicado num script no `<head>`,
  antes da primeira pintura, para a página não piscar branca.
- **Idiomas.** Os textos do código ficam em `i18n.js`, em PT e EN. Os blocos longos
  do HTML são escritos em português no próprio `index.html` e marcados com
  `data-i18n`; o inglês vem do dicionário e o português volta do original. Datas e
  números seguem o idioma escolhido.
- **Demonstração isolada.** O modo exemplo troca as listas em memória e não passa pelo
  armazenamento: gravar @ inventados no histórico real seria o pior defeito possível
  dessa tela. Os @ de exemplo têm hífen, caractere que o Instagram não aceita, então
  nenhum link cai numa conta real.
- **Acessibilidade.** Foco visível, revisão um a um com foco preso e atalhos de
  teclado, contraste AA nos dois temas e animações desligadas com
  `prefers-reduced-motion`.

## Build

`node build.js` concatena os módulos de `src/` dentro do `index.html`, tirando
`import`/`export`, e gera o `VerificaSeguidores.html`.

- **Um escopo só.** Duas declarações com o mesmo nome em módulos diferentes colidem no
  arquivo gerado, algo que os imports ES escondem. O build detecta e falha em vez de
  gerar um HTML quebrado.
- **Política de segurança embutida.** O build escreve
  `Content-Security-Policy: connect-src 'none'` num `<meta>` antes de qualquer script.
  O navegador passa a impedir qualquer requisição saindo da página, e a promessa de
  privacidade vira algo que se confere na aba Rede.
- **Modo release.** `npm run build:release` gera uma versão sem comentários. O
  removedor é uma máquina de estados sobre código, strings, template literals e regex,
  com uma pilha para saber se um `}` fecha um bloco ou uma interpolação `${…}`. Um
  `replace` por regex quebraria este código, que tem `'https://www.instagram.com/'`
  em várias strings. Antes de escrever, o build confere que o resultado ainda parseia
  e que a operação é idempotente.

## Caminhos recusados

- **Extensão de navegador que lê o Instagram.** Eliminaria o passo manual, mas é
  exatamente o que viola os Termos da Meta, com risco de banimento para quem usa.
- **Processar num servidor.** Destruiria o argumento de privacidade e tornaria o
  projeto controlador de dados de terceiros que nunca consentiram.
- **API oficial.** Não existe rota que devolva a lista de seguidores de uma conta
  pessoal. O export "Baixar suas informações" é o único caminho legítimo.
