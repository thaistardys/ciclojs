const APP_STATE = {
    config: {
        historicoCiclos: [],
        duracaoMediaCiclo: 28,
        duracaoMediaFluxo: 5
    },
    diario: {},
    calendarioVisual: {
        anoAtual: new Date().getFullYear(),
        mesAtual: new Date().getMonth()
    }
};

const STORAGE_KEYS = {
    CONFIG: 'ciclo_js_config',
    DIARIO: 'ciclo_js_diario'
};

const btnNovoCiclo = document.getElementById('btn-novo-ciclo');
const btnEditarHistorico = document.getElementById('btn-editar-historico');
const btnResetApp = document.getElementById('btn-reset-app');
const txtPeriodoFertil = document.getElementById('txt-periodo-fertil');
const txtProximoCiclo = document.getElementById('txt-proximo-ciclo');
const btnPrevMes = document.getElementById('btn-prev-mes');
const btnNextMes = document.getElementById('btn-next-mes');
const calendarMonthYear = document.getElementById('calendar-month-year');
const calendarGrid = document.getElementById('calendar-grid');
const modalSetup = document.getElementById('modal-setup');
const btnCloseSetup = document.getElementById('btn-close-setup');
const formSetup = document.getElementById('form-setup');
const dateCiclo1 = document.getElementById('date-ciclo-1');
const dateCiclo2 = document.getElementById('date-ciclo-2');
const dateCiclo3 = document.getElementById('date-ciclo-3');
const modalSintomas = document.getElementById('modal-sintomas');
const btnCloseModal = document.getElementById('btn-close-modal');
const modalTitle = document.getElementById('modal-title');
const formSintomas = document.getElementById('form-sintomas');
const chkColica = document.getElementById('chk-colica');
const chkFluxo = document.getElementById('chk-fluxo');
const txtAnotacoes = document.getElementById('txt-anotacoes');
const areaFluxoCondicional = document.getElementById('area-fluxo-condicional');
const chkFimAntecipado = document.getElementById('chk-fim-antecipado');
const chkRetornoFluxo = document.getElementById('chk-retorno-fluxo');
const modalReset = document.getElementById('modal-reset');
const btnCancelarReset = document.getElementById('btn-cancelar-reset');
const btnConfirmarReset = document.getElementById('btn-confirmar-reset');
const tooltipGlobal = document.getElementById('tooltip-global');

function carregarDadosDoStorage() {
    try {
        const configSalva = localStorage.getItem(STORAGE_KEYS.CONFIG);
        const diarioSalvo = localStorage.getItem(STORAGE_KEYS.DIARIO);
        if (configSalva) APP_STATE.config = JSON.parse(configSalva);
        if (diarioSalvo) APP_STATE.diario = JSON.parse(diarioSalvo);
    } catch (e) {
        console.error(e);
    }
}

function salvarConfigNoStorage() {
    try {
        localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(APP_STATE.config));
    } catch (e) {
        console.error(e);
    }
}

function salvarDiarioNoStorage() {
    try {
        localStorage.setItem(STORAGE_KEYS.DIARIO, JSON.stringify(APP_STATE.diario));
    } catch (e) {
        console.error(e);
    }
}

function parseDataLocal(stringData) {
    const [ano, mes, dia] = stringData.split('-').map(Number);
    return new Date(ano, mes - 1, dia);
}

function formatarDiaMes(objetoDate) {
    const dia = String(objetoDate.getDate()).padStart(2, '0');
    const mes = String(objetoDate.getMonth() + 1).padStart(2, '0');
    return `${dia}/${mes}`;
}

function diferencaEmDias(dataFinal, dataInicial) {
    return Math.round((dataFinal - dataInicial) / (24 * 60 * 60 * 1000));
}

function calcularEProjetarCiclos() {
    const historico = APP_STATE.config.historicoCiclos;
    if (!historico || historico.length < 3) return;

    const datasOrdenadas = [...historico].sort().map(d => parseDataLocal(d));
    const int1 = diferencaEmDias(datasOrdenadas[1], datasOrdenadas[0]);
    const int2 = diferencaEmDias(datasOrdenadas[2], datasOrdenadas[1]);

    APP_STATE.config.duracaoMediaCiclo = Math.round((int1 + int2) / 2);
    salvarConfigNoStorage();

    const ultimaMenstruacao = datasOrdenadas[2];
    const proxMenstruacao = new Date(ultimaMenstruacao);
    proxMenstruacao.setDate(ultimaMenstruacao.getDate() + APP_STATE.config.duracaoMediaCiclo);

    const ovulacao = new Date(proxMenstruacao);
    ovulacao.setDate(proxMenstruacao.getDate() - 14);

    const inicioFertil = new Date(ovulacao);
    inicioFertil.setDate(ovulacao.getDate() - 3);

    const fimFertil = new Date(ovulacao);
    fimFertil.setDate(ovulacao.getDate() + 1);

    atualizarCardsResumo(proxMenstruacao, inicioFertil, fimFertil);
}

function atualizarCardsResumo(proxMenstruacao, inicioFertil, fimFertil) {
    txtPeriodoFertil.classList.remove('em-espera');
    txtProximoCiclo.classList.remove('em-espera');
    txtPeriodoFertil.textContent = `${formatarDiaMes(inicioFertil)} a ${formatarDiaMes(fimFertil)}`;

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const diasRestantes = diferencaEmDias(proxMenstruacao, hoje);

    if (diasRestantes > 0) {
        txtProximoCiclo.textContent = `Em ${diasRestantes} dias`;
    } else if (diasRestantes === 0) {
        txtProximoCiclo.textContent = "Previsto para hoje!";
    } else {
        txtProximoCiclo.textContent = `Atrasado há ${Math.abs(diasRestantes)} dias`;
    }
}

function identificarStatusDoDia(stringDataIso) {
    if (APP_STATE.diario[stringDataIso]) {
        const reg = APP_STATE.diario[stringDataIso];
        if (reg.fluxo) {
            return reg.tipoFluxo === 'esporadico' ? 'alerta-fluxo' : 'menstrual';
        }
    }

    const historico = APP_STATE.config.historicoCiclos;
    if (!historico || historico.length < 3) return 'normal';

    const datasOrdenadas = [...historico].sort().map(d => parseDataLocal(d));
    const ultimaMenstruacao = datasOrdenadas[2];
    const dataAlvo = parseDataLocal(stringDataIso);
    const diasDesdeUltimo = diferencaEmDias(dataAlvo, ultimaMenstruacao);

    if (diasDesdeUltimo >= 0) {
        const posicaoNoCiclo = diasDesdeUltimo % APP_STATE.config.duracaoMediaCiclo;
        if (posicaoNoCiclo >= 0 && posicaoNoCiclo < APP_STATE.config.duracaoMediaFluxo) {
            return 'menstrual';
        }
        const incFertil = APP_STATE.config.duracaoMediaCiclo - 17;
        const fFertil = APP_STATE.config.duracaoMediaCiclo - 13;
        if (posicaoNoCiclo >= incFertil && posicaoNoCiclo <= fFertil) {
            return 'fertil';
        }
    }
    return 'normal';
}

function renderizarCalendario() {
    const ano = APP_STATE.calendarioVisual.anoAtual;
    const mes = APP_STATE.calendarioVisual.mesAtual;
    const nomesMeses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    
    calendarMonthYear.textContent = `${nomesMeses[mes]} ${ano}`;
    calendarGrid.innerHTML = '';

    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    const totalDiasNoMes = new Date(ano, mes + 1, 0).getDate();

    for (let i = 0; i < primeiroDiaSemana; i++) {
        const divVazia = document.createElement('div');
        divVazia.classList.add('calendar-day', 'empty');
        calendarGrid.appendChild(divVazia);
    }

    for (let dia = 1; dia <= totalDiasNoMes; dia++) {
        const divDia = document.createElement('div');
        divDia.classList.add('calendar-day');
        divDia.textContent = dia;

        const strMes = String(mes + 1).padStart(2, '0');
        const strDia = String(dia).padStart(2, '0');
        const dataIsoChave = `${ano}-${strMes}-${strDia}`;
        
        divDia.dataset.date = dataIsoChave;

        const status = identificarStatusDoDia(dataIsoChave);
        if (status !== 'normal') divDia.classList.add(status);
        if (APP_STATE.diario[dataIsoChave]) divDia.classList.add('tem-registro');

        calendarGrid.appendChild(divDia);
    }
}

function abrirModalSintomas(stringDataIso) {
    modalSintomas.dataset.dataAlvo = stringDataIso;
    const [ano, mes, dia] = stringDataIso.split('-');
    modalTitle.textContent = `Registrar Dia ${dia}/${mes}/${ano}`;

    const regExistente = APP_STATE.diario[stringDataIso] || {};

    formSintomas.querySelectorAll('input[name="humor"]').forEach(radio => {
        radio.checked = (radio.value === regExistente.humor);
    });

    chkColica.checked = !!regExistente.colica;
    chkFluxo.checked = !!regExistente.fluxo;

    if (chkFluxo.checked) {
        areaFluxoCondicional.classList.remove('hidden');
        formSintomas.querySelectorAll('input[name="tipo-fluxo"]').forEach(radio => {
            radio.checked = (radio.value === (regExistente.tipoFluxo || 'normal'));
        });
        chkFimAntecipado.checked = !!regExistente.fimAntecipado;
        chkRetornoFluxo.checked = !!regExistente.retornoFluxo;
    } else {
        areaFluxoCondicional.classList.add('hidden');
        resetarCamposCondicionaisFluxo();
    }

    txtAnotacoes.value = regExistente.anotacoes || '';
    modalSintomas.classList.remove('hidden');
}

function fecharModalSintomas() {
    modalSintomas.classList.add('hidden');
    delete modalSintomas.dataset.dataAlvo;
}

function resetarCamposCondicionaisFluxo() {
    const radioNormal = formSintomas.querySelector('input[name="tipo-fluxo"][value="normal"]');
    if (radioNormal) radioNormal.checked = true;
    chkFimAntecipado.checked = false;
    chkRetornoFluxo.checked = false;
}

function alternarExibicaoAreaFluxo() {
    if (chkFluxo.checked) {
        areaFluxoCondicional.classList.remove('hidden');
    } else {
        areaFluxoCondicional.classList.add('hidden');
        resetarCamposCondicionaisFluxo();
    }
}

function mostrarTooltip(eventoMouse, stringDataIso) {
    if (window.innerWidth < 768) return; 

    const reg = APP_STATE.diario[stringDataIso];
    let textosResumo = [];

    if (reg) {
        if (reg.humor) {
            const emojis = { raiva: '😡 Raiva', triste: '😢 Triste', feliz: '😊 Feliz' };
            textosResumo.push(`<strong>Humor:</strong> ${emojis[reg.humor] || reg.humor}`);
        }
        if (reg.colica) {
            textosResumo.push("<strong>Cólica:</strong> Sim ⚡");
        } else if (reg.colica === false || (reg.hasOwnProperty('colica') && !reg.colica)) {
            textosResumo.push("<strong>Cólica:</strong> Não");
        }
        if (reg.anotacoes && reg.anotacoes.trim() !== '') {
            const textoCortado = reg.anotacoes.length > 30 ? reg.anotacoes.substring(0, 30) + '...' : reg.anotacoes;
            textosResumo.push(`<strong>Obs:</strong> "${textoCortado}"`);
        }
    }

    if (textosResumo.length === 0) {
        tooltipGlobal.classList.add('hidden');
        return;
    }

    tooltipGlobal.innerHTML = textosResumo.join('<br>');
    tooltipGlobal.classList.remove('hidden');
    tooltipGlobal.style.left = `${eventoMouse.pageX + 12}px`;
    tooltipGlobal.style.top = `${eventoMouse.pageY + 12}px`;
}

function ocultarTooltip() {
    tooltipGlobal.classList.add('hidden');
}
formSetup.addEventListener('submit', function(evento) {
    evento.preventDefault();

    const d1 = parseDataLocal(dateCiclo1.value);
    const d2 = parseDataLocal(dateCiclo2.value);
    const d3 = parseDataLocal(dateCiclo3.value);
    const hoje = new Date();
    hoje.setHours(0,0,0,0);

    if (d1 > hoje || d2 > hoje || d3 > hoje) {
        alert("Erro: Nenhuma data pode ser futura.");
        return;
    }

    const datasOrdenadas = [d1, d2, d3].sort((a, b) => a - b);
    const int1 = diferencaEmDias(datasOrdenadas[1], datasOrdenadas[0]);
    const int2 = diferencaEmDias(datasOrdenadas[2], datasOrdenadas[1]);

    if (int1 < 15 || int2 < 15 || int1 > 45 || int2 > 45) {
        alert("Erro: Os intervalos devem ser entre 15 e 45 dias.");
        return;
    }

    APP_STATE.config.historicoCiclos = [dateCiclo1.value, dateCiclo2.value, dateCiclo3.value];
    calcularEProjetarCiclos();
    modalSetup.classList.add('hidden');
    renderizarCalendario();
});

formSintomas.addEventListener('submit', function(evento) {
    evento.preventDefault();
    const dataAlvoIso = modalSintomas.dataset.dataAlvo;
    if (!dataAlvoIso) return;

    const humorSelecionado = formSintomas.querySelector('input[name="humor"]:checked');

    APP_STATE.diario[dataAlvoIso] = {
        humor: humorSelecionado ? humorSelecionado.value : null,
        colica: chkColica.checked,
        fluxo: chkFluxo.checked,
        anotacoes: txtAnotacoes.value,
        tipoFluxo: chkFluxo.checked ? formSintomas.querySelector('input[name="tipo-fluxo"]:checked').value : null,
        fimAntecipado: chkFluxo.checked ? chkFimAntecipado.checked : false,
        retornoFluxo: chkFluxo.checked ? chkRetornoFluxo.checked : false
    };

    salvarDiarioNoStorage();
    fecharModalSintomas();
    ocultarTooltip();
    renderizarCalendario();
});

function travarDatasMaximasSetup() {
    const hojeIso = new Date().toISOString().split('T')[0];
    dateCiclo1.max = hojeIso;
    dateCiclo2.max = hojeIso;
    dateCiclo3.max = hojeIso;
}

chkFluxo.addEventListener('change', alternarExibicaoAreaFluxo);
btnCloseModal.addEventListener('click', fecharModalSintomas);
btnCloseSetup.addEventListener('click', function() { modalSetup.classList.add('hidden'); });
btnResetApp.addEventListener('click', function() { modalReset.classList.remove('hidden'); });
btnCancelarReset.addEventListener('click', function() { modalReset.classList.add('hidden'); });

btnConfirmarReset.addEventListener('click', function() {
    localStorage.clear();
    location.reload();
});

window.addEventListener('click', function(evento) {
    if (evento.target === modalSintomas) fecharModalSintomas();
    if (evento.target === modalSetup) modalSetup.classList.add('hidden');
    if (evento.target === modalReset) modalReset.classList.add('hidden');
});

btnNovoCiclo.addEventListener('click', function() {
    formSetup.reset();
    travarDatasMaximasSetup();
    modalSetup.classList.remove('hidden');
});

btnEditarHistorico.addEventListener('click', function() {
    const historico = APP_STATE.config.historicoCiclos;
    if (historico && historico.length >= 3) {
        dateCiclo1.value = historico[0];
        dateCiclo2.value = historico[1];
        dateCiclo3.value = historico[2];
    }
    travarDatasMaximasSetup();
    modalSetup.classList.remove('hidden');
});

btnPrevMes.addEventListener('click', function() {
    APP_STATE.calendarioVisual.mesAtual--;
    if (APP_STATE.calendarioVisual.mesAtual < 0) {
        APP_STATE.calendarioVisual.mesAtual = 11;
        APP_STATE.calendarioVisual.anoAtual--;
    }
    renderizarCalendario();
});

btnNextMes.addEventListener('click', function() {
    APP_STATE.calendarioVisual.mesAtual++;
    if (APP_STATE.calendarioVisual.mesAtual > 11) {
        APP_STATE.calendarioVisual.mesAtual = 0;
        APP_STATE.calendarioVisual.anoAtual++;
    }
    renderizarCalendario();
});

calendarGrid.addEventListener('click', function(evento) {
    const elementoDia = evento.target.closest('.calendar-day');
    if (elementoDia && !elementoDia.classList.contains('empty')) {
        abrirModalSintomas(elementoDia.dataset.date);
    }
});

calendarGrid.addEventListener('mouseover', function(evento) {
    const elementoDia = evento.target.closest('.calendar-day');
    if (elementoDia && !elementoDia.classList.contains('empty')) {
        mostrarTooltip(evento, elementoDia.dataset.date);
    }
});

calendarGrid.addEventListener('mousemove', function(evento) {
    const elementoDia = evento.target.closest('.calendar-day');
    if (elementoDia && !elementoDia.classList.contains('empty') && !tooltipGlobal.classList.contains('hidden')) {
        tooltipGlobal.style.left = `${evento.pageX + 12}px`;
        tooltipGlobal.style.top = `${evento.pageY + 12}px`;
    }
});

calendarGrid.addEventListener('mouseout', function(evento) {
    if (evento.target.closest('.calendar-day')) {
        ocultarTooltip();
    }
});

document.addEventListener('DOMContentLoaded', function() {
    carregarDadosDoStorage();
    if (APP_STATE.config.historicoCiclos && APP_STATE.config.historicoCiclos.length >= 3) {
        calcularEProjetarCiclos();
    }
    renderizarCalendario();
});
