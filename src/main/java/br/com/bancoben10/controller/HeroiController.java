package br.com.bancoben10.controller;

import br.com.bancoben10.model.Heroi;
import br.com.bancoben10.model.Serie;
import br.com.bancoben10.service.HeroiService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/herois")
public class HeroiController {

    private final HeroiService service;

    public HeroiController(HeroiService service) {
        this.service = service;
    }

    /** GET /api/herois?serie=CLASSICO|ULTIMATE */
    @GetMapping
    public List<Heroi> listar(@RequestParam(required = false) Serie serie) {
        return service.listar(serie);
    }

    @GetMapping("/{id}")
    public Heroi buscar(@PathVariable Long id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<Heroi> criar(@Valid @RequestBody Heroi heroi) {
        Heroi salvo = service.criar(heroi);
        var uri = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(salvo.getId()).toUri();
        return ResponseEntity.created(uri).body(salvo);
    }

    @PutMapping("/{id}")
    public Heroi atualizar(@PathVariable Long id, @Valid @RequestBody Heroi heroi) {
        return service.atualizar(id, heroi);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        service.remover(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

    /** Usado pela página para saber se a API está online. */
    @GetMapping("/status")
    public Map<String, Object> status() {
        return Map.of("online", true, "total", service.listar(null).size());
    }
}
