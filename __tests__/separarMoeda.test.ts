import { formatarMoeda, separarMoeda } from '../src/utils/formatadores';

describe('separarMoeda', () => {
  it('separa o símbolo do número', () => {
    expect(separarMoeda(formatarMoeda(256285))).toEqual({
      sinal: '',
      simbolo: 'R$',
      numero: '2.562,85',
    });
  });

  it('mantém o sinal de valor negativo', () => {
    const r = separarMoeda(formatarMoeda(-10000));
    expect(r.sinal).not.toBe('');
    expect(r.simbolo).toBe('R$');
    expect(r.numero).toBe('100,00');
  });

  it('devolve o texto inteiro quando não é moeda', () => {
    expect(separarMoeda('abc')).toEqual({ sinal: '', simbolo: '', numero: 'abc' });
  });
});
