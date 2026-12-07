package br.com.bancoben10.model;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

/** Atributos numéricos de 0 a 100, exibidos no gráfico radar da página. */
@Embeddable
public class Atributos {

    @Min(0) @Max(100) private int forca;
    @Min(0) @Max(100) private int velocidade;
    @Min(0) @Max(100) private int resistencia;
    @Min(0) @Max(100) private int inteligencia;
    @Min(0) @Max(100) private int agilidade;
    @Min(0) @Max(100) private int energia;

    public Atributos() {
    }

    public int getForca() { return forca; }
    public void setForca(int forca) { this.forca = forca; }
    public int getVelocidade() { return velocidade; }
    public void setVelocidade(int velocidade) { this.velocidade = velocidade; }
    public int getResistencia() { return resistencia; }
    public void setResistencia(int resistencia) { this.resistencia = resistencia; }
    public int getInteligencia() { return inteligencia; }
    public void setInteligencia(int inteligencia) { this.inteligencia = inteligencia; }
    public int getAgilidade() { return agilidade; }
    public void setAgilidade(int agilidade) { this.agilidade = agilidade; }
    public int getEnergia() { return energia; }
    public void setEnergia(int energia) { this.energia = energia; }
}
