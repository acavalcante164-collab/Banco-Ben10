/*
 * Camada de dados: fala com a API Java ou, se ela estiver offline,
 * usa o JSON estático + localStorage.
 */
(function () {
    'use strict';

    var cfg = window.BEN10_CONFIG || { API_BASE: '', TEMPO_LIMITE_MS: 2500 };
    var CHAVE_LOCAL = 'ben10-alteracoes-locais';
    var modo = null;          // 'api' | 'local'
    var baseEstatica = null;  // cache do data/herois.json

    function fetchComTempo(url, opcoes, ms) {
        var ctrl = new AbortController();
        var t = setTimeout(function () { ctrl.abort(); }, ms);
        return fetch(url, Object.assign({}, opcoes, { signal: ctrl.signal }))
            .finally(function () { clearTimeout(t); });
    }

    async function detectarModo() {
        if (modo) return modo;
        try {
            var r = await fetchComTempo(cfg.API_BASE + '/api/herois/status', {}, cfg.TEMPO_LIMITE_MS);
            modo = r.ok ? 'api' : 'local';
        } catch (e) {
            modo = 'local';
        }
        return modo;
    }

    async function requisicao(caminho, opcoes) {
        var r = await fetch(cfg.API_BASE + caminho, Object.assign({
            headers: { 'Content-Type': 'application/json' }
        }, opcoes));
        if (r.status === 204) return null;
        var corpo = await r.json().catch(function () { return {}; });
        if (!r.ok) {
            var msg = corpo.mensagem || 'Erro ' + r.status;
            if (corpo.campos) msg += ': ' + Object.values(corpo.campos).join('; ');
            var erro = new Error(msg);
            erro.campos = corpo.campos;
            throw erro;
        }
        return corpo;
    }

    // ---------- modo local ----------
    function lerAlteracoes() {
        try {
            return JSON.parse(localStorage.getItem(CHAVE_LOCAL)) || { criados: [], editados: {}, removidos: [] };
        } catch (e) {
            return { criados: [], editados: {}, removidos: [] };
        }
    }
    function salvarAlteracoes(a) {
        try {
            localStorage.setItem(CHAVE_LOCAL, JSON.stringify(a));
        } catch (e) {
            throw new Error('Sem espaço no navegador. Use uma imagem menor ou um link para a imagem.');
        }
    }
    async function carregarBase() {
        if (!baseEstatica) {
            var r = await fetch('data/herois.json');
            baseEstatica = await r.json();
        }
        return baseEstatica;
    }
    async function listaLocal() {
        var base = await carregarBase();
        var a = lerAlteracoes();
        return base
            .filter(function (h) { return a.removidos.indexOf(String(h.id)) === -1; })
            .map(function (h) { return a.editados[h.id] || h; })
            .concat(a.criados);
    }
    function validarLocal(h, lista) {
        if (!h.nome || !h.nome.trim()) throw new Error('O nome do herói é obrigatório');
        var repetido = lista.some(function (x) {
            return String(x.id) !== String(h.id) && x.serie === h.serie &&
                x.nome.trim().toLowerCase() === h.nome.trim().toLowerCase();
        });
        if (repetido) throw new Error("Já existe um herói chamado '" + h.nome + "' nesta série");
    }

    function ordenar(lista) {
        return lista.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
    }

    window.Ben10Api = {
        detectarModo: detectarModo,
        get modo() { return modo; },

        async listar(serie) {
            await detectarModo();
            if (modo === 'api') {
                return requisicao('/api/herois' + (serie ? '?serie=' + serie : ''));
            }
            var lista = await listaLocal();
            return ordenar(serie ? lista.filter(function (h) { return h.serie === serie; }) : lista);
        },

        async buscar(id) {
            await detectarModo();
            if (modo === 'api') return requisicao('/api/herois/' + id);
            var lista = await listaLocal();
            var h = lista.find(function (x) { return String(x.id) === String(id); });
            if (!h) throw new Error('Herói não encontrado');
            return h;
        },

        async salvar(heroi) {
            await detectarModo();
            if (modo === 'api') {
                return heroi.id
                    ? requisicao('/api/herois/' + heroi.id, { method: 'PUT', body: JSON.stringify(heroi) })
                    : requisicao('/api/herois', { method: 'POST', body: JSON.stringify(heroi) });
            }
            var lista = await listaLocal();
            validarLocal(heroi, lista);
            var a = lerAlteracoes();
            if (!heroi.id) {
                heroi.id = 'local-' + Date.now();
                a.criados.push(heroi);
            } else {
                var i = a.criados.findIndex(function (x) { return String(x.id) === String(heroi.id); });
                if (i >= 0) a.criados[i] = heroi; else a.editados[heroi.id] = heroi;
            }
            salvarAlteracoes(a);
            return heroi;
        },

        async remover(id) {
            await detectarModo();
            if (modo === 'api') return requisicao('/api/herois/' + id, { method: 'DELETE' });
            var a = lerAlteracoes();
            var antes = a.criados.length;
            a.criados = a.criados.filter(function (x) { return String(x.id) !== String(id); });
            if (a.criados.length === antes) {
                a.removidos.push(String(id));
                delete a.editados[id];
            }
            salvarAlteracoes(a);
            return null;
        }
    };
})();
