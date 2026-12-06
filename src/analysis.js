/**
 * Motor de análise de relações.
 *
 * O app relata fatos do export: quem você segue, quem te segue, quem constava como
 * seguidor num export e não consta no seguinte. Não infere intenção. Houve aqui uma
 * pontuação de "isca"; saiu porque nenhum dado do export distingue quem seguiu já
 * pensando em sair de quem só perdeu o interesse, e o número dava a um palpite a
 * aparência de medida.
 *
 * Limite do dado: quem deixa de seguir some de followers_N.json, então um export
 * sozinho não separa "nunca te seguiu" de "seguia e parou". Isso só aparece
 * comparando dois exports.
 */

import { I18n, t } from './i18n.js';

export const SITUACAO = {
    NAO_SEGUE: 'NAO_SEGUE',
    DEIXOU_DE_SEGUIR: 'DEIXOU_DE_SEGUIR',
    SO_TE_SEGUE: 'SO_TE_SEGUE',
    MUTUO: 'MUTUO'
};

/** Rótulo de uma situação, no idioma atual. */
export const rotuloSituacao = (situacao) => t(`situacao.${situacao}`);

const DIA = 86400;
/** Abaixo disto, a ordem entre os dois follows não é distinguível. */
const JANELA_SIMULTANEO = 10;

/**
 * Piso para a data do export: o follow mais recente registrado. O arquivo não
 * pode ter sido gerado antes do último evento que ele contém.
 *
 * Usar isto sozinho é frágil — mede atividade, não data de geração. Quem passar
 * semanas sem seguir ninguém teria dois exports distintos deduzindo a mesma
 * data. Serve como piso de validação e como último recurso, não como fonte.
 */
export const deduzirDataDoExport = (followers, following) => {
    const agora = Math.floor(Date.now() / 1000);
    let maximo = 0;
    for (const mapa of [followers, following]) {
        for (const ts of mapa.values()) {
            if (Number.isFinite(ts) && ts > maximo && ts <= agora) maximo = ts;
        }
    }
    return maximo || agora;
};

/**
 * Data do export, em ordem de confiabilidade:
 *
 *  1. `mtime` — a data de modificação dos próprios JSONs, que o navegador
 *     entrega em `File.lastModified`. É o momento em que a Meta gerou o
 *     arquivo e, na prática, o valor exato.
 *  2. Maior timestamp do conteúdo, quando o mtime é implausível (arquivo
 *     reeditado, copiado sem preservar data, ou vindo de outro fuso).
 *
 * O mtime só é aceito se cair entre o último evento registrado e agora — um
 * export não pode ser mais antigo que o próprio conteúdo nem estar no futuro.
 */
export const resolverDataDoExport = ({ followers, following, mtime }) => {
    const agora = Math.floor(Date.now() / 1000);
    const piso = deduzirDataDoExport(followers, following);

    if (Number.isFinite(mtime) && mtime >= piso && mtime <= agora + 86400) {
        return { takenAt: mtime, origem: 'arquivo' };
    }
    return { takenAt: piso, origem: 'conteudo' };
};

/**
 * Detecta export recortado por intervalo de datas.
 *
 * Se o usuário pedir o export com "Último ano" em vez de "Todo o período", a
 * Meta corta a lista de seguidores mas entrega o following inteiro. O arquivo
 * parece válido e o app não teria como desconfiar — mas comparar um snapshot
 * completo com um recortado faz TODO seguidor antigo ausente virar um falso
 * "deixou de te seguir", contaminando a análise inteira.
 *
 * O sinal é a assimetria: num export completo, as duas listas começam mais ou
 * menos na mesma época (quando a conta foi criada). Num recortado, os
 * seguidores começam anos depois do primeiro follow que você deu.
 */
const FOLGA_JANELA = 180 * DIA;

export const detectarExportParcial = (followers, following) => {
    const menor = (mapa) => {
        let min = Infinity;
        for (const ts of mapa.values()) if (Number.isFinite(ts) && ts < min) min = ts;
        return Number.isFinite(min) ? min : null;
    };

    const inicioFollowers = menor(followers);
    const inicioFollowing = menor(following);
    if (inicioFollowers == null || inicioFollowing == null) return { parcial: false };

    const defasagem = inicioFollowers - inicioFollowing;
    return {
        parcial: defasagem > FOLGA_JANELA,
        inicioFollowers,
        inicioFollowing,
        defasagemDias: Math.round(defasagem / DIA)
    };
};

/**
 * Cria um snapshot serializável a partir dos Maps do parser.
 * Sem `takenAt` explícito, a data vem do conteúdo do export, não do relógio.
 */
export const criarSnapshot = (followers, following, takenAt) => ({
    takenAt: Number.isFinite(takenAt) ? takenAt : deduzirDataDoExport(followers, following),
    followers: Object.fromEntries(followers),
    following: Object.fromEntries(following)
});

const mapaDe = (obj) => new Map(Object.entries(obj ?? {}));

/**
 * Compara dois snapshots consecutivos e devolve os eventos de transição.
 * É a informação que um export sozinho não tem.
 */
export const diffSnapshots = (anterior, atual) => {
    const fAnt = mapaDe(anterior.followers);
    const fAtu = mapaDe(atual.followers);
    const gAnt = mapaDe(anterior.following);
    const gAtu = mapaDe(atual.following);

    const eventos = [];
    const push = (user, tipo) => eventos.push({ user, tipo, de: anterior.takenAt, ate: atual.takenAt });

    for (const user of fAtu.keys()) if (!fAnt.has(user)) push(user, 'SEGUIU_VOCE');
    for (const user of fAnt.keys()) if (!fAtu.has(user)) push(user, 'PAROU_DE_TE_SEGUIR');
    for (const user of gAtu.keys()) if (!gAnt.has(user)) push(user, 'VOCE_SEGUIU');
    for (const user of gAnt.keys()) if (!gAtu.has(user)) push(user, 'VOCE_PAROU');

    return eventos;
};

/**
 * Análise principal.
 * @param {Array} snapshots  ordenados do mais antigo ao mais recente
 * @param {Set}   historico  usernames que você já resolveu (parou de seguir)
 */
export const analisar = (snapshots, historico = new Set()) => {
    const ordenados = [...snapshots].sort((a, b) => a.takenAt - b.takenAt);
    const atual = ordenados.at(-1);
    if (!atual) return { perfis: [], resumo: null, temComparacao: false };

    const followers = mapaDe(atual.followers);
    const following = mapaDe(atual.following);
    const temComparacao = ordenados.length >= 2;

    /**
     * Para cada usuário, a última vez que o vimos como seguidor e o timestamp
     * original em que ele te seguiu — inclusive se ele já sumiu do snapshot atual.
     */
    const ultimoComoSeguidor = new Map();
    const seguiuVoceEmHistorico = new Map();
    for (const snap of ordenados) {
        for (const [user, ts] of Object.entries(snap.followers ?? {})) {
            ultimoComoSeguidor.set(user, snap.takenAt);
            if (!seguiuVoceEmHistorico.has(user) && ts != null) seguiuVoceEmHistorico.set(user, ts);
        }
    }

    const candidatos = new Set([...following.keys(), ...ultimoComoSeguidor.keys(), ...followers.keys()]);
    const perfis = [];

    for (const user of candidatos) {
        const voceSegueAgora = following.has(user);
        const teSegueAgora = followers.has(user);
        const jaTeSeguiu = ultimoComoSeguidor.has(user);

        // Sem follow em nenhuma direção não há o que decidir.
        if (!voceSegueAgora && !teSegueAgora) continue;

        const voceSeguiuEm = following.get(user) ?? null;
        const seguiuVoceEm = followers.get(user) ?? seguiuVoceEmHistorico.get(user) ?? null;

        const delta =
            voceSeguiuEm != null && seguiuVoceEm != null ? voceSeguiuEm - seguiuVoceEm : null;
        const quemVeioPrimeiro =
            delta == null ? null
            : Math.abs(delta) <= JANELA_SIMULTANEO ? 'SIMULTANEO'
            : delta > 0 ? 'ELES' : 'VOCE';

        // Entre quais exports o perfil saiu da lista de seguidores?
        let perdidoEntre = null;
        if (jaTeSeguiu && !teSegueAgora) {
            const visto = ultimoComoSeguidor.get(user);
            const posterior = ordenados.find((s) => s.takenAt > visto);
            if (posterior) perdidoEntre = [visto, posterior.takenAt];
        }

        let situacao;
        if (voceSegueAgora && teSegueAgora) situacao = SITUACAO.MUTUO;
        else if (teSegueAgora) situacao = SITUACAO.SO_TE_SEGUE;
        else situacao = perdidoEntre ? SITUACAO.DEIXOU_DE_SEGUIR : SITUACAO.NAO_SEGUE;

        const perfil = {
            user,
            voceSegueAgora,
            teSegueAgora,
            voceSeguiuEm,
            seguiuVoceEm,
            quemVeioPrimeiro,
            perdidoEntre,
            situacao,
            resolvido: historico.has(user)
        };

        perfis.push(perfil);
    }

    perfis.sort((a, b) => (b.voceSeguiuEm ?? 0) - (a.voceSeguiuEm ?? 0));

    const conta = (s) => perfis.filter((p) => p.situacao === s && !p.resolvido).length;
    const resumo = {
        snapshots: ordenados.length,
        primeiroSnapshot: ordenados[0].takenAt,
        ultimoSnapshot: atual.takenAt,
        seguidores: followers.size,
        seguindo: following.size,
        temComparacao,
        deixaramDeSeguir: conta(SITUACAO.DEIXOU_DE_SEGUIR),
        naoSeguem: conta(SITUACAO.NAO_SEGUE),
        mutuos: conta(SITUACAO.MUTUO),
        soTeSeguem: conta(SITUACAO.SO_TE_SEGUE)
    };
    resumo.naoRetribuem = resumo.deixaramDeSeguir + resumo.naoSeguem;
    resumo.taxaReciprocidade = resumo.seguindo ? resumo.mutuos / resumo.seguindo : 0;

    return { perfis, resumo, temComparacao, eventos: temComparacao ? diffSnapshots(ordenados.at(-2), atual) : [] };
};

/** Formata uma duração em segundos de forma legível. */
export const formatarDuracao = (seg) => {
    if (seg == null) return '—';
    if (seg < 60) return `${Math.round(seg)}s`;
    if (seg < 3600) return `${Math.round(seg / 60)}min`;
    if (seg < DIA) return `${Math.round(seg / 3600)}h`;
    if (seg < 30 * DIA) return `${Math.round(seg / DIA)}d`;
    if (seg < 365 * DIA) return t('duracao.meses', { n: Math.round(seg / (30 * DIA)) });
    return t('duracao.anos', { n: (seg / (365 * DIA)).toFixed(1) });
};

export const formatarData = (ts) =>
    ts == null ? '—' : new Date(ts * 1000).toLocaleDateString(I18n.locale);

/**
 * O que o export permite dizer sobre um perfil, em frases curtas. Só datas e
 * ordem: nada aqui interpreta por que a pessoa seguiu ou deixou de seguir.
 */
export const fatosDoPerfil = (p, agora = Math.floor(Date.now() / 1000)) => {
    if (p.situacao === SITUACAO.SO_TE_SEGUE) {
        return p.seguiuVoceEm != null ? [t('fato.teSegueDesde', { data: formatarData(p.seguiuVoceEm) })] : [];
    }

    const fatos = [];
    if (p.voceSeguiuEm != null) {
        const ha = formatarDuracao(Math.max(0, agora - p.voceSeguiuEm));
        fatos.push(t('fato.voceSegueDesde', { data: formatarData(p.voceSeguiuEm), ha }));
    }
    if (p.perdidoEntre) {
        const [visto, ausente] = p.perdidoEntre;
        fatos.push(t('fato.teSeguiaEm', { visto: formatarData(visto), ausente: formatarData(ausente) }));
    }
    if (p.quemVeioPrimeiro) fatos.push(t(`ordem.${p.quemVeioPrimeiro}`));
    return fatos;
};
