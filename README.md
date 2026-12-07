# 👽 Banco Ben 10 — Omnitrix Database

[![CI](https://github.com/acavalcante164-collab/Banco-Ben10/actions/workflows/ci.yml/badge.svg)](https://github.com/acavalcante164-collab/Banco-Ben10/actions/workflows/ci.yml)
[![GitHub Pages](https://github.com/acavalcante164-collab/Banco-Ben10/actions/workflows/pages.yml/badge.svg)](https://acavalcante164-collab.github.io/Banco-Ben10/)
![Java 21](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-6db33f)
![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)

Banco de dados web com os alienígenas do **Ben 10 Clássico** (Ben criança) e do **Ben 10: Ultimate Alien**.
Escolha a versão, veja a lista de heróis e clique em um deles para ver **imagem, espécie, planeta, habilidades, fraquezas e atributos** em um gráfico radar.

🌐 **Página online (GitHub Pages):** https://acavalcante164-collab.github.io/Banco-Ben10/

---

## ✨ Funcionalidades

- 🎯 **Tela inicial interativa** para escolher entre *Ben 10 Clássico* e *Ben 10: Ultimate Alien*
- 📋 **Lista de heróis** da versão escolhida com busca por nome, espécie ou habilidade
- 📊 **Ficha completa** do herói: imagem, descrição, espécie, planeta, 1ª aparição, habilidades, fraquezas e 6 atributos (gráfico radar + barras)
- ➕ **Adicionar / editar / excluir heróis** pela própria página, com envio de imagem (arquivo ou link)
- 🌗 **Tema claro e escuro** (lembra a sua escolha e respeita o tema do sistema)
- 📱 **Responsivo**: celular, tablet, notebook e monitores grandes
- 🗄️ **Banco de dados** H2 (local) ou PostgreSQL (produção) via API REST em **Java / Spring Boot**
- 🔌 **Modo estático**: se a API estiver fora do ar, a página usa `data/herois.json` e salva os novos heróis no navegador

## 🧱 Tecnologias

| Camada | Tecnologia |
|---|---|
| Página | HTML5, CSS3 (variáveis, grid, `clamp()`), JavaScript puro |
| Backend | Java 21, Spring Boot 3 (Web, Data JPA, Validation) |
| Banco | H2 em arquivo (dev) · PostgreSQL (prod) |
| Deploy grátis | GitHub Pages (página) · Render (API Java) · Neon/Supabase (PostgreSQL) |
| CI | GitHub Actions |

## 🗂️ Estrutura

```
Banco-Ben10/
├── pom.xml                      # dependências Maven
├── Dockerfile / render.yaml     # deploy gratuito no Render
├── src/main/java/br/com/bancoben10/
│   ├── model/      Heroi, Habilidade, Atributos, Serie
│   ├── repository/ HeroiRepository (Spring Data JPA)
│   ├── service/    HeroiService (regras)
│   ├── controller/ HeroiController (API REST), ErroHandler
│   └── config/     DataSeeder (heróis iniciais), WebConfig (CORS)
├── src/main/resources/
│   ├── application.properties        # H2 local
│   ├── application-prod.properties   # PostgreSQL
│   └── static/                       # página web
│       ├── index.html
│       ├── css/style.css
│       ├── js/ config.js, api.js, radar.js, app.js
│       ├── data/herois.json          # heróis iniciais (fonte única)
│       └── img/herois/               # imagens dos heróis
└── .github/  workflows (CI + Pages) e modelos de issue
```

## 🚀 Como rodar localmente

Requisitos: **Java 21** (o Maven é baixado automaticamente pelo wrapper).

```bash
# Windows
mvnw.cmd spring-boot:run
# Linux / macOS
./mvnw spring-boot:run
```

Abra **http://localhost:8080**.
O banco fica na pasta `data/` e pode ser visto em http://localhost:8080/h2-console (JDBC URL `jdbc:h2:file:./data/ben10db`, usuário `sa`, sem senha).

Testes: `mvnw.cmd verify`

> Só quer ver a página? Abra a pasta `src/main/resources/static` com qualquer servidor estático (ex.: extensão *Live Server* do VS Code). Ela entra no modo estático automaticamente.

## 🔌 API REST

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/herois?serie=CLASSICO\|ULTIMATE` | Lista heróis (filtro opcional) |
| GET | `/api/herois/{id}` | Detalhes de um herói |
| POST | `/api/herois` | Cria herói |
| PUT | `/api/herois/{id}` | Atualiza herói |
| DELETE | `/api/herois/{id}` | Remove herói |
| GET | `/api/herois/status` | Verifica se a API está online |

Exemplo de herói:

```json
{
  "nome": "Bala de Canhão",
  "serie": "CLASSICO",
  "especie": "Arburiano",
  "planeta": "Arburia",
  "primeiraAparicao": "T1E? - ...",
  "cor": "#c8a165",
  "imagem": "img/herois/bala-de-canhao.png",
  "descricao": "Vira uma bola blindada quase indestrutível.",
  "atributos": { "forca": 70, "velocidade": 75, "resistencia": 90, "inteligencia": 35, "agilidade": 50, "energia": 20 },
  "habilidades": [{ "nome": "Rolar", "descricao": "Rola em alta velocidade" }],
  "fraquezas": ["Fica tonto se rolar demais"]
}
```

## ➕ Como adicionar novos heróis (conforme suas pesquisas)

1. **Pela página** – botão **“Adicionar herói”** na lista. Preencha nome, versão, habilidades, atributos e envie uma imagem.
2. **Pelo arquivo inicial** – adicione um objeto em [`data/herois.json`](src/main/resources/static/data/herois.json) e coloque a imagem em `static/img/herois/`. Ele aparece no GitHub Pages e é carregado no banco quando o banco estiver vazio.
3. **Para organizar a pesquisa** – abra uma issue com o modelo **“👽 Novo herói (pesquisa)”**; feche a issue quando o herói for cadastrado.

## 🌐 Deploy gratuito

| O quê | Onde | Como |
|---|---|---|
| Página | **GitHub Pages** | Automático a cada `push` na `main` (workflow `pages.yml`) |
| API Java | **Render** (free) | render.com → *New* → *Blueprint* → escolha este repositório (usa `render.yaml` + `Dockerfile`) |
| Banco PostgreSQL | **Neon** ou **Supabase** (free) | Crie o banco e, no Render, defina `SPRING_PROFILES_ACTIVE=prod`, `DB_URL=jdbc:postgresql://HOST/BANCO?sslmode=require`, `DB_USER`, `DB_PASSWORD` |

Depois que a API estiver no ar, ajuste `API_BASE` em [`js/config.js`](src/main/resources/static/js/config.js) com a URL do Render.
Sem PostgreSQL, o Render usa H2 e os heróis adicionados são perdidos quando o serviço reinicia (o plano grátis “dorme” após 15 min sem acesso).

## 📌 Acompanhamento do projeto

O progresso é acompanhado pelas [**Issues**](https://github.com/acavalcante164-collab/Banco-Ben10/issues), [**Milestones**](https://github.com/acavalcante164-collab/Banco-Ben10/milestones) e **Labels** do GitHub:

| Milestone | Conteúdo |
|---|---|
| v0.1 – Estrutura e Banco de Dados | Projeto Java, entidades, API REST, banco H2/PostgreSQL |
| v0.2 – Página Web | Tela de escolha, lista, ficha do herói, tema claro/escuro, responsividade |
| v0.3 – Cadastro de Heróis | Formulário, upload de imagem, edição e exclusão |
| v0.4 – Deploy Gratuito | GitHub Pages, Render, PostgreSQL gratuito |
| v1.0 – Expansão de Conteúdo | Novos heróis das pesquisas, imagens próprias, melhorias |

## ⚖️ Aviso

Projeto de fã, sem fins lucrativos. *Ben 10* e seus personagens são propriedade da Cartoon Network.
As imagens incluídas são ilustrações genéricas — substitua pelas suas imagens ao cadastrar os heróis.
