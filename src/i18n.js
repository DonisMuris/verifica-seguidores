/**
 * Idiomas da interface: português e inglês.
 *
 * Os textos do código ficam aqui, nas duas línguas. Os blocos longos e fixos do
 * index.html (guia, rodapé) são escritos em português no próprio HTML e marcados
 * com `data-i18n`: na primeira troca o original é guardado, e o português volta
 * dele. Assim o texto em português existe num lugar só, e a página sem script
 * continua legível.
 *
 * Nada aqui toca o DOM na importação: o motor de análise usa `t()` e roda também
 * no Node, onde o idioma é sempre português.
 */

const CHAVE_IDIOMA = 'verificaSeguidores.idioma';
export const IDIOMAS = ['pt', 'en'];

const plural = (n, um, varios) => (n === 1 ? um : varios);

const TEXTOS = {
    pt: {
        'doc.titulo': 'Verifica Seguidores — quem não te segue de volta',

        // situações e fatos (motor)
        'situacao.NAO_SEGUE': 'Não te segue de volta',
        'situacao.DEIXOU_DE_SEGUIR': 'Deixou de te seguir',
        'situacao.SO_TE_SEGUE': 'Te segue',
        'situacao.MUTUO': 'Mútuo',
        'ordem.ELES': 'seguiu você primeiro',
        'ordem.VOCE': 'você seguiu primeiro',
        'ordem.SIMULTANEO': 'follows quase simultâneos',
        'fato.teSegueDesde': 'te segue desde {data}',
        'fato.voceSegueDesde': 'você segue desde {data} ({ha})',
        'fato.teSeguiaEm': 'te seguia em {visto}, não consta em {ausente}',
        'duracao.meses': ({ n }) => `${n} ${plural(n, 'mês', 'meses')}`,
        'duracao.anos': ({ n }) => `${n.replace('.', ',')} anos`,

        // abas
        'aba.NAO_ME_SEGUEM': 'Não me seguem de volta',
        'aba.NAO_ME_SEGUEM.nota': 'de {n} que você segue',
        'aba.NAO_ME_SEGUEM.desc':
            'Você segue estes perfis e eles não seguem você. Para deixar de seguir, abra o perfil no Instagram.',
        'aba.DEIXARAM': 'Deixaram de me seguir',
        'aba.DEIXARAM.nota': 'comparando {n} exports',
        'aba.DEIXARAM.notaSem': 'precisa de 2 exports',
        'aba.DEIXARAM.desc':
            'Constavam nos seus seguidores num export anterior, não constam mais, e você continua seguindo. O export não diz o motivo: a pessoa pode ter saído, ou você pode ter removido o seguidor.',
        'aba.DEIXARAM.descSem':
            'Um export só mostra quem te segue hoje. Para ver quem deixou de seguir é preciso comparar dois.',
        'aba.DEIXARAM.rodape': 'Estes perfis também aparecem em "Não me seguem de volta".',
        'aba.NAO_SIGO': 'Eu não sigo de volta',
        'aba.NAO_SIGO.nota': 'de {n} seguidores',
        'aba.NAO_SIGO.desc': 'Seguem você e você não segue de volta.',
        'aba.MUTUOS': 'Seguem-se mutuamente',
        'aba.MUTUOS.nota': '{pct} de reciprocidade',
        'aba.MUTUOS.desc': 'Você segue e é seguido de volta.',

        // lista
        'lista.contagem': ({ n, total }) => `${n} ${plural(total, 'perfil', 'perfis')}`,
        'lista.contagemBusca': '{n} com “{busca}”',
        'contexto.seguidores': 'seguidores',
        'contexto.seguindo': 'seguindo',
        'selo.comparando': 'O app compara os exports guardados para ver quem deixou de seguir.',
        'selo.umExport': 'Com dois exports de datas diferentes, o app mostra quem deixou de seguir.',
        'selo.exports': ({ n }) => (n === 1 ? '1 export' : `${n} exports`),
        'selo.comparados': 'comparados',
        'tempo.titulo': 'Exports guardados ({n})',
        'tempo.item': '{seguidores} seguidores · {seguindo} seguindo',
        'tempo.comparando': 'Quem deixou de seguir sai da diferença entre eles.',
        'tempo.umExport': 'Guarde outro daqui a algumas semanas para ver quem deixou de seguir.',
        'exemplo.titulo': 'Estes dados são inventados. ',
        'exemplo.texto':
            'São três exports fictícios, para mostrar o que o app responde quando você guarda mais de um. Nada daqui é salvo, e seus dados não foram tocados.',
        'exemplo.sair': 'Sair do exemplo',
        'chip.seguidores': 'Seguidores',
        'chip.seguindo': 'Seguindo',
        'chip.aguardando': '{rotulo} — aguardando',
        'chip.arquivos': '{n} arquivos',
        'chip.exemplo': 'exemplo',
        'chip.snapshot': 'do último snapshot',
        'chip.backup': 'do backup',
        'dados.limpar': 'Limpar histórico ({n})',
        'vazio.NAO_ME_SEGUEM': ['Todo mundo retribui', 'Nenhum perfil que você segue está sem follow de volta.'],
        'vazio.DEIXARAM': ['Ninguém deixou de seguir', 'Quem constava nos exports anteriores e você segue continua constando.'],
        'vazio.DEIXARAM.sem': [
            'Falta um segundo export',
            'Salve este e carregue outro daqui a algumas semanas. A diferença entre os dois mostra quem deixou de seguir.'
        ],
        'vazio.NAO_SIGO': ['Você retribuiu todo mundo', 'Nenhum seguidor está esperando follow de volta.'],
        'vazio.MUTUOS': ['Nenhuma relação mútua', 'Ninguém que você segue segue você de volta.'],
        'vazio.busca': ['Nenhum perfil com “{busca}” nesta lista', 'Confira o nome ou procure em outra aba.'],
        'vazio.zerada': ({ n, total }) => [
            'Lista zerada',
            `Você já resolveu ${n} ${plural(total, 'perfil', 'perfis')} daqui.`
        ],
        'vazio.padrao': ['Nada por aqui', 'Nenhum perfil nesta categoria.'],
        'card.copiar': 'Copiar @',
        'card.copiarRotulo': 'Copiar {user}',
        'card.abrir': 'Abrir perfil',
        'card.abrirTitulo': 'Abrir perfil no Instagram',
        'card.abrirRotulo': 'Abrir perfil de {user} no Instagram',
        'card.pareiDeSeguir': 'Parei de seguir',
        'card.resolvido': 'Resolvido',
        'card.resolverTitulo': '{rotulo}: tirar da lista',
        'card.resolverRotulo': '{rotulo}: tirar {user} da lista',
        'pagina.anterior': 'Página anterior',
        'pagina.proxima': 'Próxima página',

        // tema, idioma, topo
        'tema.claro': 'Voltar ao modo claro',
        'tema.escuro': 'Ativar modo escuro',
        'topo.voltar': 'Voltar ao topo',

        // triagem
        'triagem.rotulo': 'Revisar perfis um a um',
        'triagem.fim': 'Fila concluída',
        'triagem.fimTexto': ({ n, marcados }) =>
            `${n} perfis revisados. ${marcados} marcados como "parei de seguir".`,
        'triagem.fimNota':
            'Marcar aqui só remove o perfil da sua lista de trabalho. O unfollow em si você faz no Instagram.',
        'triagem.fechar': 'Fechar',
        'triagem.progresso': '{i} de {n}',
        'triagem.sairTitulo': 'Sair (Esc)',
        'triagem.sairRotulo': 'Sair da triagem',
        'triagem.abrir': 'Abrir',
        'triagem.manter': 'Manter',
        'triagem.espaco': 'Espaço',
        'triagem.voltar': 'Voltar',
        'triagem.dica': 'O abre · → mantém · Espaço marca · ← desfaz',
        'triagem.dicaSemAbrir': '→ mantém · Espaço marca · ← desfaz',

        // app
        'app.naoReconheci':
            'Não reconheci nenhuma lista de seguidores ou de seguindo aqui. Veja o passo a passo: o export precisa ser em JSON, com "Seguidores e seguindo" marcado.',
        'app.salvarFalhou': 'Não deu para salvar: {erro}',
        'app.saiuDaLista': '@{user} saiu da lista.',
        'app.desfazer': 'Desfazer',
        'app.faltaSeguidores': 'seguidores',
        'app.faltaSeguindo': 'quem você segue',
        'app.lidos': 'Arquivos lidos. Salve como snapshot para comparar depois.',
        'app.faltaMistura':
            'Falta a lista de {rotulo} ({arquivo}) deste export — a que está na tela veio do snapshot anterior e vai misturar as duas datas.',
        'app.falta': 'Falta a lista de {rotulo} ({arquivo}).',
        'app.recortado':
            'Export parece recortado: o seguidor mais antigo é de {seguidores}, mas você segue gente desde {seguindo}. Refaça escolhendo "Todo o período".',
        'origem.arquivo': 'detectada da data do arquivo',
        'origem.conteudo': 'estimada pelo conteúdo — confira',
        'origem.manual': 'definida por você',
        'data.exemplo': 'dados de exemplo',
        'data.faltaOutra': 'falta a outra lista deste export',
        'data.faltaMetade': 'falta a outra metade deste export',
        'data.guardado': 'este export já está guardado',
        'salvar.botao': 'Salvar como snapshot',
        'salvar.botaoData': 'Salvar snapshot de {data}',
        'salvar.recortado': ({ seguidores, seguindo, dias }) =>
            'Este export parece recortado por intervalo de datas.\n\n' +
            `O seguidor mais antigo é de ${seguidores}, mas você segue pessoas desde ${seguindo} — uma diferença de ${dias} dias.\n\n` +
            'Salvar assim faz o app tratar todo seguidor antigo ausente como se tivesse deixado de te seguir, contaminando a análise. O certo é refazer o export marcando "Todo o período".\n\nSalvar mesmo assim?',
        'salvar.nadaSalvo': 'Nada foi salvo. Refaça o export com "Todo o período".',
        'salvar.substituir': ({ dia }) =>
            `Já existe um snapshot de ${dia}.\n\n` +
            'Substituir apaga o anterior e você perde a comparação daquele intervalo. Se este export é de outra data, cancele e corrija a data antes de salvar.\n\nSubstituir mesmo assim?',
        'salvar.nadaAlterado': 'Nada foi alterado. Ajuste a data e tente de novo.',
        'salvar.atualizado': 'Snapshot de {data} atualizado.',
        'salvar.salvo': 'Snapshot de {data} salvo. Total: {total}.',
        'salvar.falhou': 'Falha ao salvar snapshot: {erro}',
        'exemplo.toast': 'Dados de exemplo na tela. Nada foi salvo.',
        'exemplo.bloqueado': 'Isto mexe nos seus dados de verdade. Saia do exemplo primeiro.',
        'triagem.nada': 'Nenhum perfil nesta lista para revisar.',
        'triagem.marcados': '{n} perfil(is) marcados na triagem.',
        'backup.gerado': 'Backup gerado com {n} snapshot(s).',
        'backup.restaurado': 'Backup restaurado. {n} snapshot(s) disponíveis.',
        'historico.limpar': 'Limpar o histórico de perfis que você já resolveu?',
        'armazenamento.indisponivel':
            'Seu navegador não permite salvar dados neste modo. Use o botão Backup antes de fechar.',

        // erros de leitura
        'erro.json': '"{nome}" não é um JSON válido. Confirme que baixou o export em formato JSON (não HTML).',
        'erro.zipSemSuporte': 'Seu navegador não sabe abrir .zip. Descompacte o arquivo e envie os .json avulsos.',
        'erro.zipInvalido': '"{nome}" não parece um .zip válido.',
        'erro.zip64': 'Este .zip é grande demais (ZIP64). Descompacte e envie os .json.',
        'erro.zipSemListas':
            'Não achei followers/following dentro de "{nome}". Confira se você marcou "Seguidores e seguindo" e o formato JSON.',
        'erro.zipHtml': '"{nome}" dentro do .zip não é JSON. Refaça o export escolhendo o formato JSON, não HTML.',
        'erro.zipFalhou': 'Não consegui descompactar "{nome}".',
        'erro.cheio': 'O armazenamento do navegador encheu. Exporte um backup e apague os snapshots mais antigos.',
        'erro.backupInvalido': 'Arquivo de backup inválido.',
        'erro.naoEBackup': 'Este arquivo não é um backup do Verifica Seguidores.'
    },

    en: {
        'doc.titulo': 'Verifica Seguidores — who doesn’t follow you back',

        'situacao.NAO_SEGUE': 'Doesn’t follow back',
        'situacao.DEIXOU_DE_SEGUIR': 'Unfollowed you',
        'situacao.SO_TE_SEGUE': 'Follows you',
        'situacao.MUTUO': 'Mutual',
        'ordem.ELES': 'followed you first',
        'ordem.VOCE': 'you followed first',
        'ordem.SIMULTANEO': 'followed each other almost at once',
        'fato.teSegueDesde': 'follows you since {data}',
        'fato.voceSegueDesde': 'you follow since {data} ({ha})',
        'fato.teSeguiaEm': 'followed you on {visto}, missing on {ausente}',
        'duracao.meses': ({ n }) => `${n} ${plural(n, 'month', 'months')}`,
        'duracao.anos': ({ n }) => `${n} years`,

        'aba.NAO_ME_SEGUEM': 'Don’t follow me back',
        'aba.NAO_ME_SEGUEM.nota': 'of {n} you follow',
        'aba.NAO_ME_SEGUEM.desc':
            'You follow these profiles and they don’t follow you. To unfollow, open the profile on Instagram.',
        'aba.DEIXARAM': 'Unfollowed me',
        'aba.DEIXARAM.nota': 'comparing {n} exports',
        'aba.DEIXARAM.notaSem': 'needs 2 exports',
        'aba.DEIXARAM.desc':
            'They were among your followers in an earlier export, aren’t anymore, and you still follow them. The export doesn’t say why: they may have left, or you may have removed them.',
        'aba.DEIXARAM.descSem':
            'One export only shows who follows you today. Seeing who unfollowed takes comparing two.',
        'aba.DEIXARAM.rodape': 'These profiles also appear in "Don’t follow me back".',
        'aba.NAO_SIGO': 'I don’t follow back',
        'aba.NAO_SIGO.nota': 'of {n} followers',
        'aba.NAO_SIGO.desc': 'They follow you and you don’t follow back.',
        'aba.MUTUOS': 'Mutual',
        'aba.MUTUOS.nota': '{pct} reciprocity',
        'aba.MUTUOS.desc': 'You follow them and they follow you back.',

        'lista.contagem': ({ n, total }) => `${n} ${plural(total, 'profile', 'profiles')}`,
        'lista.contagemBusca': '{n} matching “{busca}”',
        'contexto.seguidores': 'followers',
        'contexto.seguindo': 'following',
        'selo.comparando': 'The app compares saved exports to find who unfollowed.',
        'selo.umExport': 'With two exports from different dates, the app shows who unfollowed.',
        'selo.exports': ({ n }) => (n === 1 ? '1 export' : `${n} exports`),
        'selo.comparados': 'compared',
        'tempo.titulo': 'Saved exports ({n})',
        'tempo.item': '{seguidores} followers · {seguindo} following',
        'tempo.comparando': 'Who unfollowed comes from the difference between them.',
        'tempo.umExport': 'Save another one in a few weeks to see who unfollowed.',
        'exemplo.titulo': 'This data is made up. ',
        'exemplo.texto':
            'Three fictional exports, to show what the app answers once you save more than one. Nothing here is saved, and your data was not touched.',
        'exemplo.sair': 'Leave demo',
        'chip.seguidores': 'Followers',
        'chip.seguindo': 'Following',
        'chip.aguardando': '{rotulo} — waiting',
        'chip.arquivos': '{n} files',
        'chip.exemplo': 'demo',
        'chip.snapshot': 'from last snapshot',
        'chip.backup': 'from backup',
        'dados.limpar': 'Clear history ({n})',
        'vazio.NAO_ME_SEGUEM': ['Everyone follows back', 'Every profile you follow follows you back.'],
        'vazio.DEIXARAM': ['Nobody unfollowed', 'Everyone you follow from earlier exports is still there.'],
        'vazio.DEIXARAM.sem': [
            'A second export is missing',
            'Save this one and load another in a few weeks. The difference between them shows who unfollowed.'
        ],
        'vazio.NAO_SIGO': ['You follow everyone back', 'No follower is waiting for a follow back.'],
        'vazio.MUTUOS': ['No mutual follows', 'Nobody you follow follows you back.'],
        'vazio.busca': ['No profile matching “{busca}” in this list', 'Check the name or look in another tab.'],
        'vazio.zerada': ({ n, total }) => [
            'List cleared',
            `You already handled ${n} ${plural(total, 'profile', 'profiles')} here.`
        ],
        'vazio.padrao': ['Nothing here', 'No profile in this category.'],
        'card.copiar': 'Copy @',
        'card.copiarRotulo': 'Copy {user}',
        'card.abrir': 'Open profile',
        'card.abrirTitulo': 'Open profile on Instagram',
        'card.abrirRotulo': 'Open {user}’s profile on Instagram',
        'card.pareiDeSeguir': 'Unfollowed',
        'card.resolvido': 'Done',
        'card.resolverTitulo': '{rotulo}: remove from list',
        'card.resolverRotulo': '{rotulo}: remove {user} from list',
        'pagina.anterior': 'Previous page',
        'pagina.proxima': 'Next page',

        'tema.claro': 'Switch to light mode',
        'tema.escuro': 'Switch to dark mode',
        'topo.voltar': 'Back to top',

        'triagem.rotulo': 'Review profiles one by one',
        'triagem.fim': 'Queue done',
        'triagem.fimTexto': ({ n, marcados }) => `${n} profiles reviewed. ${marcados} marked as "unfollowed".`,
        'triagem.fimNota':
            'Marking here only removes the profile from your working list. The unfollow itself happens on Instagram.',
        'triagem.fechar': 'Close',
        'triagem.progresso': '{i} of {n}',
        'triagem.sairTitulo': 'Exit (Esc)',
        'triagem.sairRotulo': 'Exit review',
        'triagem.abrir': 'Open',
        'triagem.manter': 'Keep',
        'triagem.espaco': 'Space',
        'triagem.voltar': 'Back',
        'triagem.dica': 'O opens · → keeps · Space marks · ← undoes',
        'triagem.dicaSemAbrir': '→ keeps · Space marks · ← undoes',

        'app.naoReconheci':
            'No followers or following list found here. See the guide: the export must be JSON, with "Followers and following" selected.',
        'app.salvarFalhou': 'Couldn’t save: {erro}',
        'app.saiuDaLista': '@{user} removed from the list.',
        'app.desfazer': 'Undo',
        'app.faltaSeguidores': 'followers',
        'app.faltaSeguindo': 'following',
        'app.lidos': 'Files read. Save as a snapshot to compare later.',
        'app.faltaMistura':
            'The {rotulo} list ({arquivo}) of this export is missing — the one on screen came from the previous snapshot and would mix two dates.',
        'app.falta': 'The {rotulo} list ({arquivo}) is missing.',
        'app.recortado':
            'The export looks clipped: your oldest follower is from {seguidores}, but you follow people since {seguindo}. Export again choosing "All time".',
        'origem.arquivo': 'taken from the file date',
        'origem.conteudo': 'estimated from content — check it',
        'origem.manual': 'set by you',
        'data.exemplo': 'demo data',
        'data.faltaOutra': 'the other list of this export is missing',
        'data.faltaMetade': 'the other half of this export is missing',
        'data.guardado': 'this export is already saved',
        'salvar.botao': 'Save as snapshot',
        'salvar.botaoData': 'Save snapshot of {data}',
        'salvar.recortado': ({ seguidores, seguindo, dias }) =>
            'This export looks clipped by a date range.\n\n' +
            `Your oldest follower is from ${seguidores}, but you follow people since ${seguindo} — a gap of ${dias} days.\n\n` +
            'Saving it makes the app treat every missing old follower as if they had unfollowed you, skewing the analysis. Export again choosing "All time".\n\nSave anyway?',
        'salvar.nadaSalvo': 'Nothing was saved. Export again with "All time".',
        'salvar.substituir': ({ dia }) =>
            `A snapshot from ${dia} already exists.\n\n` +
            'Replacing deletes the previous one and you lose the comparison for that interval. If this export is from another date, cancel and fix the date first.\n\nReplace anyway?',
        'salvar.nadaAlterado': 'Nothing changed. Adjust the date and try again.',
        'salvar.atualizado': 'Snapshot of {data} updated.',
        'salvar.salvo': 'Snapshot of {data} saved. Total: {total}.',
        'salvar.falhou': 'Couldn’t save snapshot: {erro}',
        'exemplo.toast': 'Demo data on screen. Nothing was saved.',
        'exemplo.bloqueado': 'This touches your real data. Leave the demo first.',
        'triagem.nada': 'No profile in this list to review.',
        'triagem.marcados': '{n} profile(s) marked in review.',
        'backup.gerado': 'Backup created with {n} snapshot(s).',
        'backup.restaurado': 'Backup restored. {n} snapshot(s) available.',
        'historico.limpar': 'Clear the history of profiles you already handled?',
        'armazenamento.indisponivel':
            'Your browser doesn’t allow saving data in this mode. Use Backup before closing.',

        'erro.json': '"{nome}" isn’t valid JSON. Make sure you downloaded the export as JSON (not HTML).',
        'erro.zipSemSuporte': 'Your browser can’t open .zip files. Unzip it and send the .json files.',
        'erro.zipInvalido': '"{nome}" doesn’t look like a valid .zip.',
        'erro.zip64': 'This .zip is too large (ZIP64). Unzip it and send the .json files.',
        'erro.zipSemListas':
            'No followers/following found inside "{nome}". Check that you selected "Followers and following" and JSON.',
        'erro.zipHtml': '"{nome}" inside the .zip isn’t JSON. Export again choosing JSON, not HTML.',
        'erro.zipFalhou': 'Couldn’t unzip "{nome}".',
        'erro.cheio': 'Browser storage is full. Download a backup and delete older snapshots.',
        'erro.backupInvalido': 'Invalid backup file.',
        'erro.naoEBackup': 'This file isn’t a Verifica Seguidores backup.',

        // Blocos do index.html (o português está no próprio HTML).
        'html.intro.titulo': 'Who doesn’t <span class="grifo">follow you back</span>',
        'html.intro.texto': 'From the export Instagram gives you, read on your own computer. No login, no upload.',
        'html.passo1': 'Request your export from Instagram (<button type="button" id="btnAbrirGuia" class="btn-link">how</button>)',
        'html.passo2': 'Drop the .zip here, no need to unzip',
        'html.passo3': 'See who follows, who doesn’t, and decide',
        'html.dropzone.titulo': 'Drop the Instagram .zip here',
        'html.dropzone.texto': 'It’s read right here and never leaves your computer.',
        'html.dropzone.acao': 'Choose file',
        'html.exemplo.botao': 'Try with demo data',
        'html.exemplo.texto': 'The export takes a while. See the app now.',
        'html.novoExport': 'New export',
        'html.dados': 'Data',
        'html.backup.baixar': 'Download backup',
        'html.backup.restaurar': 'Restore backup',
        'html.data.rotulo': 'Export date',
        'html.salvar.nota': 'With two exports you can see who unfollowed.',
        'html.triagem': 'Review one by one',
        'html.ordem.recente': 'Newest',
        'html.ordem.antigo': 'Oldest',
        'html.solte': 'Drop the .zip anywhere',
        'html.guia.titulo': 'How to get your data from Instagram',
        'html.guia.corpo': `
                <span class="guia-passo">1. Request the export</span>
                <p>In the Instagram app or at <code>accountscenter.instagram.com</code>:</p>
                <div class="caminho">
                    Profile → Menu ☰ → <strong>Accounts Center</strong><br>
                    → Your information and permissions<br>
                    → <strong>Download your information</strong><br>
                    → Create export → <strong>Export to device</strong>
                </div>
                <p>In the options, choose:</p>
                <ul>
                    <li>Information: <strong>only "Followers and following"</strong></li>
                    <li>Date range: <strong>All time</strong></li>
                    <li>Format: <strong>JSON</strong></li>
                </ul>
                <div class="destaque">
                    The two usual mistakes: choosing <strong>HTML</strong> instead of JSON
                    (the app can’t read it) and a <strong>short date range</strong>, which
                    cuts old followers and makes it look like they unfollowed you.
                    Selecting only "Followers and following" also gets the file out in
                    minutes, not hours.
                </div>
                <span class="guia-passo">2. Download the .zip when it’s ready</span>
                <p>
                    Instagram notifies you, or emails you, when the file is ready — usually
                    from a few minutes to a few hours. Download the <code>.zip</code> and
                    leave it as it is.
                </p>
                <span class="guia-passo">3. Drop the .zip on this page</span>
                <p>
                    No need to unzip: the app finds the followers and following files
                    inside. If you prefer to unzip, they are in
                    <code>connections/followers_and_following/</code> — send
                    <code>followers_1.json</code> (plus <code>_2</code>, <code>_3</code>… if
                    any) together with <code>following.json</code>, all at once.
                </p>
                <p>
                    Nothing is copied or sent to any server: the browser reads the content
                    and the analysis happens right there, on your machine.
                </p>
                <div class="destaque">
                    <strong>Repeat in a few weeks.</strong> With one export the app can tell
                    who doesn’t follow you back. Someone who unfollows simply disappears
                    from the list, so that only shows up by comparing two exports from
                    different dates.
                </div>`,
        'html.rodape.destaque': '<strong>Nothing leaves your computer.</strong> No upload, no cookies, no analytics.',
        'html.rodape.titulo': 'Privacy, in detail',
        'html.rodape.itens': `
                    <li>
                        <strong>Where your data lives.</strong> In your browser’s own storage, on
                        your machine. Clearing browsing data erases everything — use backup
                        if you want to keep the history.
                    </li>
                    <li>
                        <strong>Verifiable, not just a promise.</strong> The file itself carries a
                        security policy that blocks any network connection from the page.
                        Open the browser’s Network tab and check, or use the app offline.
                    </li>
                    <li>
                        <strong>The list holds other people’s data.</strong> These are the @ of
                        who follows you and who you follow, and they didn’t choose to be in
                        it. Since it runs only on your machine, nobody else sees it. Don’t
                        share the list.
                    </li>
                    <li>
                        <strong>No cloud.</strong> The app is a file on your computer. There is no
                        server, account or website behind it. The only outbound link opens a
                        profile on Instagram, when you click it.
                    </li>
                    <li>
                        <strong>Not affiliated with Meta.</strong> This project is not affiliated
                        with, sponsored or endorsed by Instagram or Meta. It never connects to
                        Instagram: it only reads the file Meta gives you when you request
                        your data.
                    </li>`,
        'attr.busca': 'Search profile',
        'attr.ordenar': 'Sort by',
        'attr.novoExport': 'Load new export',
        'attr.dados': 'Your data',
        'attr.idioma': 'Language',
        'attr.triagem': 'Review one by one, with the keyboard',
        'attr.painel': 'Summary and navigation',
        'attr.paginas': 'List pages',
        'attr.atalho': 'Keyboard shortcut',
        'attr.topo': 'Back to top'
    }
};

const lerSalvo = () => {
    try {
        return localStorage.getItem(CHAVE_IDIOMA);
    } catch {
        return null;
    }
};

/** Escolha salva; senão, a língua do navegador. Fora do navegador, português. */
const detectar = () => {
    if (typeof document === 'undefined') return 'pt';
    const salvo = lerSalvo();
    if (IDIOMAS.includes(salvo)) return salvo;
    return (navigator.language ?? 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
};

const interpolar = (texto, vars) => texto.replace(/\{(\w+)\}/g, (_m, k) => vars[k] ?? '');

export const I18n = {
    idioma: detectar(),
    ouvintes: [],

    get locale() {
        return this.idioma === 'en' ? 'en-US' : 'pt-BR';
    },

    /** Texto da chave no idioma atual. Valores podem ser texto, lista ou função. */
    t(chave, vars = {}) {
        const v = TEXTOS[this.idioma][chave] ?? TEXTOS.pt[chave];
        if (v == null) return chave;
        if (typeof v === 'function') return v(vars);
        if (Array.isArray(v)) return v.map((s) => interpolar(s, vars));
        return interpolar(v, vars);
    },

    definir(idioma, { salvar = true } = {}) {
        if (!IDIOMAS.includes(idioma)) return;
        this.idioma = idioma;
        if (salvar) {
            try {
                localStorage.setItem(CHAVE_IDIOMA, idioma);
            } catch {
                /* Sem armazenamento, vale só nesta sessão. */
            }
        }
        this.aplicarNoDocumento();
        for (const fn of this.ouvintes) fn(idioma);
    },

    aoTrocar(fn) {
        this.ouvintes.push(fn);
    },

    /**
     * Textos fixos do HTML. `data-i18n="chave"` troca o conteúdo; `data-i18n-attr`
     * troca atributos, no formato "placeholder:chave;aria-label:chave".
     */
    aplicarNoDocumento() {
        const en = this.idioma === 'en';
        document.documentElement.lang = en ? 'en' : 'pt-BR';
        document.title = this.t('doc.titulo');

        for (const n of document.querySelectorAll('[data-i18n]')) {
            n._original ??= n.innerHTML;
            const alvo = en ? TEXTOS.en[`html.${n.dataset.i18n}`] ?? n._original : n._original;
            if (n.innerHTML !== alvo) n.innerHTML = alvo;
        }
        for (const n of document.querySelectorAll('[data-i18n-attr]')) {
            n._originais ??= {};
            for (const par of n.dataset.i18nAttr.split(';')) {
                const [attr, chave] = par.split(':');
                if (!(attr in n._originais)) n._originais[attr] = n.getAttribute(attr);
                const valor = en ? TEXTOS.en[`attr.${chave}`] ?? n._originais[attr] : n._originais[attr];
                if (valor != null) n.setAttribute(attr, valor);
            }
        }
        for (const b of document.querySelectorAll('[data-idioma]')) {
            b.setAttribute('aria-pressed', String(b.dataset.idioma === this.idioma));
        }
    }
};

export const t = (chave, vars) => I18n.t(chave, vars);
