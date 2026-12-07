/* Desenha o gráfico radar (hexágono) dos atributos em SVG. */
(function () {
    'use strict';

    var NS = 'http://www.w3.org/2000/svg';

    function el(nome, attrs, pai) {
        var e = document.createElementNS(NS, nome);
        Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
        if (pai) pai.appendChild(e);
        return e;
    }

    /**
     * @param {Array<{rotulo:string, valor:number}>} dados valores 0..100
     * @returns {SVGSVGElement}
     */
    window.desenharRadar = function (dados) {
        var tam = 260, c = tam / 2, raio = 88, n = dados.length;
        var svg = el('svg', { viewBox: '0 0 ' + tam + ' ' + tam, class: 'radar', role: 'img',
            'aria-label': 'Gráfico de atributos: ' + dados.map(function (d) { return d.rotulo + ' ' + d.valor; }).join(', ') });

        function ponto(i, r) {
            var ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
            return [c + r * Math.cos(ang), c + r * Math.sin(ang)];
        }

        [0.25, 0.5, 0.75, 1].forEach(function (f) {
            var pts = dados.map(function (_, i) { return ponto(i, raio * f).join(','); }).join(' ');
            el('polygon', { points: pts, class: 'anel' }, svg);
        });

        dados.forEach(function (d, i) {
            var p = ponto(i, raio);
            el('line', { x1: c, y1: c, x2: p[0], y2: p[1], class: 'eixo' }, svg);
            var t = ponto(i, raio + 22);
            var txt = el('text', { x: t[0], y: t[1], 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, svg);
            txt.textContent = d.rotulo.toUpperCase().slice(0, 3) + ' ' + d.valor;
        });

        var zero = dados.map(function () { return c + ',' + c; }).join(' ');
        var final = dados.map(function (d, i) {
            return ponto(i, raio * Math.max(0, Math.min(100, d.valor)) / 100).join(',');
        }).join(' ');
        var area = el('polygon', { points: zero, class: 'area' }, svg);
        var anim = el('animate', { attributeName: 'points', from: zero, to: final, dur: '0.7s', fill: 'freeze',
            calcMode: 'spline', keySplines: '0.2 0.8 0.2 1', keyTimes: '0;1', begin: 'indefinite' }, area);
        area.setAttribute('points', final);

        dados.forEach(function (d, i) {
            var p = ponto(i, raio * d.valor / 100);
            el('circle', { cx: p[0], cy: p[1], r: 3.5, class: 'ponto' }, svg);
        });

        requestAnimationFrame(function () {
            if (anim.beginElement && !matchMedia('(prefers-reduced-motion: reduce)').matches) anim.beginElement();
        });
        return svg;
    };
})();
