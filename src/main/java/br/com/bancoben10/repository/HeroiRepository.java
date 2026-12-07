package br.com.bancoben10.repository;

import br.com.bancoben10.model.Heroi;
import br.com.bancoben10.model.Serie;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HeroiRepository extends JpaRepository<Heroi, Long> {

    List<Heroi> findBySerieOrderByNomeAsc(Serie serie);

    List<Heroi> findAllByOrderByNomeAsc();

    long countBySerie(Serie serie);

    boolean existsByNomeIgnoreCaseAndSerie(String nome, Serie serie);
}
