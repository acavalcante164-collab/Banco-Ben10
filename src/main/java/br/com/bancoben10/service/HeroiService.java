package br.com.bancoben10.service;

import br.com.bancoben10.model.Heroi;
import br.com.bancoben10.model.Serie;
import br.com.bancoben10.repository.HeroiRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class HeroiService {

    private final HeroiRepository repository;

    public HeroiService(HeroiRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Heroi> listar(Serie serie) {
        return serie == null
                ? repository.findAllByOrderByNomeAsc()
                : repository.findBySerieOrderByNomeAsc(serie);
    }

    @Transactional(readOnly = true)
    public Heroi buscar(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Herói não encontrado: " + id));
    }

    @Transactional
    public Heroi criar(Heroi heroi) {
        heroi.setId(null);
        if (repository.existsByNomeIgnoreCaseAndSerie(heroi.getNome().trim(), heroi.getSerie())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Já existe um herói chamado '" + heroi.getNome() + "' nesta série");
        }
        heroi.setNome(heroi.getNome().trim());
        return repository.save(heroi);
    }

    @Transactional
    public Heroi atualizar(Long id, Heroi dados) {
        Heroi heroi = buscar(id);
        heroi.setNome(dados.getNome().trim());
        heroi.setSerie(dados.getSerie());
        heroi.setEspecie(dados.getEspecie());
        heroi.setPlaneta(dados.getPlaneta());
        heroi.setDescricao(dados.getDescricao());
        heroi.setImagem(dados.getImagem());
        heroi.setCor(dados.getCor());
        heroi.setPrimeiraAparicao(dados.getPrimeiraAparicao());
        heroi.setAtributos(dados.getAtributos());
        heroi.setHabilidades(dados.getHabilidades());
        heroi.setFraquezas(dados.getFraquezas());
        return repository.save(heroi);
    }

    @Transactional
    public void remover(Long id) {
        repository.delete(buscar(id));
    }
}
