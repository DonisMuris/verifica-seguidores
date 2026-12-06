# Verifica Seguidores

[![Dependencies: none](https://img.shields.io/badge/dependencies-none-6366f1)](package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-informational)](LICENSE)

**[Abrir o app](https://donismuris.github.io/verifica-seguidores/)** ·
**[Ver a demonstração](https://donismuris.github.io/verifica-seguidores/#exemplo)** ·
[Demo in English](https://donismuris.github.io/verifica-seguidores/#exemplo&lang=en)

> **English summary.** A single offline HTML file that reads your own Instagram data
> export and lists who doesn't follow you back. With two exports from different dates,
> it also shows who unfollowed you in between. No login, no network access, no
> dependencies. Interface in Portuguese and English, light and dark. The project is closed (December 2026): Meta now answers this question
> with an AI built into Instagram, while this tool depends on a manual export. The code
> stays as a case study on what a data file can and cannot prove. The rest of this
> page and the docs are in Portuguese.

Arquivo HTML único que lê o export do Instagram e mostra quem não te segue de volta.
Com dois exports de datas diferentes, mostra também quem deixou de seguir no intervalo.
Roda offline, sem login e sem dependências, e nunca acessa o Instagram.

**Projeto encerrado em dezembro de 2026.** A Meta passou a responder essa pergunta com
uma IA dentro do Instagram, a partir dos dados ao vivo. Aqui é preciso pedir o export e
esperar, e não existe forma legítima de pular esse passo: nenhuma API oficial entrega a
lista de seguidores, e os apps que fazem isso usam o seu login ou raspam o Instagram. O
app continua funcionando, e o código fica como estudo de caso.

![Tela inicial: título, três passos e a área para soltar o .zip](docs/imagens/tela-inicial.png)

![Tela principal: quatro contagens ao lado de uma lista de perfis com datas e
busca](docs/imagens/tela-principal.png)

<sub>Todos os perfis das imagens são sintéticos.</sub>

## O experimento

Quem deixa de te seguir some do export, e o registro de que já te seguiu some junto.
Num export só, "nunca seguiu" e "seguiu e saiu" são a mesma coisa: ausência.

Um exemplo inteiramente sintético: Luffy é o dono da conta, e os outros são personagens
de One Piece (nomes, não @ do Instagram). O export é feito um mês depois.

| Perfil | O que aconteceu | No export |
|---|---|---|
| Nami | Luffy seguiu às 14:02:00, Nami retribuiu às 14:02:04 | Mútuo |
| Buggy | Seguiu Luffy às 14:01:50, Luffy retribuiu às 14:02:08. Saiu dois dias depois | Não segue de volta |
| Crocodile | Luffy seguiu às 14:02:30. Nunca retribuiu | Não segue de volta |
| Arlong | Seguiu Luffy às 20:15, Luffy retribuiu às 21:40. Saiu na semana seguinte | Não segue de volta |

**A heurística testada** marcava como "seguiu e saiu" todo follow sem retorno que caísse
perto de uma troca recíproca confirmada. Com uma janela de um minuto em torno da Nami,
ela acerta o Buggy, acusa o Crocodile e perde o Arlong: a janela mede quando o Luffy
estava ativo, não o que o outro fez. Testada também num export pessoal, se comportou
igual e foi descartada. Os números desse teste não são publicados, porque descrevem
pessoas reais.

**O que ficou foi comparar exports.** Se o Luffy tivesse exportado também no quarto dia,
o Arlong estaria nos seguidores daquele export e não no seguinte: saiu entre as duas
datas, e os horários mostram que ele seguiu primeiro. O Buggy saiu antes do primeiro
export e continua invisível, e o app diz isso em vez de chutar.

![Dois exports comparados: um perfil presente na primeira lista de seguidores e ausente
na segunda deixou de seguir no intervalo](docs/imagens/comparacao-de-exports.svg)

Pelo mesmo motivo saiu a pontuação de "isca" de 0 a 100 que o projeto teve no começo.
Nenhum dado do export mostra intenção, e o número só parecia uma medida. O app relata
fatos: quem segue quem, desde quando e quem seguiu primeiro.

## Como usar

1. Peça o export no Instagram: Central de Contas → Suas informações e permissões →
   Baixar suas informações → Criar exportação → Exportar para o dispositivo. Marque só
   **Seguidores e seguindo**, **Todo o período** e formato **JSON**.
2. Abra o [app online](https://donismuris.github.io/verifica-seguidores/), ou baixe o
   `VerificaSeguidores.html` deste repositório e abra com duplo clique para usar offline.
3. Arraste o `.zip` para a página. Nada é enviado: tudo é lido no navegador.
4. Salve como snapshot. Um segundo export, semanas depois, mostra quem saiu.

Sem export em mãos, o botão **Ver com dados de exemplo** carrega dados sintéticos, e
**Revisar um a um** percorre a lista pelo teclado. A interface tem português e inglês,
modo claro e escuro, botão de voltar ao topo e funciona do celular ao desktop. Passo a
passo em [docs/USO.md](docs/USO.md).

![Revisão um a um: um perfil por vez, com os fatos do export e atalhos de
teclado](docs/imagens/triagem.png)

## Arquitetura

```mermaid
flowchart LR
    Z[".zip do export"] --> L["zip.js + parser.js<br/>leitura"]
    L --> A["analysis.js<br/>diff entre snapshots"]
    S[("storage.js<br/>localStorage")] <--> A
    A --> U["ui.js + triagem.js<br/>tela"]
    B["build.js"] -. junta tudo em .-> H["VerificaSeguidores.html"]
```

Módulos ES em `src/`, sem framework, juntados pelo `build.js` num único HTML. O motor
(`analysis.js`) não toca o DOM. Detalhes e decisões em
[docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Destaques técnicos

- **Zero dependências**, em execução e no build: só APIs do navegador e do Node.
- `src/zip.js` lê o `.zip` com o `DecompressionStream` nativo, em cerca de 150 linhas.
- `build.js` junta tudo num arquivo só e remove comentários com uma máquina de estados
  que entende strings, template literals e regex. Recusa gerar saída que não parseia ou
  não é idempotente.
- **A privacidade é garantida pelo navegador:** o arquivo traz
  `Content-Security-Policy: connect-src 'none'`, então a página não consegue fazer
  nenhuma requisição.
- Os @ do modo exemplo têm hífen, caractere que o Instagram não aceita, então nenhum
  link cai numa conta real.
- Perfis ficam em `Map<username, timestamp>`: a ordem entre os dois carimbos (quando
  ele te seguiu, quando você seguiu) é a base da análise.
- Interface com tokens CSS (o tema escuro troca só as variáveis) e textos em PT e EN
  num dicionário próprio, sem biblioteca.

## Desenvolvimento

```bash
npm run build           # regera o VerificaSeguidores.html a partir de src/
npm run build:release   # versão sem comentários, em dist/
```

Só precisa do Node 20 ou mais novo, sem `npm install`. O app em si só precisa de um
navegador.

## Privacidade

- Tudo roda no navegador: sem conta, nuvem, telemetria ou cookies, e sem contato com o
  Instagram.
- A lista de seguidores tem dados de terceiros. Por isso nenhum resultado calculado
  sobre um export real aparece neste repositório.
- Sem vínculo com o Instagram ou a Meta. Os nomes de One Piece são só exemplos.

## Documentação

[Manual de uso](docs/USO.md) · [Arquitetura](docs/ARQUITETURA.md)

Licença MIT. Veja [LICENSE](LICENSE).
