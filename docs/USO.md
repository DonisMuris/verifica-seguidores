# Como usar o Verifica Seguidores

Manual operacional. É a fonte única do que a interface faz; o README aponta para cá
em vez de repetir. Ao mexer na tela, atualize este arquivo.

---

## 1. Como abrir

Abra o [app online](https://donismuris.github.io/verifica-seguidores/) ou baixe o
`VerificaSeguidores.html` da raiz do repositório e abra com duplo clique. Não precisa
instalar nada. A versão baixada funciona sem internet, e nas duas os arquivos são lidos
no navegador, sem envio.

Os dados ficam guardados por endereço: o que foi salvo na versão online não aparece no
arquivo baixado, e vice-versa.

Os snapshots ficam no armazenamento do navegador, até 60 deles. **Limpar os dados de
navegação apaga tudo**, por isso existe o backup (seção 5). Cada navegador guarda o
seu: abrir o arquivo no Chrome e depois no Firefox mostra dois históricos separados.

> `index.html` **não abre por duplo clique**. Ele carrega ES Modules, que o navegador
> bloqueia em `file://`. Por isso existe o `VerificaSeguidores.html` gerado pelo build.

### Idioma, tema e navegação

- **PT | EN**, no cabeçalho, troca o idioma da interface. Na primeira visita vale a
  língua do navegador; depois, a última escolha.
- O botão de **lua/sol** alterna entre modo claro e escuro. Sem escolha, o app segue o
  tema do sistema.
- Ao rolar a lista, aparece no canto inferior o botão de **voltar ao topo**.
- Abrir o arquivo com `#exemplo` no fim do endereço
  (`VerificaSeguidores.html#exemplo`) já entra na demonstração. Também aceita
  `lang=pt|en` e `tema=claro|escuro`, como em `#exemplo&lang=en&tema=escuro`.

---

## 2. Primeira vez, do zero até a lista

### Passo 0 — Olhar sem ter o export (opcional)

O Instagram leva de alguns minutos a algumas horas para montar o arquivo. Para ver
o que o app responde antes disso, clique no botão **Ver com dados de exemplo**,
logo abaixo da zona de upload.

Entram três exports fictícios, para a tela já mostrar quem deixou de seguir. Os perfis são inventados por um gerador de semente fixa.

A demonstração não grava nada: o histórico dela é descartado, salvar snapshot fica
desligado e backup fica bloqueado enquanto a faixa índigo estiver na tela. Para sair,
use **Sair do exemplo** na faixa ou simplesmente solte seu `.zip` — arquivo de
verdade encerra a demonstração.

O botão só aparece quando não há nada na tela. Quem já tem snapshot salvo abre o app
direto na própria análise.

### Passo 1 — Peça o export ao Instagram

No app ou em [accountscenter.instagram.com](https://accountscenter.instagram.com):

```
Perfil → Menu (☰) → Central de Contas
      → Suas informações e permissões
      → Baixar suas informações
      → Criar exportação → Exportar para o dispositivo
```

Marque exatamente assim:

| Opção | Escolha | Por quê |
|---|---|---|
| Quais informações | **só "Seguidores e seguindo"** | a cópia completa demora horas ou dias; esta sai em minutos |
| Intervalo de datas | **Todo o período** | recorte curto corta seguidores antigos e faz parecer que deixaram de te seguir |
| Formato | **JSON** | em HTML o app não consegue ler |
| Qualidade de mídia | tanto faz | não baixa fotos |

O Instagram avisa por notificação ou e-mail quando fica pronto. O link fica em
**Downloads disponíveis**, na mesma tela, e expira em poucos dias.

Esse caminho também está dentro do app, em **Como pegar seus dados no Instagram**,
no fim da página.
O bloco nasce fechado: clique no título para abrir, ou em **como pedir**, no passo 1
da tela inicial.

### Passo 2 — Arraste o `.zip` para a página

Não descompacte. Solte o arquivo em **qualquer ponto** da página. Isso vale também
com dados na tela, onde o botão **Novo export**, no topo, faz o mesmo. O app abre o zip
no próprio navegador, acha `followers_N.json` e `following.json` lá dentro e ignora
o resto.

Se preferir descompactar, os arquivos estão em `connections/followers_and_following/`.
Solte os dois de uma vez; a ordem não importa, porque o app identifica cada lista
pelo conteúdo. Havendo `followers_2.json`, `followers_3.json`… selecione **todos**
(segure `Ctrl` ao clicar) — carregar só o primeiro faz a conta sair errada.

Dois selos confirmam o que entrou:
`Seguidores: 812` · `Seguindo: 1.203`.

### Passo 3 — Confira a data e salve o snapshot

O campo **Data do export** vem preenchido sozinho. A legenda embaixo diz de onde
veio a data:

- *detectada da data do arquivo* — confiável, é quando a Meta gerou o export;
- *estimada pelo conteúdo, confira*: o carimbo do arquivo se perdeu porque ele foi
  copiado, editado ou veio de outro fuso. Corrija na mão se souber a data certa;
- *definida por você* — você digitou.

Clique em **Salvar snapshot de \<data\>**. Sem isso o app analisa a tela, mas não
guarda nada, e é o histórico guardado que faz a ferramenta funcionar de verdade.

A linha de salvar aparece junto com o primeiro arquivo. Antes disso ela não existe
na tela, porque não há nada para salvar.

O botão só acende quando as **duas listas vieram do mesmo export recém-carregado**.
Se estiver apagado, a legenda diz o motivo:

- *falta a outra lista deste export* — só uma das duas listas entrou;
- *falta a outra metade deste export* — uma das listas veio de um snapshot já
  salvo, e não do export que você acabou de soltar;

Quando a tela está mostrando o último snapshot salvo, não há novidade para gravar e a
linha inteira some.

### Passo 4 — Repita daqui a algumas semanas

É o que permite ver quem deixou de seguir: um export só mostra quem te segue hoje.
Uma vez a cada duas ou quatro semanas já dá um bom histórico.

---

## 3. Lendo a tela

### O selo do cabeçalho

- **1 export**: o app mostra quem te segue e quem não te segue de volta.
- **N exports comparados**: mostra também quem deixou de seguir, pela diferença entre
  eles.

No modo exemplo o selo marca três exports, que são os sintéticos. A faixa índigo no topo
da página diz que os perfis são inventados.

**Por que um não basta:** quem deixa de te seguir some do arquivo de seguidores. Num
export isolado, "nunca te seguiu" e "seguia e parou" são a mesma coisa: ausência.

**O que o app não diz:** o motivo. O export registra quem segue quem e desde quando, e
é só isso que aparece na tela. O que fazer com a informação é decisão sua.

### Onde fica cada coisa

A partir de 1000px de largura, as quatro abas e os exports guardados ficam numa
coluna fixa à esquerda. Busca e ordenação ficam no topo da própria lista. As duas
partes acompanham a rolagem, então trocar de aba ou buscar não exige voltar ao
topo. Abaixo disso tudo empilha, na mesma ordem.

Depois que há dados na tela, a abertura e a zona de upload saem. Só volta a faixa de
salvar, e apenas quando existe um export carregado e ainda não guardado.

### Os quatro cartões (são as abas — clique para filtrar)

| Cartão | Quem aparece | O que fazer |
|---|---|---|
| **Não me seguem de volta** | você segue, não é seguido | abrir o perfil e decidir se continua seguindo |
| **Deixaram de me seguir** | constavam num export anterior, não constam mais, e você segue | o mesmo; precisa de 2 exports |
| **Eu não sigo de volta** | te seguem e você não retribuiu | decidir a quem retribuir |
| **Seguem-se mutuamente** | relação recíproca | nada — está ali para fechar a conta |

"Deixaram de me seguir" é **subconjunto** do primeiro cartão, por isso os números não somam o
total. A frase no topo da lista repete isso e descreve a aba aberta.

### O que cada linha mostra

- **você segue desde** a data do seu follow, e há quanto tempo;
- **te seguia em … não consta em …**: os dois exports entre os quais o perfil saiu da
  sua lista. A data exata não existe no export, só o intervalo;
- **quem seguiu primeiro**. Com menos de 10 segundos entre os dois follows, aparece
  *follows quase simultâneos*.

A etiqueta **Deixou de te seguir** aparece na primeira aba, onde essas linhas se
misturam às demais.

Sumir da lista quase sempre é a pessoa ter deixado de seguir, mas também acontece
quando **você** remove o seguidor. O export não distingue os dois.

### Barra de ferramentas

- **Buscar perfil** (atalho `/`): filtra por trecho do @, dentro da aba aberta.
- **Ordenar**: Mais recente (padrão) · Mais antigo · A–Z. A data é a que importa em
  cada aba: seu follow, a saída da pessoa, ou o follow dela quando você não segue.
- **Abrir perfil**: leva ao Instagram. Deixar de seguir é lá e na mão, porque a Meta
  não permite automatizar.
- **Revisar um a um**: abre a triagem (seção 4).
- **Parei de seguir** / **Resolvido** (✓ em telas estreitas): tira o perfil da lista depois que
  você resolveu. O aviso que aparece embaixo tem **Desfazer**.
- **Dados**, no topo da página: **Baixar backup** e **Restaurar backup** (seção 5), e
  **Limpar histórico**, que só aparece quando há perfis marcados e devolve todos à lista.

A lista mostra 50 por página. Clicar no `@` também abre o perfil, numa aba
nova.

---

## 4. Triagem: revisar um a um

Feita para as listas grandes, onde a grade não ajuda. Vira uma fila: você decide,
ela avança, e dá para voltar atrás.

| Tecla | Ação |
|---|---|
| `O` | abre o perfil no Instagram, em aba nova |
| `→` ou `Enter` | manter, próximo |
| `Espaço` ou `U` | marcar "parei de seguir", próximo |
| `←` | voltar um, desfazendo a marcação se houver |
| `Esc` | sair |

**Marcar não faz nada no Instagram.** O app nunca toca na sua conta — ele só tira o
perfil da sua lista de trabalho para você não revisitar. O unfollow você dá lá, na mão.

O botão **Parei de seguir** nas linhas da lista faz o mesmo, um perfil por vez.

---

## 5. Backup e restauração

Os snapshots ficam no armazenamento do navegador. **Limpar os
dados de navegação apaga tudo.** Perder snapshots antigos é perder a comparação
daquele intervalo, não dá para reconstruir depois.

- **Dados → Baixar backup** gera `verifica-seguidores-backup-AAAA-MM-DD.json` com todos os
  snapshots e o histórico. Guarde junto com seus outros backups.
- **Dados → Restaurar backup** mescla o arquivo com o que já existe, sem duplicar snapshots do
  mesmo dia. Serve também para levar o histórico a outro computador ou navegador.

---

## 6. Quando algo dá errado

| Mensagem ou sintoma | O que houve | Solução |
|---|---|---|
| *"não é um JSON válido"* | export veio em HTML | refaça o pedido escolhendo **JSON** |
| *"Não reconheci nenhuma lista…"* | o arquivo não é `followers_N.json` nem `following.json` | confira o nome; arquivos renomeados só são aceitos se o conteúdo se identificar, o que não acontece com o de seguidores |
| *"Este .zip é grande demais (ZIP64)"* | você pediu a cópia completa da conta | descompacte e envie os `.json`, ou refaça marcando só "Seguidores e seguindo" |
| *"Seu navegador não sabe abrir .zip"* | navegador antigo | descompacte e envie os `.json`, ou atualize (Chrome 80+, Firefox 113+, Safari 16.4+) |
| *"Export parece recortado"* | intervalo de datas limitado no pedido | **refaça com "Todo o período"**. Salvar assim faz todo seguidor antigo ausente virar um falso "deixou de te seguir" |
| *"Já existe um snapshot de \<data\>"* | dois exports do mesmo dia | se for outra data, cancele e corrija o campo. Substituir apaga a comparação daquele intervalo |
| *"Seu navegador não permite salvar dados"* | Safari abrindo do disco | use Chrome, Edge ou Firefox, ou clique em **Backup** antes de fechar |
| *"O armazenamento do navegador encheu"* | muitos snapshots | exporte um backup e limpe os dados do site |
| Números menores que o esperado | há `followers_2.json`, `_3`… e só o primeiro entrou | selecione todos, ou arraste o `.zip`, que já pega todos |
| Sumiram meus snapshots | limpou dados de navegação, **ou abriu em outro navegador** | restaure um backup, ou volte ao navegador de antes (seção 1) |
| A tela abre vazia | nada carregado ainda | arraste o `.zip` do export |

---

## 7. Privacidade, em uma linha

Nada sai da sua máquina: sem login, sem servidor remoto, sem telemetria, e o app
nunca se conecta ao Instagram — só lê o arquivo que a própria Meta te entregou.

Isso **não pode banir sua conta**, justamente porque não há contato com o Instagram.
Aplicativos que mostram sua lista de seguidores *sem* pedir esse export estão
necessariamente raspando o site ou usando seu login — prática proibida nos Termos e
a principal causa dos bloqueios ligados a "apps de unfollowers".

---

## 8. Mexendo no código

```bash
node build.js          # regera VerificaSeguidores.html a partir de src/ + index.html
npm run build:release  # versão sem comentários, em dist/
```

Depois de alterar qualquer coisa em `src/` ou `index.html`, **rode `node build.js`** —
senão o arquivo único continua com a versão antiga. Sem dependências: nada de
`npm install`.
