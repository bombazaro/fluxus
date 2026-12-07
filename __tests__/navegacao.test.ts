import { voltarOuIrPara } from '@/src/utils/navegacao';

function roteadorFalso(podeVoltar: boolean) {
  return {
    canGoBack: jest.fn(() => podeVoltar),
    back: jest.fn(),
    replace: jest.fn(),
  };
}

describe('voltarOuIrPara', () => {
  it('com histórico, volta para a tela anterior', () => {
    const r = roteadorFalso(true);
    voltarOuIrPara(r, '/(tabs)/mais');
    expect(r.back).toHaveBeenCalledTimes(1);
    expect(r.replace).not.toHaveBeenCalled();
  });

  it('sem histórico (ex.: volta do Google), vai para a tela de destino', () => {
    const r = roteadorFalso(false);
    voltarOuIrPara(r, '/(tabs)/mais');
    expect(r.back).not.toHaveBeenCalled();
    expect(r.replace).toHaveBeenCalledWith('/(tabs)/mais');
  });

  it('sem destino informado, cai no início', () => {
    const r = roteadorFalso(false);
    voltarOuIrPara(r);
    expect(r.replace).toHaveBeenCalledWith('/');
  });
});
