package br.com.bancoben10.config;

import br.com.bancoben10.model.Heroi;
import br.com.bancoben10.repository.HeroiRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.List;

/**
 * Popula o banco na primeira execução usando o mesmo arquivo JSON
 * que a página usa no modo estático (static/data/herois.json).
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final HeroiRepository repository;
    private final ObjectMapper mapper;

    public DataSeeder(HeroiRepository repository, ObjectMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Override
    public void run(String... args) throws Exception {
        if (repository.count() > 0) {
            return;
        }
        try (InputStream in = new ClassPathResource("static/data/herois.json").getInputStream()) {
            List<Heroi> herois = mapper.readValue(in, new TypeReference<>() {});
            herois.forEach(h -> h.setId(null));
            repository.saveAll(herois);
            log.info("Banco populado com {} heróis iniciais", herois.size());
        }
    }
}
