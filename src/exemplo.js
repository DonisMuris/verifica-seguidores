/**
 * Export sintético para o modo de demonstração.
 *
 * Existe porque quem abre o app sem ter pedido o export ao Instagram não tem
 * nada para ver: a tela é um formulário, e a análise — que é o produto — fica
 * atrás de um arquivo que leva horas para chegar.
 *
 * Os perfis são inventados. NUNCA trocar isto por dados reais, nem para
 * screenshot: a lista traz @ de pessoas de verdade, e publicar material a
 * partir dela contraria exatamente o que o app promete.
 *
 * São três snapshots de propósito. Com um só, a demonstração mostraria a metade
 * da análise (quem não segue de volta) e a aba de quem deixou de seguir vazia.
 */

import { criarSnapshot } from './analysis.js';

const SEMENTE = 0x5eed;

/**
 * Datas dos três exports, em dias atrás. O espaçamento define o que a análise
 * consegue afirmar: a data em que alguém deixou de seguir nunca sai mais precisa
 * que o intervalo entre dois snapshots, então vale manter os intervalos desiguais —
 * é o que acontece na vida real de quem pede o export quando lembra.
 */
const DIAS_DOS_EXPORTS = [97, 41, 4];

export const gerarSnapshotsDeExemplo = () => {
    const SEG_POR_DIA = 86400;
    const agora = Math.floor(Date.now() / 1000);
    const atras = (dias) => agora - Math.round(dias * SEG_POR_DIA);

    /**
     * PRNG de semente fixa, para a demonstração ser sempre a mesma e screenshots
     * refeitos ficarem comparáveis. `Math.imul` mantém a aritmética em 32 bits:
     * um LCG escrito com `*` estoura a precisão de inteiro do JavaScript na
     * primeira multiplicação e pode degenerar num ciclo curto.
     */
    let estado = SEMENTE;
    const rnd = () => {
        estado = (estado + 0x6d2b79f5) | 0;
        let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const entre = (min, max) => Math.round(rnd() * (max - min) + min);
    const sortear = (lista) => lista[Math.floor(rnd() * lista.length)];
    const diaEntre = (min, max) => atras(entre(min, max));

    const SILABAS = ['lu', 'ma', 'ra', 'ni', 'be', 'to', 'ca', 'vi', 'so', 'pe', 'da', 'gui', 'fer', 'lo', 'ana'];
    const SUFIXOS = ['.foto', 'ss', '.br', '', '.dev', '01', 'oo'];

    /**
     * O hífen é o que separa a demonstração de uma pessoa real -- e não a sorte.
     * Sem ele, sílabas + sufixo produzem exatamente a forma de um @ de verdade
     * ("belu", "lucass"), e o cartão, que diz "deixou de te seguir", passa a falar
     * de quem nunca entrou nesta história.
     *
     * A garantia não é estatística: o Instagram aceita apenas letras, números,
     * ponto e underscore -- é o que o RE_USERNAME do parser registra. Um @ com
     * hífen não pode existir lá. Não trocar isto por lista de bloqueio: handle
     * livre hoje é conta de alguém amanhã.
     */
    const MARCA = '-exemplo';
    const usados = new Set();
    const nome = () => {
        let n;
        do {
            n = sortear(SILABAS) + sortear(SILABAS) + (rnd() > 0.5 ? sortear(SILABAS) : '') + sortear(SUFIXOS);
        } while (usados.has(n));
        usados.add(n);
        return n + MARCA;
    };

    /**
     * Cada pessoa é descrita pelos três instantes que importam, e a presença
     * dela em cada snapshot sai disso. Montar os snapshots à mão, um por um,
     * deixaria fácil escrever um conjunto incoerente — alguém que "deixou de te
     * seguir" continuando na lista de seguidores, por exemplo.
     */
    const pessoas = [];
    const adicionar = (quantidade, montar) => {
        for (let i = 0; i < quantidade; i++) pessoas.push({ user: nome(), ...montar() });
    };

    /** Mútuos. Um quarto se seguiu quase ao mesmo tempo. */
    adicionar(270, () => {
        const seguiuVoceEm = diaEntre(100, 1200);
        return {
            seguiuVoceEm,
            voceSeguiuEm: rnd() > 0.75 ? seguiuVoceEm + 4 : seguiuVoceEm + entre(0, 30) * SEG_POR_DIA,
            deixouEm: null
        };
    });

    /** Mútuos que chegaram no meio da janela, para os snapshots não serem iguais. */
    adicionar(30, () => {
        const seguiuVoceEm = diaEntre(6, 95);
        return { seguiuVoceEm, voceSeguiuEm: seguiuVoceEm + entre(0, 3) * SEG_POR_DIA, deixouEm: null };
    });

    /** Te seguem e você ainda não retribuiu. */
    adicionar(95, () => ({ seguiuVoceEm: diaEntre(5, 900), voceSeguiuEm: null, deixouEm: null }));

    /** Você seguiu e nunca houve retorno. O grosso de qualquer lista. */
    adicionar(280, () => ({ seguiuVoceEm: null, voceSeguiuEm: diaEntre(5, 1100), deixouEm: null }));

    /**
     * Seguia você e deixou de seguir, com o primeiro follow vindo da pessoa. Só
     * aparece comparando snapshots, por isso há dois lotes, um em cada intervalo.
     */
    const saiu = (diasDoFollow, diasDaSaida) => () => {
        const seguiuVoceEm = diaEntre(...diasDoFollow);
        return {
            seguiuVoceEm,
            voceSeguiuEm: rnd() > 0.6 ? seguiuVoceEm + 3 : seguiuVoceEm + entre(0, 5) * SEG_POR_DIA,
            deixouEm: diaEntre(...diasDaSaida)
        };
    };
    adicionar(12, saiu([110, 170], [45, 90]));
    adicionar(10, saiu([60, 150], [8, 38]));

    /** Também deixou de seguir, mas o primeiro follow foi seu. */
    adicionar(8, () => {
        const voceSeguiuEm = diaEntre(150, 400);
        return {
            seguiuVoceEm: voceSeguiuEm + entre(2, 20) * SEG_POR_DIA,
            voceSeguiuEm,
            deixouEm: diaEntre(6, 85)
        };
    });

    const snapshotEm = (takenAt) => {
        const followers = new Map();
        const following = new Map();

        for (const p of pessoas) {
            const seguiaNaData =
                p.seguiuVoceEm != null &&
                p.seguiuVoceEm <= takenAt &&
                (p.deixouEm == null || p.deixouEm > takenAt);

            if (seguiaNaData) followers.set(p.user, p.seguiuVoceEm);
            if (p.voceSeguiuEm != null && p.voceSeguiuEm <= takenAt) following.set(p.user, p.voceSeguiuEm);
        }

        return criarSnapshot(followers, following, takenAt);
    };

    return DIAS_DOS_EXPORTS.map((dias) => snapshotEm(atras(dias)));
};
