import { el } from './dom-utils.js';
import { icone, iniciais, matiz } from './icones.js';
import { rotuloSituacao, fatosDoPerfil } from './analysis.js';
import { t } from './i18n.js';

/**
 * Modo triagem: um perfil por vez, com teclado.
 *
 * O problema que resolve: revisar centenas de perfis numa grade obriga a abrir cada
 * link, voltar, procurar onde parou e repetir. Aqui a lista vira uma fila —
 * você decide, ela avança sozinha, e dá para voltar atrás.
 */

export const TriagemService = {
    ativa: false,
    lista: [],
    indice: 0,
    decisoes: [],
    onResolver: null,
    onDesfazer: null,
    onFechar: null,
    raiz: null,
    _teclado: null,

    abrir(lista, { onResolver, onDesfazer, onFechar, perfilClicavel = true }) {
        if (!lista.length) return false;
        this.lista = [...lista];
        this.indice = 0;
        this.decisoes = [];
        this.onResolver = onResolver;
        this.onDesfazer = onDesfazer;
        this.onFechar = onFechar;
        // Mesmo motivo do cartão: na demonstração não existe perfil para abrir.
        this.perfilClicavel = perfilClicavel;
        this.ativa = true;

        this._focoAnterior = document.activeElement;
        this.raiz = el('div', 'triagem');
        document.body.append(this.raiz);
        document.body.style.overflow = 'hidden';

        this._teclado = (e) => this.tecla(e);
        document.addEventListener('keydown', this._teclado);

        this.render();
        return true;
    },

    fechar() {
        if (!this.ativa) return;
        this.ativa = false;
        document.removeEventListener('keydown', this._teclado);
        document.body.style.overflow = '';
        this.raiz?.remove();
        this.raiz = null;
        this._focoAnterior?.focus?.();
        this.onFechar?.(this.decisoes.filter((d) => d.acao === 'unfollow').length);
    },

    tecla(e) {
        if (!this.ativa || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Tab') {
            this.prenderFoco(e);
            return;
        }
        // Com um botão focado, Enter e Espaço são dele. Sem isto, Tab até "Voltar"
        // e Espaço marcava o perfil como removido.
        if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('button')) return;

        const atalhos = {
            Escape: () => this.fechar(),
            ArrowRight: () => this.avancar('manter'),
            ArrowLeft: () => this.voltar(),
            Enter: () => this.avancar('manter'),
            ' ': () => this.avancar('unfollow'),
            u: () => this.avancar('unfollow'),
            U: () => this.avancar('unfollow'),
            o: () => this.abrirPerfil(),
            O: () => this.abrirPerfil()
        };
        if (!this.perfilClicavel) {
            delete atalhos.o;
            delete atalhos.O;
        }
        const acao = atalhos[e.key];
        if (!acao) return;
        e.preventDefault();
        acao();
    },

    /** O foco circula dentro do diálogo em vez de passear pela página atrás. */
    prenderFoco(e) {
        const botoes = [...(this.raiz?.querySelectorAll('button:not(:disabled)') ?? [])];
        if (!botoes.length) return;
        const ultimo = botoes.at(-1);
        const fora = !botoes.includes(document.activeElement);
        if (e.shiftKey && (fora || document.activeElement === botoes[0])) {
            e.preventDefault();
            ultimo.focus();
        } else if (!e.shiftKey && (fora || document.activeElement === ultimo)) {
            e.preventDefault();
            botoes[0].focus();
        }
    },

    perfilAtual() {
        return this.lista[this.indice] ?? null;
    },

    /** Nova aba. Reusar uma por nome exigiria abrir mão do noopener. */
    abrirPerfil() {
        if (!this.perfilClicavel) return;
        const p = this.perfilAtual();
        if (!p) return;
        window.open(
            `https://instagram.com/${encodeURIComponent(p.user)}/`,
            '_blank',
            'noopener'
        );
    },

    avancar(acao) {
        const p = this.perfilAtual();
        if (!p) return;

        this.decisoes.push({ user: p.user, acao });
        if (acao === 'unfollow') this.onResolver?.(p.user);

        if (this.indice >= this.lista.length - 1) {
            this.render(true);
            return;
        }
        this.indice += 1;
        this.render();
    },

    /**
     * Volta um passo e desfaz a decisão dele. Antes a marcação de unfollow ficava
     * gravada e só a contagem esquecia dela: o perfil reaparecia na fila, já fora
     * da lista, e não havia como trazê-lo de volta.
     */
    voltar() {
        if (this.indice === 0) return;
        this.indice -= 1;
        const desfeita = this.decisoes.pop();
        if (desfeita?.acao === 'unfollow') this.onDesfazer?.(desfeita.user);
        this.render();
    },

    render(finalizado = false) {
        if (!this.raiz) return;
        // Guardado para redesenhar no mesmo ponto quando o idioma muda.
        this.finalizado = finalizado;
        this.raiz.replaceChildren();

        const painel = el('div', 'triagem-painel');
        painel.tabIndex = -1;
        painel.setAttribute('role', 'dialog');
        painel.setAttribute('aria-modal', 'true');
        painel.setAttribute('aria-label', t('triagem.rotulo'));

        if (finalizado || !this.perfilAtual()) {
            const marcados = this.decisoes.filter((d) => d.acao === 'unfollow').length;
            const marca = el('div', 'triagem-fim-icone');
            marca.append(icone('checkCirculo', 40));
            painel.append(
                marca,
                el('h2', 'triagem-fim-titulo', t('triagem.fim')),
                el('p', 'triagem-fim-texto', t('triagem.fimTexto', { n: this.lista.length, marcados })),
                el('p', 'triagem-fim-nota', t('triagem.fimNota'))
            );
            const btn = el('button', 'triagem-btn triagem-btn-principal', t('triagem.fechar'));
            btn.addEventListener('click', () => this.fechar());
            painel.append(btn);
            this.raiz.append(painel);
            btn.focus();
            return;
        }

        const p = this.perfilAtual();

        // Cabeçalho: progresso e saída
        const topo = el('div', 'triagem-topo');
        topo.append(el('span', 'triagem-progresso', t('triagem.progresso', { i: this.indice + 1, n: this.lista.length })));
        const btnSair = el('button', 'triagem-sair');
        btnSair.title = t('triagem.sairTitulo');
        btnSair.setAttribute('aria-label', t('triagem.sairRotulo'));
        btnSair.append(icone('fechar', 15));
        btnSair.addEventListener('click', () => this.fechar());
        topo.append(btnSair);

        const barra = el('div', 'triagem-barra');
        const preenchida = el('div', 'triagem-barra-fill');
        preenchida.style.width = `${((this.indice + 1) / this.lista.length) * 100}%`;
        barra.append(preenchida);

        // Corpo: avatar + identidade, depois os detalhes
        const corpo = el('div', 'triagem-corpo');

        const cabecalho = el('div', 'triagem-cabecalho');
        const avatar = el('div', 'triagem-avatar', iniciais(p.user));
        avatar.style.setProperty('--h', matiz(p.user));

        const identidade = el('div');
        identidade.append(el('div', 'triagem-user', `@${p.user}`));
        const selos = el('div', 'triagem-selos');
        selos.append(el('span', 'triagem-badge', rotuloSituacao(p.situacao)));
        identidade.append(selos);

        cabecalho.append(avatar, identidade);
        corpo.append(cabecalho);

        const fatos = fatosDoPerfil(p);
        if (fatos.length) {
            const ul = el('ul', 'triagem-fatos');
            for (const f of fatos) ul.append(el('li', null, f));
            corpo.append(ul);
        }

        // Ações
        const acoes = el('div', 'triagem-acoes');

        let btnAbrir = null;
        if (this.perfilClicavel) {
            btnAbrir = el('button', 'triagem-btn triagem-btn-abrir');
            btnAbrir.append(icone('abrir', 17), el('span', null, t('triagem.abrir')), el('kbd', null, 'O'));
            btnAbrir.addEventListener('click', () => this.abrirPerfil());
        }

        const btnManter = el('button', 'triagem-btn');
        btnManter.append(icone('check', 17), el('span', null, t('triagem.manter')), el('kbd', null, '→'));
        btnManter.addEventListener('click', () => this.avancar('manter'));

        const btnUnfollow = el('button', 'triagem-btn triagem-btn-unfollow');
        btnUnfollow.append(
            icone('remover', 17),
            el('span', null, t('card.pareiDeSeguir')),
            el('kbd', null, t('triagem.espaco'))
        );
        btnUnfollow.addEventListener('click', () => this.avancar('unfollow'));

        acoes.append(...[btnAbrir, btnManter, btnUnfollow].filter(Boolean));

        const rodape = el('div', 'triagem-rodape');
        const btnVoltar = el('button', 'triagem-voltar');
        btnVoltar.append(icone('voltar', 14), el('span', null, t('triagem.voltar')));
        btnVoltar.disabled = this.indice === 0;
        btnVoltar.addEventListener('click', () => this.voltar());
        rodape.append(btnVoltar);
        rodape.append(el('span', 'triagem-dica', t(this.perfilClicavel ? 'triagem.dica' : 'triagem.dicaSemAbrir')));

        painel.append(topo, barra, corpo, acoes, rodape);
        this.raiz.append(painel);
        // Cada perfil recomeça do topo: sem isso, um perfil com muitas linhas
        // deixaria o seguinte aberto no meio.
        this.raiz.scrollTop = 0;
        painel.focus({ preventScroll: true });
    }
};
