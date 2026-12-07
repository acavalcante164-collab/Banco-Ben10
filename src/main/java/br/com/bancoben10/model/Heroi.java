package br.com.bancoben10.model;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.hibernate.annotations.Fetch;
import org.hibernate.annotations.FetchMode;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "heroi")
public class Heroi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "O nome do herói é obrigatório")
    @Size(max = 80)
    @Column(nullable = false, length = 80)
    private String nome;

    @NotNull(message = "Escolha a série: CLASSICO ou ULTIMATE")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Serie serie;

    @Size(max = 80)
    @Column(length = 80)
    private String especie;

    @Size(max = 80)
    @Column(length = 80)
    private String planeta;

    @Size(max = 2000)
    @Column(length = 2000)
    private String descricao;

    /** URL, caminho relativo (img/herois/x.svg) ou data URL (imagem enviada pelo formulário). */
    @Size(max = 3_000_000, message = "Imagem muito grande (máx. ~2 MB)")
    @Column(length = 3_000_000)
    private String imagem;

    /** Cor de destaque do herói em hexadecimal (#RRGGBB). */
    @Pattern(regexp = "^$|^#[0-9a-fA-F]{6}$", message = "Cor deve estar no formato #RRGGBB")
    @Column(length = 7)
    private String cor;

    @Size(max = 120)
    @Column(name = "primeira_aparicao", length = 120)
    private String primeiraAparicao;

    @Valid
    @Embedded
    private Atributos atributos = new Atributos();

    @Valid
    @ElementCollection(fetch = FetchType.EAGER)
    @Fetch(FetchMode.SELECT)
    @CollectionTable(name = "heroi_habilidade", joinColumns = @JoinColumn(name = "heroi_id"))
    @OrderColumn(name = "ordem")
    private List<Habilidade> habilidades = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @Fetch(FetchMode.SELECT)
    @CollectionTable(name = "heroi_fraqueza", joinColumns = @JoinColumn(name = "heroi_id"))
    @OrderColumn(name = "ordem")
    @Column(name = "fraqueza", length = 200)
    private List<@NotBlank @Size(max = 200) String> fraquezas = new ArrayList<>();

    public Heroi() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public Serie getSerie() { return serie; }
    public void setSerie(Serie serie) { this.serie = serie; }
    public String getEspecie() { return especie; }
    public void setEspecie(String especie) { this.especie = especie; }
    public String getPlaneta() { return planeta; }
    public void setPlaneta(String planeta) { this.planeta = planeta; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public String getImagem() { return imagem; }
    public void setImagem(String imagem) { this.imagem = imagem; }
    public String getCor() { return cor; }
    public void setCor(String cor) { this.cor = cor; }
    public String getPrimeiraAparicao() { return primeiraAparicao; }
    public void setPrimeiraAparicao(String primeiraAparicao) { this.primeiraAparicao = primeiraAparicao; }
    public Atributos getAtributos() { return atributos; }
    public void setAtributos(Atributos atributos) { this.atributos = atributos == null ? new Atributos() : atributos; }
    public List<Habilidade> getHabilidades() { return habilidades; }
    public void setHabilidades(List<Habilidade> habilidades) {
        this.habilidades.clear();
        if (habilidades != null) this.habilidades.addAll(habilidades);
    }
    public List<String> getFraquezas() { return fraquezas; }
    public void setFraquezas(List<String> fraquezas) {
        this.fraquezas.clear();
        if (fraquezas != null) this.fraquezas.addAll(fraquezas);
    }
}
