import { StorageService } from './storage.js';
import { I18n, t } from './i18n.js';
import { ParserService } from './parser.js';
import { ZipService } from './zip.js';
import { dom, UIService, ABA_PADRAO, acharAba } from './ui.js';
import { analisar, criarSnapshot, formatarData, resolverDataDoExport, detectarExportParcial } from './analysis.js';
import { TriagemService } from './triagem.js';
import { gerarSnapshotsDeExemplo } from './exemplo.js';
import { TemaService } from './tema.js';

const AppState = {
    followers: new Map(),   // username -> quando ELE te seguiu
    following: new Map(),   // username -> quando VOCÊ seguiu
    snapshots: [],
    historico: new Set(),
    origemListas: { followers: null, following: null },  // 'arquivo' | 'snapshot'
    mtimeArquivos: null,      // File.lastModified dos JSONs carregados
    dataManual: null,         // data que o usuário digitou, se houver
    exportParcial: null,      // export recortado por intervalo de datas
    exemplo: false,           // demonstração com dados sintéticos na tela
    origemChips: null,        // chave da origem mostrada nos chips (exemplo, snapshot, backup)
    perfis: [],
    resumo: null,
    aba: ABA_PADRAO,
    pagina: 1
};

/**
 * A data que importa muda por aba: em "eu não sigo de volta" não existe
 * `voceSeguiuEm`, e ordenar por ele deixava a lista inteira empatada em zero.
 */
const carimboRelevante = (p) => p.voceSeguiuEm ?? p.seguiuVoceEm ?? 0;

const ORDENADORES = {
    recente: (a, b, carimbo) => carimbo(b) - carimbo(a),
    antigo: (a, b, carimbo) => (carimbo(a) || Infinity) - (carimbo(b) || Infinity),
    alfabetica: (a, b) => a.user.localeCompare(b.user)
};

const temDadosCarregados = () => AppState.followers.size > 0 && AppState.following.size > 0;

/**
 * As duas listas na tela vieram do MESMO export recém-carregado?
 *
 * Meia carga é armadilha: com seguidores novos e um "seguindo" reidratado do
 * snapshot anterior, a análise sai plausível e errada, e o snapshot gravado
 * carregaria duas datas diferentes. Nesse estado o app mostra o que dá, mas não
 * deixa salvar nem trata os dados como um export novo.
 */
const exportNovoNaTela = () =>
    AppState.origemListas.followers === 'arquivo' && AppState.origemListas.following === 'arquivo';

const SEG_DIA = 86400;
const paraInputDate = (ts) => new Date(ts * 1000).toISOString().slice(0, 10);
/** Meio-dia UTC evita que o fuso jogue a data para o dia anterior. */
const deInputDate = (valor) => Math.floor(new Date(`${valor}T12:00:00Z`).getTime() / 1000);

/**
 * Data que será gravada no snapshot. O usuário manda; na ausência dele, o
 * mtime do arquivo; e só então o conteúdo.
 */
const dataDoExport = () => {
    if (AppState.dataManual) return { takenAt: AppState.dataManual, origem: 'manual' };
    return resolverDataDoExport({
        followers: AppState.followers,
        following: AppState.following,
        mtime: AppState.mtimeArquivos
    });
};

// -------------------------------------------------------------- análise e render

const reanalisar = () => {
    // Só entra como snapshot provisório o que o usuário acabou de carregar de
    // arquivo. Quando os dados vêm de um snapshot já salvo, incluí-los de novo
    // duplicaria a mesma leitura e podia derrubar um snapshot real da análise.
    const provisorio =
        exportNovoNaTela() && temDadosCarregados()
            ? [criarSnapshot(AppState.followers, AppState.following, dataDoExport().takenAt)]
            : [];
    const salvosAnteriores = AppState.snapshots.filter(
        (s) => !provisorio.length || Math.abs(s.takenAt - provisorio[0].takenAt) >= SEG_DIA
    );

    const { perfis, resumo } = analisar([...salvosAnteriores, ...provisorio], AppState.historico);
    AppState.perfis = perfis;
    AppState.resumo = resumo;

    // Enquanto não há análise, a tela inteira é o passo "traga seus arquivos".
    document.body.dataset.estado = resumo ? 'pronto' : 'vazio';

    // A linha de salvar snapshot some antes do primeiro arquivo: ali ela era um
    // campo de data desabilitado e um botão morto sobre algo que ainda não dá
    // para fazer. Com meia carga ela volta, porque é a legenda dela que explica
    // que falta a outra metade do export.
    document.body.dataset.arquivos =
        AppState.followers.size || AppState.following.size ? 'sim' : 'nao';

    // Diz à tela se há algo por guardar. Com o export já salvo, o bloco de
    // entrada some inteiro e a lista sobe para o topo da página.
    const deArquivo = Object.values(AppState.origemListas).filter((o) => o === 'arquivo').length;
    document.body.dataset.carga = ['guardada', 'meia', 'nova'][deArquivo];

    UIService.renderizarFaixaExemplo(AppState.exemplo, () => ModoExemplo.sair());
    UIService.renderizarContexto(resumo);
    UIService.renderizarLinhaDoTempo(AppState.snapshots, resumo);
    UIService.renderizarNavegacao(perfis, resumo, AppState.aba, trocarAba);
    renderizarLista();
};

/** Quem cola um @ copiado do Instagram espera achar o perfil. */
const termoBuscado = () => dom.searchInput.value.trim().toLowerCase().replace(/^@/, '');

const listaVisivel = () => {
    const aba = acharAba(AppState.aba);
    const busca = termoBuscado();
    const ordenar = ORDENADORES[dom.ordenacao.value] ?? ORDENADORES.recente;
    const carimbo = aba.carimbo ?? carimboRelevante;
    return AppState.perfis
        .filter((p) => !p.resolvido && aba.filtro(p) && (!busca || p.user.includes(busca)))
        .sort((a, b) => ordenar(a, b, carimbo) || a.user.localeCompare(b.user));
};

const renderizarLista = () => {
    const aba = acharAba(AppState.aba);
    const lista = listaVisivel();
    const busca = termoBuscado();

    // Resolver o último item da última página deixava a lista em branco, com
    // perfis ainda nas páginas anteriores.
    const paginas = Math.max(1, Math.ceil(lista.length / UIService.itemsPerPage));
    AppState.pagina = Math.min(AppState.pagina, paginas);

    dom.searchInput.disabled = !AppState.perfis.length;
    if (dom.btnTriagem) dom.btnTriagem.disabled = !lista.length;

    UIService.renderizarDescricaoAba(aba, AppState.resumo, lista.length, busca);
    UIService.renderizarGrade(lista, AppState.pagina, aba, resolverNaLista, !AppState.exemplo, {
        busca,
        temComparacao: AppState.resumo?.temComparacao,
        resolvidos: lista.length ? 0 : AppState.perfis.filter((p) => p.resolvido && aba.filtro(p)).length
    });
    UIService.renderizarControlesPaginacao(lista.length, AppState.pagina, (novaPagina) => {
        AppState.pagina = novaPagina;
        renderizarLista();
    });
};

const trocarAba = (id) => {
    AppState.aba = id;
    AppState.pagina = 1;
    UIService.renderizarNavegacao(AppState.perfis, AppState.resumo, AppState.aba, trocarAba);
    renderizarLista();
};

const redesenharListas = () => {
    UIService.renderizarNavegacao(AppState.perfis, AppState.resumo, AppState.aba, trocarAba);
    renderizarLista();
};

/**
 * Marca (ou desmarca) um perfil como resolvido. Com rollback: se a gravação
 * falhar, o perfil volta ao estado anterior em vez de a tela dizer uma coisa e o
 * disco outra. Devolve se a mudança ficou.
 */
const definirResolvido = async (user, resolvido) => {
    const aplicar = (valor) => {
        if (valor) AppState.historico.add(user);
        else AppState.historico.delete(user);
        const alvo = AppState.perfis.find((p) => p.user === user);
        if (alvo) alvo.resolvido = valor;
        redesenharListas();
    };

    aplicar(resolvido);
    // Na demonstração o histórico é descartável. Gravar @ inventados sujaria
    // o histórico real de quem abriu o app só para ver como é.
    if (AppState.exemplo) return true;

    try {
        await StorageService.salvarHistorico(AppState.historico);
        UIService.atualizarBotaoReset(AppState.historico.size);
        return true;
    } catch (erro) {
        aplicar(!resolvido);
        UIService.toast(t('app.salvarFalhou', { erro: erro.message }), 'erro');
        return false;
    }
};

/** Um clique errado só se desfazia limpando o histórico inteiro. */
const resolverNaLista = async (user) => {
    if (!(await definirResolvido(user, true))) return;
    UIService.toast(t('app.saiuDaLista', { user }), 'info', {
        rotulo: t('app.desfazer'),
        executar: () => definirResolvido(user, false)
    });
};

// -------------------------------------------------------------- entrada de arquivos

/**
 * Entrada única: .zip do export, .json avulsos, ou os dois misturados.
 *
 * Antes havia dois campos rotulados e o usuário tinha de acertar qual arquivo ia
 * em qual — errar aí produzia uma análise invertida sem nenhum aviso. Agora o
 * roteamento é feito pelo conteúdo (ver ParserService.classificar), então soltar
 * tudo de uma vez, em qualquer ordem, dá no mesmo.
 */
const receberArquivos = async (fileList) => {
    const arquivos = Array.from(fileList ?? []);
    if (!arquivos.length) return;

    try {
        const lotes = { followers: [], following: [] };
        const mtime = ParserService.dataDeModificacao(arquivos);

        for (const file of arquivos) {
            const conteudos = ZipService.ehZip(file)
                ? await ZipService.extrairExportInstagram(file)
                : [{ nome: file.name, json: await ParserService.lerArquivoAsync(file) }];

            for (const { nome, json } of conteudos) {
                const tipo = ParserService.classificar(json, nome);
                if (tipo) lotes[tipo].push(json);
            }
        }

        if (!lotes.followers.length && !lotes.following.length) {
            throw new Error(t('app.naoReconheci'));
        }

        // Arquivo de verdade encerra a demonstração. Depois da validação acima,
        // porque um arquivo irreconhecível não deve derrubar o que está na tela.
        ModoExemplo.descartar();

        AppState.dataManual = null;
        AppState.origemChips = null;
        if (mtime) AppState.mtimeArquivos = Math.max(AppState.mtimeArquivos ?? 0, mtime);

        if (lotes.followers.length) {
            AppState.followers = ParserService.extrairSeguidores(...lotes.followers);
            AppState.origemListas.followers = 'arquivo';
            UIService.atualizarStatusUpload(
                dom.statusFollowers,
                t('chip.seguidores'),
                AppState.followers.size,
                lotes.followers.length > 1 ? t('chip.arquivos', { n: lotes.followers.length }) : null
            );
        }
        if (lotes.following.length) {
            AppState.following = ParserService.extrairSeguindo(...lotes.following);
            AppState.origemListas.following = 'arquivo';
            UIService.atualizarStatusUpload(dom.statusFollowing, t('chip.seguindo'), AppState.following.size);
        }

        atualizarCampoData();
        avaliarIntegridade();
        reanalisar();
        avisarSobreOQueFalta(lotes);
    } catch (erro) {
        UIService.toast(erro.message, 'erro');
    }
};

/**
 * Meia carga é pior que nenhuma: misturar seguidores novos com um "seguindo"
 * antigo produz uma análise plausível e errada. Vale um aviso explícito.
 */
const avisarSobreOQueFalta = (lotes) => {
    const faltando = !lotes.followers.length
        ? { arquivo: 'followers_1.json', rotulo: t('app.faltaSeguidores') }
        : !lotes.following.length
          ? { arquivo: 'following.json', rotulo: t('app.faltaSeguindo') }
          : null;

    if (!faltando) {
        UIService.toast(t('app.lidos'), 'ok');
        return;
    }

    const outraOrigem = !lotes.followers.length
        ? AppState.origemListas.followers
        : AppState.origemListas.following;

    UIService.toast(
        t(outraOrigem === 'snapshot' ? 'app.faltaMistura' : 'app.falta', faltando),
        'erro'
    );
};

/**
 * Export recortado por intervalo de datas é o erro mais caro que o usuário pode
 * cometer: o arquivo parece válido e transforma seguidores antigos ausentes em
 * falsos "deixou de te seguir". Avisamos assim que dá para perceber, e de novo na hora de
 * salvar — porque é o snapshot gravado que contamina a análise, não a leitura.
 */
const avaliarIntegridade = () => {
    AppState.exportParcial = null;
    if (!temDadosCarregados()) return;

    const r = detectarExportParcial(AppState.followers, AppState.following);
    if (!r.parcial) return;

    AppState.exportParcial = r;
    UIService.toast(
        t('app.recortado', {
            seguidores: formatarData(r.inicioFollowers),
            seguindo: formatarData(r.inicioFollowing)
        }),
        'erro'
    );
};

/**
 * Mostra a data que será gravada, para o usuário conferir e corrigir — e decide
 * se há o que salvar.
 *
 * Só dá para salvar o que acabou de vir de arquivo. Quando os dados na tela são
 * a reidratação do último snapshot, o botão ficava aceso oferecendo regravar o
 * que já está gravado, com uma data deduzida do conteúdo (mais antiga que a real,
 * porque o mtime do arquivo já se perdeu) — ou seja, sujando o histórico.
 */
const atualizarCampoData = () => {
    const podeSalvar = temDadosCarregados() && exportNovoNaTela();
    dom.dataSnapshot.disabled = !podeSalvar;
    dom.btnSalvarSnapshot.disabled = !podeSalvar;

    if (!podeSalvar) {
        const metadeVeioDeArquivo =
            AppState.origemListas.followers === 'arquivo' ||
            AppState.origemListas.following === 'arquivo';

        dom.dataSnapshot.value = '';
        dom.origemData.textContent = t(
            AppState.exemplo
                ? 'data.exemplo'
                : !temDadosCarregados()
                  ? 'data.faltaOutra'
                  : metadeVeioDeArquivo
                    ? 'data.faltaMetade'
                    : 'data.guardado'
        );
        dom.btnSalvarSnapshot.textContent = t('salvar.botao');
        return;
    }

    const { takenAt, origem } = dataDoExport();
    dom.dataSnapshot.value = paraInputDate(takenAt);
    dom.dataSnapshot.max = paraInputDate(Math.floor(Date.now() / 1000));
    dom.origemData.textContent = t(`origem.${origem}`);
    dom.btnSalvarSnapshot.textContent = t('salvar.botaoData', { data: formatarData(takenAt) });
};

const salvarSnapshot = async () => {
    if (!temDadosCarregados()) return;
    dom.btnSalvarSnapshot.disabled = true;
    try {
        const parcial = AppState.exportParcial;
        if (parcial) {
            const seguir = confirm(
                t('salvar.recortado', {
                    seguidores: formatarData(parcial.inicioFollowers),
                    seguindo: formatarData(parcial.inicioFollowing),
                    dias: parcial.defasagemDias
                })
            );
            if (!seguir) {
                UIService.toast(t('salvar.nadaSalvo'), 'info');
                return;
            }
        }

        const { takenAt } = dataDoExport();
        const snapshot = criarSnapshot(AppState.followers, AppState.following, takenAt);

        let r = await StorageService.salvarSnapshot(snapshot);

        // Já existe snapshot nesse dia. Substituir apaga o registro do
        // intervalo, então a decisão é do usuário, nunca automática.
        if (r.conflito) {
            const dia = formatarData(r.existente);
            const confirmado = confirm(t('salvar.substituir', { dia }));
            if (!confirmado) {
                UIService.toast(t('salvar.nadaAlterado'), 'info');
                return;
            }
            r = await StorageService.salvarSnapshot(snapshot, { substituir: true });
        }

        AppState.snapshots = await StorageService.carregarSnapshots();
        // Guardado: daqui em diante estes dados SÃO o snapshot, não um export solto.
        AppState.origemListas = { followers: 'snapshot', following: 'snapshot' };
        UIService.toast(
            t(r.substituido ? 'salvar.atualizado' : 'salvar.salvo', { data: formatarData(takenAt), total: r.total }),
            'ok'
        );
        reanalisar();
    } catch (erro) {
        UIService.toast(t('salvar.falhou', { erro: erro.message }), 'erro');
    } finally {
        atualizarCampoData();
    }
};

dom.dataSnapshot?.addEventListener('change', () => {
    const valor = dom.dataSnapshot.value;
    AppState.dataManual = valor ? deInputDate(valor) : null;
    atualizarCampoData();
});

// -------------------------------------------------------------- modo exemplo

/**
 * Põe os dois chips de acordo com o que está em memória. Serve às trocas de
 * estado em que as listas mudam sem passar por upload.
 */
const refletirListasNosChips = (origem = AppState.origemChips) => {
    AppState.origemChips = origem;
    const linhas = [
        [dom.statusFollowers, t('chip.seguidores'), AppState.followers],
        [dom.statusFollowing, t('chip.seguindo'), AppState.following]
    ];
    for (const [elemento, rotulo, mapa] of linhas) {
        if (mapa.size) UIService.atualizarStatusUpload(elemento, rotulo, mapa.size, origem && t(`chip.${origem}`));
        else UIService.limparStatusUpload(elemento, rotulo);
    }
};

/**
 * Demonstração com dados sintéticos, para quem abre o app antes de ter o export
 * em mãos — que é todo mundo na primeira visita, já que a Meta leva horas para
 * entregar o arquivo.
 *
 * Nada daqui chega ao armazenamento: o histórico da demonstração é um Set à
 * parte, salvar snapshot continua desligado (a origem das listas não é
 * 'arquivo') e backup fica bloqueado enquanto a faixa está na tela. O estado
 * real é guardado inteiro e devolvido na saída.
 */
const ModoExemplo = {
    real: null,

    entrar() {
        if (AppState.exemplo) return;
        const { followers, following, snapshots, historico, origemListas, mtimeArquivos, dataManual } = AppState;
        this.real = { followers, following, snapshots, historico, origemListas, mtimeArquivos, dataManual };

        const sinteticos = gerarSnapshotsDeExemplo();
        const ultimo = sinteticos.at(-1);

        Object.assign(AppState, {
            exemplo: true,
            snapshots: sinteticos,
            followers: new Map(Object.entries(ultimo.followers)),
            following: new Map(Object.entries(ultimo.following)),
            origemListas: { followers: 'exemplo', following: 'exemplo' },
            historico: new Set(),
            mtimeArquivos: null,
            dataManual: null,
            aba: ABA_PADRAO,
            pagina: 1
        });

        refletirListasNosChips('exemplo');
        UIService.atualizarBotaoReset(0);
        atualizarCampoData();
        reanalisar();
        UIService.toast(t('exemplo.toast'), 'info');
    },

    /** Devolve o estado real sem desenhar nada: quem chama cuida da tela. */
    descartar() {
        if (!AppState.exemplo) return false;
        Object.assign(AppState, this.real, { exemplo: false, aba: ABA_PADRAO, pagina: 1 });
        this.real = null;
        return true;
    },

    sair() {
        if (!this.descartar()) return;
        // Um "Desfazer" da demonstração não pode sobrar sobre os dados reais.
        UIService.fecharToast();
        refletirListasNosChips(AppState.origemListas.followers === 'snapshot' ? 'snapshot' : null);
        UIService.atualizarBotaoReset(AppState.historico.size);
        atualizarCampoData();
        reanalisar();
    }
};

/**
 * Backup mexe no armazenamento real, e durante a demonstração a tela mostra
 * dados sintéticos: deixar passar faria o usuário exportar ou sobrescrever
 * exatamente o que não está vendo.
 */
const bloqueadoNoExemplo = () => {
    if (!AppState.exemplo) return false;
    UIService.toast(t('exemplo.bloqueado'), 'info');
    return true;
};

// -------------------------------------------------------------- listeners

dom.btnExemplo?.addEventListener('click', () => ModoExemplo.entrar());
dom.btnNovoExport?.addEventListener('click', () => dom.arquivosInput.click());

// O guia nasce fechado; aqui é a pessoa que pede para ver. Delegado porque o
// link mora num texto que a troca de idioma reescreve.
document.addEventListener('click', (e) => {
    if (!e.target.closest?.('#btnAbrirGuia')) return;
    dom.guia.open = true;
    dom.guia.querySelector('summary').focus({ preventScroll: true });
    dom.guia.scrollIntoView({ block: 'start' });
});

// <details> não fecha sozinho: fora dele, com Esc ou depois de escolher um item.
const fecharMenuDados = () => dom.menuDados?.removeAttribute('open');
document.addEventListener('click', (e) => {
    if (!dom.menuDados?.open) return;
    const item = e.target.closest?.('.menu-item');
    if (item || !dom.menuDados.contains(e.target)) fecharMenuDados();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dom.menuDados?.open) {
        fecharMenuDados();
        dom.menuDados.querySelector('summary').focus();
        return;
    }
    const digitando = e.target.closest?.('input, select, textarea');
    if (e.key === '/' && !digitando && !TriagemService.ativa && !dom.searchInput.disabled) {
        e.preventDefault();
        dom.searchInput.focus();
        dom.searchInput.select();
    }
});

dom.arquivosInput?.addEventListener('change', (e) => {
    receberArquivos(e.target.files);
    // Zerar permite recarregar o MESMO arquivo depois de refazer o export.
    e.target.value = '';
});

/**
 * Soltar em qualquer lugar da página vale, não só dentro do retângulo tracejado:
 * mirar a caixa certa é justamente o tipo de precisão que faz alguém desistir.
 * O contador existe porque `dragleave` dispara ao cruzar cada elemento filho.
 */
let profundidadeArrasto = 0;
const marcarArrasto = (ativo) => {
    dom.dropzone?.classList.toggle('arrastando', ativo);
    // Com dados na tela a zona de upload não existe: o aviso cobre a página.
    document.body.classList.toggle('arrastando', ativo);
};

document.addEventListener('dragenter', (e) => {
    if (!e.dataTransfer?.types?.includes('Files')) return;
    e.preventDefault();
    profundidadeArrasto += 1;
    marcarArrasto(true);
});
document.addEventListener('dragover', (e) => {
    if (!e.dataTransfer?.types?.includes('Files')) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
});
document.addEventListener('dragleave', () => {
    profundidadeArrasto = Math.max(0, profundidadeArrasto - 1);
    if (!profundidadeArrasto) marcarArrasto(false);
});
document.addEventListener('drop', (e) => {
    if (!e.dataTransfer?.files?.length) return;
    e.preventDefault();
    profundidadeArrasto = 0;
    marcarArrasto(false);
    receberArquivos(e.dataTransfer.files);
});

dom.btnSalvarSnapshot.addEventListener('click', salvarSnapshot);
dom.ordenacao.addEventListener('change', () => {
    AppState.pagina = 1;
    renderizarLista();
});

let debounce;
dom.searchInput.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
        AppState.pagina = 1;
        renderizarLista();
    }, 150);
});

dom.btnTriagem?.addEventListener('click', () => {
    const lista = listaVisivel();
    if (!lista.length) {
        UIService.toast(t('triagem.nada'), 'info');
        return;
    }
    TriagemService.abrir(lista, {
        perfilClicavel: !AppState.exemplo,
        onResolver: (user) => definirResolvido(user, true),
        onDesfazer: (user) => definirResolvido(user, false),
        onFechar: (marcados) => {
            redesenharListas();
            if (marcados) UIService.toast(t('triagem.marcados', { n: marcados }), 'ok');
        }
    });
});

dom.btnExportarBackup?.addEventListener('click', async () => {
    if (bloqueadoNoExemplo()) return;
    try {
        const total = await StorageService.exportarBackup();
        UIService.toast(t('backup.gerado', { n: total }), 'ok');
    } catch (erro) {
        UIService.toast(erro.message, 'erro');
    }
});

dom.inputImportarBackup?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (bloqueadoNoExemplo()) {
        e.target.value = '';
        return;
    }
    try {
        const total = await StorageService.importarBackup(file);
        AppState.snapshots = await StorageService.carregarSnapshots();
        AppState.historico = await StorageService.carregarHistorico();
        UIService.atualizarBotaoReset(AppState.historico.size);
        reidratarUltimoSnapshot('backup');
        UIService.toast(t('backup.restaurado', { n: total }), 'ok');
        reanalisar();
    } catch (erro) {
        UIService.toast(erro.message, 'erro');
    } finally {
        e.target.value = '';
    }
});

dom.btnResetHistory.addEventListener('click', async () => {
    if (!confirm(t('historico.limpar'))) return;
    try {
        await StorageService.limparHistorico();
        AppState.historico.clear();
        AppState.perfis.forEach((p) => (p.resolvido = false));
        UIService.atualizarBotaoReset(0);
        reanalisar();
    } catch (erro) {
        UIService.toast(erro.message, 'erro');
    }
});

// -------------------------------------------------------------- inicialização

/** Abre a tela já com dados: o último export guardado vale mais que uma tela vazia. */
const reidratarUltimoSnapshot = (origem) => {
    const ultimo = AppState.snapshots.at(-1);
    if (!ultimo) return false;

    AppState.followers = new Map(Object.entries(ultimo.followers ?? {}));
    AppState.following = new Map(Object.entries(ultimo.following ?? {}));
    AppState.origemListas = { followers: 'snapshot', following: 'snapshot' };
    refletirListasNosChips(origem);
    atualizarCampoData();
    return true;
};

/**
 * Troca de idioma: o HTML fixo é trocado pelo I18n, e aqui se redesenha o que
 * o código escreve. Os dados não mudam, só as palavras.
 */
const redesenharTextos = () => {
    TemaService.sincronizarBotao();
    refletirListasNosChips();
    UIService.atualizarBotaoReset(AppState.historico.size);
    atualizarCampoData();
    reanalisar();
    if (TriagemService.ativa) TriagemService.render(TriagemService.finalizado);
};

const iniciarIdioma = () => {
    I18n.aplicarNoDocumento();
    I18n.aoTrocar(redesenharTextos);
    for (const botao of document.querySelectorAll('[data-idioma]')) {
        botao.addEventListener('click', () => I18n.definir(botao.dataset.idioma));
    }
};

/**
 * Voltar ao topo aparece depois que o topo sai da tela. Observar um marcador
 * no início da página evita ouvir cada evento de rolagem.
 */
const iniciarVoltarAoTopo = () => {
    const botao = dom.btnTopo;
    const marcador = document.getElementById('topo');
    if (!botao || !marcador) return;
    new IntersectionObserver(([entrada]) => {
        botao.classList.toggle('visivel', !entrada.isIntersecting);
    }, { rootMargin: '480px 0px 0px 0px' }).observe(marcador);
    botao.addEventListener('click', () => {
        const suave = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: suave ? 'smooth' : 'auto' });
        // O foco volta para o começo, senão o próximo Tab continua lá embaixo.
        document.querySelector('.marca')?.focus({ preventScroll: true });
    });
};

/**
 * `#exemplo` no endereço abre direto a demonstração: serve para mandar o app a
 * alguém que ainda não tem o export, e para gerar os prints da documentação.
 */
const abrirPeloEndereco = () => {
    const params = new URLSearchParams(location.hash.slice(1));
    if (params.has('lang')) I18n.definir(params.get('lang'), { salvar: false });
    if (params.has('tema')) TemaService.aplicar(params.get('tema') === 'escuro', { salvar: false });
    if (params.has('exemplo')) ModoExemplo.entrar();
    if (params.has('aba')) trocarAba(params.get('aba'));
    if (params.has('triagem')) dom.btnTriagem?.click();
};

const inicializar = async () => {
    UIService.montarIconesFixos();
    TemaService.iniciar(dom.btnTema);
    iniciarIdioma();
    iniciarVoltarAoTopo();

    const [historico, snapshots] = await Promise.all([
        StorageService.carregarHistorico(),
        StorageService.carregarSnapshots()
    ]);

    AppState.historico = historico;
    AppState.snapshots = snapshots;
    UIService.atualizarBotaoReset(historico.size);
    reidratarUltimoSnapshot('snapshot');
    // Chips e linha de salvar nascem em português no HTML; aqui entram no idioma certo.
    refletirListasNosChips();
    atualizarCampoData();

    // Navegador bloqueando o armazenamento local: o app funciona, mas esquece tudo ao fechar.
    if (StorageService.persistente === false) {
        UIService.toast(t('armazenamento.indisponivel'), 'erro');
    }

    reanalisar();
    abrirPeloEndereco();
};

document.addEventListener('DOMContentLoaded', inicializar);
