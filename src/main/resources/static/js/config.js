/*
 * Configuração da página.
 * API_BASE: endereço do backend Java.
 *   ''  -> mesma origem (quando a página é servida pelo próprio Spring Boot)
 *   'https://banco-ben10.onrender.com' -> quando a página está no GitHub Pages
 * Se a API não responder, a página entra no "modo estático": lê data/herois.json
 * e salva os heróis novos no navegador (localStorage).
 */
window.BEN10_CONFIG = {
    API_BASE: location.hostname.endsWith('github.io')
        ? 'https://banco-ben10.onrender.com'
        : '',
    TEMPO_LIMITE_MS: location.hostname.endsWith('github.io') ? 4000 : 2500
};
