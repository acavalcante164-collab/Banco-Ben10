package br.com.bancoben10;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:teste;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
class HeroiControllerTest {

    @Autowired
    private MockMvc mvc;

    @Test
    void listaHeroisIniciaisPorSerie() throws Exception {
        mvc.perform(get("/api/herois").param("serie", "CLASSICO"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(5))))
                .andExpect(jsonPath("$[0].habilidades").isArray());

        mvc.perform(get("/api/herois").param("serie", "ULTIMATE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(5))));
    }

    @Test
    void criaBuscaERemoveHeroi() throws Exception {
        String json = """
                {"nome":"Bala de Canhão","serie":"CLASSICO","especie":"Arburiano","planeta":"Arburia",
                 "cor":"#c8a165","atributos":{"forca":70,"velocidade":75,"resistencia":90,"inteligencia":35,"agilidade":50,"energia":20},
                 "habilidades":[{"nome":"Rolar","descricao":"Vira uma bola blindada"}],
                 "fraquezas":["Fica tonto rolando demais"]}
                """;
        String local = mvc.perform(post("/api/herois").contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andReturn().getResponse().getHeader("Location");

        mvc.perform(get(local))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Bala de Canhão"))
                .andExpect(jsonPath("$.habilidades[0].nome").value("Rolar"))
                .andExpect(jsonPath("$.atributos.resistencia").value(90));

        // nome repetido na mesma série
        mvc.perform(post("/api/herois").contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isConflict());

        mvc.perform(delete(local)).andExpect(status().isNoContent());
        mvc.perform(get(local)).andExpect(status().isNotFound());
    }

    @Test
    void rejeitaHeroiInvalido() throws Exception {
        mvc.perform(post("/api/herois").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"\",\"serie\":\"CLASSICO\",\"atributos\":{\"forca\":150}}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.nome").exists())
                .andExpect(jsonPath("$.campos['atributos.forca']").exists());
    }
}
