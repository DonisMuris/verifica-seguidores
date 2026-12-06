import { SITUACAO, rotuloSituacao, formatarData, fatosDoPerfil } from './analysis.js';
import { el } from './dom-utils.js';
import { icone, iniciais, matiz } from './icones.js';
import { I18n, t } from './i18n.js';

export const dom = {
    arquivosInput: document.getElementById('arquivosInput'),
    dropzone: document.getElementById('dropzone'),
    btnSalvarSnapshot: document.getElementById('btnSalvarSnapshot'),
    dataSnapshot: document.getElementById('dataSnapshot'),
    origemData: document.getElementById('origem-data'),
    searchInput: document.getElementById('searchInput'),
    ordenacao: document.getElementById('ordenacao'),
    btnResetHistory: document.getElementById('btnResetHistory'),
    btnTriagem: document.getElementById('btnTriagem'),
    btnTema: document.getElementById('btnTema'),
    btnExportarBackup: document.getElementById('btnExportarBackup'),
    inputImportarBackup: document.getElementById('inputImportarBackup'),
    usersGrid: document.getElementById('users-grid'),
    paginationControls: document.getElementById('pagination-controls'),
    statusFollowers: document.getElementById('status-followers'),
    statusFollowing: document.getElementById('status-following'),
    statsBar: document.getElementById('stats-bar'),
    abaDescricao: document.getElementById('aba-descricao'),
    contexto: document.getElementById('contexto'),
    linhaDoTempo: document.getElementById('linha-do-tempo'),
    guia: document.getElementById('guia'),
    btnExemplo: document.getElementById('btnExemplo'),
    faixaExemplo: document.getElementById('faixa-exemplo'),
    marcaIcone: document.getElementById('marca-icone'),
    seloModo: document.getElementById('selo-modo'),
    iconeBusca: document.getElementById('icone-busca'),
    iconeSolta: document.getElementById('icone-solta'),
    iconeRestaurar: document.getElementById('icone-restaurar'),
    iconeNovo: document.getElementById('icone-novo'),
    iconeDados: document.getElementById('icone-dados'),
    btnNovoExport: document.getElementById('btnNovoExport'),
    btnAbrirGuia: document.getElementById('btnAbrirGuia'),
    menuDados: document.getElementById('menuDados'),
    abaTitulo: document.getElementById('aba-titulo'),
    btnTopo: document.getElementById('btnTopo'),
    iconeEscudo: document.getElementById('icone-escudo'),
    toasts: document.getElementById('toasts')
};

const pct = (v) => `${Math.round((v ?? 0) * 100)}%`;
const num = (v) => (v ?? 0).toLocaleString(I18n.locale);

/**
 * As quatro perguntas que o usuário realmente faz, nesta ordem.
 *
 * Antes as abas eram nomeadas pelo vocabulário do motor ("Iscas", "Confirmadas",
 * "Não seguem", "Te seguem") — duas delas quase idênticas na leitura rápida, e a
 * diferença entre "não seguem" e "te seguem" era uma palavra. Aqui cada aba diz
 * a direção da relação por extenso, e `descricao` repete a regra logo abaixo.
 *
 * "Deixaram de me seguir" é subconjunto de "não me seguem de volta"; a
 * descrição avisa disso em vez de deixar o usuário achar que os números não fecham.
 */
export const ABAS = [
    {
        id: 'NAO_ME_SEGUEM',
        filtro: (p) => p.voceSegueAgora && !p.teSegueAgora,
        metrica: (resumo, total) => ({
            nota: resumo.seguindo ? t('aba.NAO_ME_SEGUEM.nota', { n: num(resumo.seguindo) }) : null,
            proporcao: resumo.seguindo ? total / resumo.seguindo : 0
        }),
        descricao: () => t('aba.NAO_ME_SEGUEM.desc')
    },
    {
        id: 'DEIXARAM',
        filtro: (p) => p.situacao === SITUACAO.DEIXOU_DE_SEGUIR,
        // Aqui "recente" é quando a pessoa saiu da lista, não quando você seguiu.
        carimbo: (p) => p.perdidoEntre?.[1] ?? 0,
        metrica: (resumo) =>
            resumo.temComparacao
                ? { nota: t('aba.DEIXARAM.nota', { n: resumo.snapshots }) }
                : { valor: '—', nota: t('aba.DEIXARAM.notaSem') },
        descricao: (resumo) => t(resumo.temComparacao ? 'aba.DEIXARAM.desc' : 'aba.DEIXARAM.descSem'),
        rodape: () => t('aba.DEIXARAM.rodape')
    },
    {
        id: 'NAO_SIGO',
        filtro: (p) => p.situacao === SITUACAO.SO_TE_SEGUE,
        metrica: (resumo) => ({ nota: t('aba.NAO_SIGO.nota', { n: num(resumo.seguidores) }) }),
        descricao: () => t('aba.NAO_SIGO.desc')
    },
    {
        id: 'MUTUOS',
        filtro: (p) => p.situacao === SITUACAO.MUTUO,
        metrica: (resumo) => ({
            nota: t('aba.MUTUOS.nota', { pct: pct(resumo.taxaReciprocidade) }),
            proporcao: resumo.taxaReciprocidade
        }),
        descricao: () => t('aba.MUTUOS.desc')
    }
];

// O rótulo de cada aba vem do idioma atual, lido na hora.
for (const aba of ABAS) {
    Object.defineProperty(aba, 'rotulo', { get: () => t(`aba.${aba.id}`) });
}

export const ABA_PADRAO = ABAS[0].id;

export const acharAba = (id) => ABAS.find((a) => a.id === id) ?? ABAS[0];

const contarAba = (perfis, aba) => perfis.filter((p) => !p.resolvido && aba.filtro(p)).length;

export const UIService = {
    itemsPerPage: 50,

    /**
     * Cartões de métrica E navegação ao mesmo tempo.
     *
     * Antes eram dois controles empilhados: uma barra de números e, logo abaixo,
     * um segmentado de abas que filtrava por esses mesmos números. Unir os dois
     * elimina a tradução mental entre "N não retribuem" e a aba que os mostra.
     */
    renderizarNavegacao(perfis, resumo, abaAtiva, onTrocarAba) {
        // A barra é refeita a cada troca: sem devolver o foco, quem navega por
        // teclado cai no topo da página a cada aba.
        const tinhaFoco = dom.statsBar.contains(document.activeElement);
        dom.statsBar.replaceChildren();
        this.renderizarSeloModo(resumo);
        if (!resumo) return;

        for (const aba of ABAS) {
            const total = contarAba(perfis, aba);
            const m = aba.metrica?.(resumo, total) ?? {};
            const ativo = aba.id === abaAtiva;

            const btn = el('button', `card-nav ${ativo ? 'ativo' : ''}`);
            btn.setAttribute('aria-pressed', String(ativo));
            btn.append(el('span', 'card-nav-rotulo', aba.rotulo));

            const valor = el('span', 'card-nav-valor');
            valor.append(el('span', 'number', m.valor ?? num(total)));
            if (m.nota) valor.append(el('span', 'nota', m.nota));
            btn.append(valor);

            if (m.proporcao != null) {
                const trilho = el('span', 'trilho');
                const preenchido = el('i');
                preenchido.style.width = `${Math.min(100, Math.round(m.proporcao * 100))}%`;
                trilho.append(preenchido);
                btn.append(trilho);
            }

            btn.addEventListener('click', () => onTrocarAba(aba.id));
            dom.statsBar.append(btn);
            if (ativo && tinhaFoco) btn.focus();
        }
    },

    /** Título da lista, com o total, e uma frase dizendo o que ela contém. */
    renderizarDescricaoAba(aba, resumo, total, busca = '') {
        if (!dom.abaDescricao) return;
        dom.abaTitulo?.replaceChildren();
        dom.abaDescricao.replaceChildren();
        if (!resumo) return;

        const contagem = busca
            ? t('lista.contagemBusca', { n: num(total), busca })
            : t('lista.contagem', { n: num(total), total });
        dom.abaTitulo?.append(aba.rotulo, el('span', null, contagem));
        dom.abaDescricao.append(el('span', null, aba.descricao?.(resumo) ?? ''));
        if (aba.rodape && total) dom.abaDescricao.append(' ', el('em', null, aba.rodape()));
    },

    /** Números de fundo que não são navegação: contexto, não decisão. */
    renderizarContexto(resumo) {
        if (!dom.contexto) return;
        dom.contexto.replaceChildren();
        if (!resumo) return;

        const item = (valor, rotulo) => {
            const s = el('span');
            s.append(el('b', null, valor), ` ${rotulo}`);
            return s;
        };
        dom.contexto.append(
            item(num(resumo.seguidores), t('contexto.seguidores')),
            item(num(resumo.seguindo), t('contexto.seguindo'))
        );
    },

    /** Selo no topo: quantos exports sustentam o que está na tela. */
    renderizarSeloModo(resumo) {
        if (!dom.seloModo) return;
        if (!resumo) {
            dom.seloModo.hidden = true;
            return;
        }
        const n = resumo.snapshots;
        dom.seloModo.hidden = false;
        dom.seloModo.className = `selo ${resumo.temComparacao ? 'selo-ok' : 'selo-neutro'}`;
        dom.seloModo.title = t(resumo.temComparacao ? 'selo.comparando' : 'selo.umExport');
        dom.seloModo.replaceChildren(
            icone(resumo.temComparacao ? 'checkCirculo' : 'info', 14),
            el('span', null, t('selo.exports', { n }))
        );
        if (resumo.temComparacao) dom.seloModo.append(el('span', 'selo-extra', t('selo.comparados')));
    },

    renderizarLinhaDoTempo(snapshots, resumo) {
        dom.linhaDoTempo.replaceChildren();
        if (snapshots.length < 1) return;

        const trilha = el('ul', 'timeline');
        snapshots.forEach((s, i) => {
            const ponto = el('li', 'timeline-item');
            ponto.append(icone('calendario', 13), el('span', null, formatarData(s.takenAt)));
            ponto.title = t('tempo.item', {
                seguidores: num(Object.keys(s.followers ?? {}).length),
                seguindo: num(Object.keys(s.following ?? {}).length)
            });
            if (i === snapshots.length - 1) ponto.classList.add('atual');
            trilha.append(ponto);
        });
        dom.linhaDoTempo.append(
            el('div', 'timeline-title', t('tempo.titulo', { n: snapshots.length })),
            trilha
        );
        dom.linhaDoTempo.append(
            el('p', 'timeline-nota', t(resumo?.temComparacao ? 'tempo.comparando' : 'tempo.umExport'))
        );
    },

    /**
     * Faixa de demonstração, no topo da página.
     *
     * Acima do título de propósito: o único jeito de a demonstração sair pela
     * culatra é alguém ler número inventado como se fosse o próprio.
     */
    renderizarFaixaExemplo(ativo, onSair) {
        if (!dom.faixaExemplo) return;
        dom.faixaExemplo.replaceChildren();
        if (!ativo) return;

        const caixa = el('div', 'faixa-exemplo');
        const texto = el('p');
        texto.append(
            el('strong', null, t('exemplo.titulo')),
            el('span', null, t('exemplo.texto'))
        );

        const btn = el('button', null, t('exemplo.sair'));
        btn.type = 'button';
        btn.addEventListener('click', onSair);

        caixa.append(icone('info', 16), texto, btn);
        dom.faixaExemplo.append(caixa);
    },

    atualizarStatusUpload(elemento, rotulo, tamanho, origem) {
        if (!elemento) return;
        elemento.replaceChildren(
            icone('check', 13),
            el('span', null, `${rotulo}: ${num(tamanho)}${origem ? ` · ${origem}` : ''}`)
        );
        // Cor vem da CSS, não daqui: um hex cravado no JS ignoraria o tema.
        elemento.classList.add('carregado');
    },

    /** Devolve o chip ao texto de espera, do jeito que o HTML nasce. */
    limparStatusUpload(elemento, rotulo) {
        if (!elemento) return;
        elemento.replaceChildren(document.createTextNode(t('chip.aguardando', { rotulo })));
        elemento.classList.remove('carregado');
    },

    atualizarBotaoReset(historicoSize) {
        dom.btnResetHistory.hidden = !historicoSize;
        dom.btnResetHistory.replaceChildren(
            icone('limpar', 15),
            el('span', null, t('dados.limpar', { n: num(historicoSize) }))
        );
    },

    /** Ícones que ficam fixos no HTML e não dependem de estado. */
    montarIconesFixos() {
        dom.marcaIcone?.replaceChildren(icone('marca', 18));
        dom.btnTopo?.replaceChildren(icone('topo', 18));
        dom.iconeEscudo?.replaceChildren(icone('escudo', 15));
        dom.iconeSolta?.replaceChildren(icone('subir', 22));
        dom.iconeBusca?.replaceChildren(icone('busca', 15));
        dom.iconeRestaurar?.replaceChildren(icone('subir', 15));
        dom.iconeNovo?.replaceChildren(icone('pacote', 15));
        dom.iconeDados?.replaceChildren(icone('arquivo', 15));
        dom.btnExportarBackup?.prepend(icone('baixar', 15));
        dom.btnTriagem?.prepend(icone('triagem', 15));
    },

    renderizarGrade(lista, currentPage, aba, onResolver, perfilClicavel = true, contexto = {}) {
        // Resolver um perfil refaz a lista. O foco vai para quem ocupou o lugar,
        // senão limpar vinte perfis por teclado exige vinte voltas desde o topo.
        const cards = [...dom.usersGrid.children];
        const focado = cards.findIndex((c) => c.contains(document.activeElement));
        dom.usersGrid.replaceChildren();

        if (!lista.length) {
            dom.usersGrid.append(this.vazio(aba, contexto));
            if (focado >= 0) dom.abaTitulo?.focus();
            return;
        }

        const inicio = (currentPage - 1) * this.itemsPerPage;
        for (const p of lista.slice(inicio, inicio + this.itemsPerPage)) {
            dom.usersGrid.append(this.criarCard(p, aba, onResolver, perfilClicavel));
        }

        if (focado >= 0) {
            const novos = dom.usersGrid.children;
            novos[Math.min(focado, novos.length - 1)].querySelector('.btn-resolver')?.focus({ preventScroll: true });
        }
    },

    /**
     * Lista vazia não é erro: cada aba tem um motivo diferente para estar vazia.
     * Busca sem resultado e fila toda resolvida são casos à parte, senão a tela
     * responderia "todo mundo retribui" a quem só digitou um nome errado.
     */
    vazio(aba, { busca = '', resolvidos = 0, temComparacao = true } = {}) {
        const chave = aba?.id === 'DEIXARAM' && !temComparacao ? 'vazio.DEIXARAM.sem' : `vazio.${aba?.id}`;
        const [titulo, texto] = busca
            ? t('vazio.busca', { busca })
            : resolvidos
              ? t('vazio.zerada', { n: num(resolvidos), total: resolvidos })
              : Array.isArray(t(chave)) ? t(chave) : t('vazio.padrao');
        const caixa = el('div', 'status-message');
        caixa.append(el('strong', null, titulo), el('span', null, texto));
        return caixa;
    },

    criarCard(p, aba, onResolver, perfilClicavel = true) {
        const card = el('div', 'user-card');
        const url = `https://instagram.com/${encodeURIComponent(p.user)}/`;

        // O export da Meta não traz foto: o monograma é a única âncora visual
        // possível.
        const avatar = el('div', 'avatar', iniciais(p.user));
        avatar.style.setProperty('--h', matiz(p.user));

        const info = el('div', 'card-info');
        const topo = el('div', 'card-topo');
        // Na demonstração o @ não vira link. Os perfis são inventados, então
        // mandar o navegador ao Instagram só pode levar a alguém que não tem
        // nada a ver com o que o cartão diz. O hífen do gerador já garante
        // que o endereço não existe; não oferecer o caminho é o que fecha.
        const link = el(perfilClicavel ? 'a' : 'span', 'user-link', `@${p.user}`);
        if (perfilClicavel) {
            link.href = url;
            // Nome de aba fixo não reusa a aba junto com noopener: medido, três
            // cliques abriam três abas. O noopener é o que vale a pena manter.
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
        }
        topo.append(link);
        // Dentro da própria aba a etiqueta repetiria o título. Ela só informa na
        // lista maior, onde as duas situações aparecem misturadas.
        if (p.situacao === SITUACAO.DEIXOU_DE_SEGUIR && aba?.id !== 'DEIXARAM') {
            topo.append(el('span', 'badge', rotuloSituacao(p.situacao)));
        }

        const meta = el('div', 'card-meta');
        for (const texto of fatosDoPerfil(p)) meta.append(el('span', null, texto));
        info.append(topo, meta);

        card.append(avatar, info);

        const acoes = el('div', 'card-acoes');

        const btnCopiar = el('button', 'btn-icone');
        btnCopiar.title = t('card.copiar');
        btnCopiar.setAttribute('aria-label', t('card.copiarRotulo', { user: p.user }));
        btnCopiar.append(icone('copiar', 15));
        btnCopiar.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(p.user);
                btnCopiar.replaceChildren(icone('check', 15));
                btnCopiar.classList.add('ok');
                setTimeout(() => {
                    btnCopiar.replaceChildren(icone('copiar', 15));
                    btnCopiar.classList.remove('ok');
                }, 1200);
            } catch {
                /* Área de transferência bloqueada: o @ continua visível no card. */
            }
        });
        acoes.append(btnCopiar);

        // Deixar de seguir acontece no Instagram, na mão: a Meta não permite
        // automatizar. O que o app pode fazer é encurtar o caminho até lá.
        if (perfilClicavel) {
            const btnAbrir = el('a', 'btn-acao');
            btnAbrir.href = url;
            btnAbrir.target = '_blank';
            btnAbrir.rel = 'noopener noreferrer';
            btnAbrir.title = t('card.abrirTitulo');
            btnAbrir.setAttribute('aria-label', t('card.abrirRotulo', { user: p.user }));
            btnAbrir.append(icone('abrir', 15), el('span', null, t('card.abrir')));
            acoes.append(btnAbrir);
        }

        // Mútuo não tem pendência: sem botão, o card fica só informativo.
        if (p.situacao !== SITUACAO.MUTUO) {
            const pendente = p.voceSegueAgora && !p.teSegueAgora;
            const rotulo = t(pendente ? 'card.pareiDeSeguir' : 'card.resolvido');
            const btnResolver = el('button', 'btn-acao btn-resolver');
            btnResolver.type = 'button';
            // O ícone era "remover pessoa", que promete um unfollow que o app não
            // faz. É uma marcação: tira da lista de trabalho, e só.
            btnResolver.title = t('card.resolverTitulo', { rotulo });
            btnResolver.setAttribute('aria-label', t('card.resolverRotulo', { rotulo, user: p.user }));
            btnResolver.append(icone('check', 15), el('span', null, rotulo));
            btnResolver.addEventListener('click', () => onResolver(p.user));
            acoes.append(btnResolver);
        }

        card.append(acoes);
        return card;
    },

    /** Paginação com janela deslizante — antes renderizava um botão por página. */
    renderizarControlesPaginacao(totalItems, currentPage, onPageChange) {
        dom.paginationControls.replaceChildren();
        const totalPages = Math.ceil(totalItems / this.itemsPerPage) || 1;
        if (totalPages <= 1) return;

        const criar = (texto, destino, desativado = false, ativo = false) => {
            const btn = el('button', `pagination-button ${ativo ? 'active' : ''}`, String(texto));
            btn.disabled = desativado;
            if (ativo) btn.setAttribute('aria-current', 'page');
            btn.addEventListener('click', () => {
                onPageChange(destino);
                // Mirava a barra de abas, que no desktop é fixa e já está na tela:
                // a página trocava e o leitor continuava no fim da lista.
                dom.abaTitulo?.focus({ preventScroll: true });
                dom.abaTitulo?.scrollIntoView({ block: 'start' });
            });
            dom.paginationControls.append(btn);
            return btn;
        };

        const janela = 2;
        const paginas = new Set([1, totalPages]);
        for (let i = currentPage - janela; i <= currentPage + janela; i++) {
            if (i >= 1 && i <= totalPages) paginas.add(i);
        }

        const btnAnterior = criar('', currentPage - 1, currentPage === 1);
        btnAnterior.replaceChildren(icone('esquerda', 15));
        btnAnterior.setAttribute('aria-label', t('pagina.anterior'));
        let ultima = 0;
        for (const p of [...paginas].sort((a, b) => a - b)) {
            if (p - ultima > 1) dom.paginationControls.append(el('span', 'reticencias', '…'));
            criar(p, p, false, p === currentPage);
            ultima = p;
        }
        const btnProximo = criar('', currentPage + 1, currentPage === totalPages);
        btnProximo.replaceChildren(icone('direita', 15));
        btnProximo.setAttribute('aria-label', t('pagina.proxima'));
    },

    fecharToast() {
        clearTimeout(this._fimToast);
        dom.toasts?.replaceChildren();
    },

    /**
     * Um aviso por vez: todos ocupam o mesmo lugar, e dois juntos se sobrepunham.
     * `acao` é opcional ({ rotulo, executar }) e estica o tempo na tela.
     */
    toast(mensagem, tipo = 'info', acao = null) {
        this.fecharToast();
        const aviso = el('div', `toast toast-${tipo}`);
        aviso.append(icone(tipo === 'erro' ? 'alerta' : tipo === 'ok' ? 'checkCirculo' : 'info', 16), el('span', null, mensagem));
        if (acao) {
            const btn = el('button', null, acao.rotulo);
            btn.type = 'button';
            btn.addEventListener('click', () => {
                this.fecharToast();
                acao.executar();
            });
            aviso.append(btn);
        }
        (dom.toasts ?? document.body).append(aviso);
        const vida = acao ? 8000 : tipo === 'erro' ? 6000 : 2600;
        this._fimToast = setTimeout(() => {
            aviso.classList.add('sai');
            this._fimToast = setTimeout(() => aviso.remove(), 400);
        }, vida);
    }
};
