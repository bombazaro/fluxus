import { diasAte, resumoDaLista, textoDoPrazo } from '../src/domain/resumoDaLista';
import { LancamentoComDetalhes } from '../src/types';

function lanc(valor: number, pago: number, minha?: number): LancamentoComDetalhes {
  return { valor_centavos: valor, pago, minha_parte_centavos: minha } as LancamentoComDetalhes;
}

describe('resumoDaLista', () => {
  it('soma o que falta pagar e o que já foi pago', () => {
    const r = resumoDaLista([lanc(120000, 1), lanc(9990, 1), lanc(5590, 0), lanc(35000, 0)]);
    expect(r).toMatchObject({ pendentes: 2, pagas: 2, faltaPagar: 40590, pago: 129990 });
    expect(r.percentualPago).toBeCloseTo(129990 / 170580, 5);
  });

  it('usa só a parte da pessoa nas contas divididas', () => {
    expect(resumoDaLista([lanc(10000, 0, 2500)]).faltaPagar).toBe(2500);
  });

  it('lista vazia não divide por zero', () => {
    expect(resumoDaLista([])).toEqual({
      pendentes: 0,
      pagas: 0,
      faltaPagar: 0,
      pago: 0,
      percentualPago: 0,
    });
  });
});

describe('textoDoPrazo', () => {
  it('descreve o prazo em palavras', () => {
    expect(textoDoPrazo('2026-12-07', '2026-12-07')).toBe('Vence hoje');
    expect(textoDoPrazo('2026-12-08', '2026-12-07')).toBe('Vence amanhã');
    expect(textoDoPrazo('2026-12-12', '2026-12-07')).toBe('Vence em 5 dias');
    expect(textoDoPrazo('2026-12-06', '2026-12-07')).toBe('Venceu ontem');
    expect(textoDoPrazo('2026-12-01', '2026-12-07')).toBe('Venceu há 6 dias');
  });

  it('atravessa a virada de mês e de ano', () => {
    expect(diasAte('2027-01-02', '2026-12-30')).toBe(3);
  });
});
