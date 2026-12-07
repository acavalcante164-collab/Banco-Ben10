/* Lógica da página: rotas, tema, lista, detalhes e formulário. */
(function () {
    'use strict';

    var api = window.Ben10Api;
    var $ = function (s, ctx) { return (ctx || document).querySelector(s); };

    var SERIES = {
        classico: { enum: 'CLASSICO', titulo: 'Ben 10 Clássico', desc: 'Alienígenas do Omnitrix original, usados pelo Ben aos 10 anos.' },
        ultimate: { enum: 'ULTIMATE', titulo: 'Ben 10: Ultimate Alien', desc: 'Formas Supremas evoluídas pelo Ultimatrix.' }
    };
    var ATRIBUTOS = [
        ['forca', 'Força'], ['velocidade', 'Velocidade'], ['resistencia', 'Resistência'],
        ['inteligencia', 'Inteligência'], ['agilidade', 'Agilidade'], ['energia', 'Energia']
    ];
    var IMG_PADRAO = 'img/herois/padrao.svg';
    var MAX_IMAGEM_BYTES = 2 * 1024 * 1024;

    var estado = { serie: null, herois: [], filtro: '' };

    // ---------------- utilidades ----------------
    function esc(t) {
        return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function imgSegura(src) {
        if (!src) return IMG_PADRAO;
        src = String(src).trim();
        if (/^(https?:)?\/\//i.test(src) || /^data:image\//i.test(src) || /^[\w\-./]+$/.test(src)) return src;
        return IMG_PADRAO;
    }
    function corSegura(c) { return /^#[0-9a-f]{6}$/i.test(c || '') ? c : ''; }
    function poder(h) {
        var a = h.atributos || {};
        return ATRIBUTOS.reduce(function (s, x) { return s + (Number(a[x[0]]) || 0); }, 0);
    }
    function normalizar(t) {
        return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }
    var toastTimer;
    function toast(msg) {
        var t = $('#toast');
        t.textContent = msg;
        t.classList.add('visivel');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { t.classList.remove('visivel'); }, 3000);
    }

    // ---------------- tema ----------------
    function iniciarTema() {
        $('#btn-tema').addEventListener('click', function () {
            var novo = document.documentElement.dataset.tema === 'escuro' ? 'claro' : 'escuro';
            document.documentElement.dataset.tema = novo;
            localStorage.setItem('ben10-tema', novo);
            document.querySelector('meta[name="theme-color"]').content = novo === 'escuro' ? '#0c1410' : '#f2f7f3';
            toast(novo === 'escuro' ? '🌙 Tema escuro ativado' : '☀️ Tema claro ativado');
        });
    }

    // ---------------- rotas ----------------
    // #/                -> início
    // #/classico        -> lista
    // #/classico/12     -> lista + detalhes do herói 12
    async function rotear() {
        var partes = location.hash.replace(/^#\/?/, '').split('/');
        var chave = partes[0];
        var cfg = SERIES[chave];

        document.querySelectorAll('[data-nav]').forEach(function (a) {
            a.classList.toggle('ativo', a.dataset.nav === chave);
        });

        if (!cfg) {
            estado.serie = null;
            document.body.dataset.serie = '';
            $('#tela-lista').hidden = true;
            $('#tela-inicio').hidden = false;
            document.title = 'Banco Ben 10 · Omnitrix Database';
            fecharModal($('#modal-detalhe'));
            atualizarContagens();
            return;
        }

        $('#tela-inicio').hidden = true;
        $('#tela-lista').hidden = false;
        document.body.dataset.serie = chave;

        if (estado.serie !== chave) {
            estado.serie = chave;
            estado.filtro = '';
            $('#busca').value = '';
            $('#titulo-lista').textContent = cfg.titulo;
            $('#lista-descricao').textContent = cfg.desc;
            document.title = cfg.titulo + ' · Banco Ben 10';
            await carregarLista();
        }

        if (partes[1]) abrirDetalhe(partes[1]);
        else fecharModal($('#modal-detalhe'));
    }

    async function atualizarContagens() {
        try {
            var todos = await api.listar();
            document.querySelectorAll('[data-contagem]').forEach(function (el) {
                var n = todos.filter(function (h) { return h.serie === el.dataset.contagem; }).length;
                el.textContent = n + (n === 1 ? ' herói' : ' heróis');
            });
        } catch (e) { /* contagem é opcional */ }
    }

    // ---------------- lista ----------------
    async function carregarLista() {
        var grade = $('#grade');
        grade.innerHTML = '<li class="vazio">Carregando heróis...</li>';
        try {
            estado.herois = await api.listar(SERIES[estado.serie].enum);
        } catch (e) {
            estado.herois = [];
            toast('Não foi possível carregar: ' + e.message);
        }
        var aviso = $('#aviso-modo');
        aviso.hidden = api.modo !== 'local';
        aviso.textContent = '⚠️ Modo estático: o servidor Java não respondeu. Os heróis que você adicionar ficam salvos só neste navegador.';
        renderizarLista();
    }

    function renderizarLista() {
        var termo = normalizar(estado.filtro);
        var lista = estado.herois.filter(function (h) {
            if (!termo) return true;
            var texto = [h.nome, h.especie, h.planeta].concat((h.habilidades || []).map(function (x) { return x.nome; })).join(' ');
            return normalizar(texto).indexOf(termo) !== -1;
        });

        $('#vazio').hidden = lista.length > 0;
        $('#grade').innerHTML = lista.map(function (h, i) {
            var cor = corSegura(h.cor);
            var nivel = Math.round(poder(h) / 60); // 0..10
            var barras = '';
            for (var b = 0; b < 10; b++) barras += '<span class="' + (b < nivel ? 'on' : '') + '"></span>';
            return '<li><button class="cartao" type="button" data-id="' + esc(h.id) + '"' +
                ' style="animation-delay:' + Math.min(i * 50, 500) + 'ms;' + (cor ? '--cor:' + cor : '') + '"' +
                ' aria-label="Ver atributos de ' + esc(h.nome) + '">' +
                '<div class="cartao-img"><img src="' + esc(imgSegura(h.imagem)) + '" alt="" loading="lazy" onerror="this.src=\'' + IMG_PADRAO + '\'"></div>' +
                '<div class="cartao-corpo"><span class="cartao-nome">' + esc(h.nome) + '</span>' +
                '<span class="cartao-especie">' + esc(h.especie || 'Espécie desconhecida') + '</span>' +
                '<div class="cartao-barra" title="Poder total ' + poder(h) + '/600" aria-hidden="true">' + barras + '</div></div>' +
                '</button></li>';
        }).join('');
    }

    // ---------------- detalhes ----------------
    async function abrirDetalhe(id) {
        var h;
        try {
            h = estado.herois.find(function (x) { return String(x.id) === String(id); }) || await api.buscar(id);
        } catch (e) {
            toast(e.message);
            location.hash = '#/' + estado.serie;
            return;
        }
        var a = h.atributos || {};
        var cor = corSegura(h.cor);
        var det = $('#detalhe');
        det.style.cssText = cor ? '--cor:' + cor : '';

        var meta = [['Espécie', h.especie], ['Planeta', h.planeta], ['1ª aparição', h.primeiraAparicao]]
            .filter(function (m) { return m[1]; })
            .map(function (m) { return '<li><b>' + m[0] + ':</b> ' + esc(m[1]) + '</li>'; }).join('');

        var habilidades = (h.habilidades || []).map(function (x, i) {
            return '<li><span class="hab-ico" aria-hidden="true">' + (i + 1) + '</span><strong>' + esc(x.nome) + '</strong>' +
                '<span>' + esc(x.descricao || '') + '</span></li>';
        }).join('') || '<li><span class="hab-ico">?</span><strong>Sem habilidades cadastradas</strong></li>';

        var fraquezas = (h.fraquezas || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') ||
            '<li>Nenhuma fraqueza conhecida</li>';

        var barras = ATRIBUTOS.map(function (x) {
            var v = Number(a[x[0]]) || 0;
            return '<li><span>' + x[1] + '</span><span>' + v + '</span><div class="trilho"><span data-largura="' + v + '"></span></div></li>';
        }).join('');

        det.innerHTML =
            '<div class="det-img"><span class="det-serie">' + (h.serie === 'ULTIMATE' ? 'Ultimate Alien' : 'Clássico') + '</span>' +
            '<img src="' + esc(imgSegura(h.imagem)) + '" alt="' + esc(h.nome) + '" onerror="this.src=\'' + IMG_PADRAO + '\'"></div>' +
            '<div class="det-info"><h2 id="det-nome">' + esc(h.nome) + '</h2><ul class="det-meta">' + meta + '</ul>' +
            '<p class="det-desc">' + esc(h.descricao || 'Sem descrição.') + '</p>' +
            '<p class="det-poder">PODER TOTAL <strong>' + poder(h) + '</strong>/600</p></div>' +
            '<div class="det-radar"><div class="radar-slot"></div><ul class="barras">' + barras + '</ul></div>' +
            '<div class="det-hab"><div><h3>Habilidades</h3><ul class="habilidades">' + habilidades + '</ul></div>' +
            '<div><h3>Fraquezas</h3><ul class="fraquezas">' + fraquezas + '</ul></div></div>' +
            '<div class="det-acoes"><button class="btn btn-perigo" type="button" data-acao="remover">Excluir</button>' +
            '<button class="btn btn-secundario" type="button" data-acao="editar">Editar</button></div>';

        $('.radar-slot', det).appendChild(window.desenharRadar(ATRIBUTOS.map(function (x) {
            return { rotulo: x[1], valor: Number(a[x[0]]) || 0 };
        })));

        $('[data-acao="editar"]', det).onclick = function () { fecharModal($('#modal-detalhe')); abrirFormulario(h); };
        $('[data-acao="remover"]', det).onclick = function () { removerHeroi(h); };

        var modal = $('#modal-detalhe');
        if (!modal.open) modal.showModal();
        modal.scrollTop = 0;
        requestAnimationFrame(function () {
            det.querySelectorAll('[data-largura]').forEach(function (s) { s.style.width = s.dataset.largura + '%'; });
        });
    }

    async function removerHeroi(h) {
        if (!confirm('Excluir "' + h.nome + '" do banco?')) return;
        try {
            await api.remover(h.id);
            toast('🗑️ ' + h.nome + ' excluído');
            location.hash = '#/' + estado.serie;
            await carregarLista();
        } catch (e) { toast(e.message); }
    }

    function fecharModal(m) { if (m && m.open) m.close(); }

    // ---------------- formulário ----------------
    var form = $('#form-heroi');

    function linhaHabilidade(hab) {
        var div = document.createElement('div');
        div.className = 'item-dinamico';
        div.innerHTML = '<input placeholder="Nome da habilidade" maxlength="80" data-campo="nome" aria-label="Nome da habilidade">' +
            '<input placeholder="Descrição" maxlength="500" data-campo="descricao" aria-label="Descrição da habilidade">' +
            '<button class="btn-remover" type="button" aria-label="Remover">✕</button>';
        $('[data-campo="nome"]', div).value = (hab && hab.nome) || '';
        $('[data-campo="descricao"]', div).value = (hab && hab.descricao) || '';
        $('button', div).onclick = function () { div.remove(); };
        $('#lista-habilidades').appendChild(div);
    }
    function linhaFraqueza(txt) {
        var div = document.createElement('div');
        div.className = 'item-dinamico simples';
        div.innerHTML = '<input placeholder="Ex.: Água apaga suas chamas" maxlength="200" aria-label="Fraqueza">' +
            '<button class="btn-remover" type="button" aria-label="Remover">✕</button>';
        $('input', div).value = txt || '';
        $('button', div).onclick = function () { div.remove(); };
        $('#lista-fraquezas').appendChild(div);
    }

    function montarAtributosForm() {
        $('#atributos-form').innerHTML = ATRIBUTOS.map(function (x) {
            return '<label>' + x[1] + ' <output id="out-' + x[0] + '">50</output>' +
                '<input type="range" min="0" max="100" step="1" value="50" name="atr-' + x[0] + '" data-out="out-' + x[0] + '"></label>';
        }).join('');
        $('#atributos-form').addEventListener('input', function (e) {
            if (e.target.dataset.out) document.getElementById(e.target.dataset.out).textContent = e.target.value;
        });
    }

    function abrirFormulario(h) {
        form.reset();
        $('#form-erro').hidden = true;
        form.querySelectorAll('.invalido').forEach(function (e) { e.classList.remove('invalido'); });
        $('#lista-habilidades').innerHTML = '';
        $('#lista-fraquezas').innerHTML = '';
        $('#form-titulo').textContent = h ? 'Editar ' + h.nome : 'Adicionar herói';

        form.heroiId.value = h ? h.id : '';
        form.nome.value = h ? h.nome : '';
        form.serie.value = h ? h.serie : SERIES[estado.serie || 'classico'].enum;
        form.especie.value = (h && h.especie) || '';
        form.planeta.value = (h && h.planeta) || '';
        form.primeiraAparicao.value = (h && h.primeiraAparicao) || '';
        form.descricao.value = (h && h.descricao) || '';
        form.cor.value = corSegura(h && h.cor) || '#4cd137';
        form.imagem.value = (h && h.imagem) || '';
        $('#form-preview').src = imgSegura(h && h.imagem);

        ATRIBUTOS.forEach(function (x) {
            var v = h && h.atributos ? Number(h.atributos[x[0]]) || 0 : 50;
            form['atr-' + x[0]].value = v;
            document.getElementById('out-' + x[0]).textContent = v;
        });

        ((h && h.habilidades && h.habilidades.length) ? h.habilidades : [null]).forEach(linhaHabilidade);
        ((h && h.fraquezas && h.fraquezas.length) ? h.fraquezas : [null]).forEach(linhaFraqueza);

        $('#modal-form').showModal();
        form.nome.focus();
    }

    function lerFormulario() {
        var atributos = {};
        ATRIBUTOS.forEach(function (x) { atributos[x[0]] = Number(form['atr-' + x[0]].value); });
        var habilidades = Array.prototype.map.call($('#lista-habilidades').children, function (d) {
            return { nome: $('[data-campo="nome"]', d).value.trim(), descricao: $('[data-campo="descricao"]', d).value.trim() };
        }).filter(function (x) { return x.nome; });
        var fraquezas = Array.prototype.map.call($('#lista-fraquezas').children, function (d) {
            return $('input', d).value.trim();
        }).filter(Boolean);
        var id = form.heroiId.value;
        return {
            id: id ? (/^\d+$/.test(id) ? Number(id) : id) : null,
            nome: form.nome.value.trim(),
            serie: form.serie.value,
            especie: form.especie.value.trim(),
            planeta: form.planeta.value.trim(),
            primeiraAparicao: form.primeiraAparicao.value.trim(),
            descricao: form.descricao.value.trim(),
            cor: form.cor.value,
            imagem: form.imagem.value.trim(),
            atributos: atributos,
            habilidades: habilidades,
            fraquezas: fraquezas
        };
    }

    function iniciarFormulario() {
        montarAtributosForm();
        $('#add-habilidade').onclick = function () { linhaHabilidade(); };
        $('#add-fraqueza').onclick = function () { linhaFraqueza(); };
        $('#btn-novo').onclick = function () { abrirFormulario(null); };

        form.imagem.addEventListener('input', function () { $('#form-preview').src = imgSegura(form.imagem.value); });
        $('#form-preview').onerror = function () { this.src = IMG_PADRAO; };

        $('#form-arquivo').addEventListener('change', function () {
            var arq = this.files[0];
            if (!arq) return;
            if (!/^image\//.test(arq.type)) { toast('Escolha um arquivo de imagem'); this.value = ''; return; }
            if (arq.size > MAX_IMAGEM_BYTES) { toast('Imagem muito grande (máx. 2 MB)'); this.value = ''; return; }
            var leitor = new FileReader();
            leitor.onload = function () {
                form.imagem.value = leitor.result;
                $('#form-preview').src = leitor.result;
            };
            leitor.readAsDataURL(arq);
        });

        form.addEventListener('submit', async function (e) {
            e.preventDefault();
            var erro = $('#form-erro');
            erro.hidden = true;
            form.nome.classList.toggle('invalido', !form.nome.value.trim());
            if (!form.nome.value.trim()) {
                erro.textContent = 'Informe o nome do herói.';
                erro.hidden = false;
                form.nome.focus();
                return;
            }
            var botao = form.querySelector('[type="submit"]');
            botao.disabled = true;
            try {
                var h = lerFormulario();
                var salvo = await api.salvar(h);
                fecharModal($('#modal-form'));
                toast('✅ ' + salvo.nome + ' salvo!');
                var chave = salvo.serie === 'ULTIMATE' ? 'ultimate' : 'classico';
                estado.serie = null; // força recarregar
                location.hash = '#/' + chave + '/' + salvo.id;
                if (location.hash === '#/' + chave + '/' + salvo.id) await rotear();
            } catch (err) {
                erro.textContent = err.message;
                erro.hidden = false;
            } finally {
                botao.disabled = false;
            }
        });
    }

    // ---------------- modais ----------------
    function iniciarModais() {
        document.querySelectorAll('dialog').forEach(function (d) {
            d.addEventListener('click', function (e) {
                if (e.target === d || e.target.closest('[data-fechar]')) d.close();
            });
        });
        $('#modal-detalhe').addEventListener('close', function () {
            if (estado.serie && location.hash.split('/').length > 2) {
                history.replaceState(null, '', '#/' + estado.serie);
            }
        });
        $('#grade').addEventListener('click', function (e) {
            var c = e.target.closest('.cartao');
            if (c) location.hash = '#/' + estado.serie + '/' + c.dataset.id;
        });
        $('#busca').addEventListener('input', function () {
            estado.filtro = this.value;
            renderizarLista();
        });
    }

    // ---------------- início ----------------
    iniciarTema();
    iniciarModais();
    iniciarFormulario();
    window.addEventListener('hashchange', rotear);
    rotear();
})();
