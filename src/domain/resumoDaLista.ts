import { LancamentoComDetalhes } from '../types';

export interface ResumoDaLista {
  pendentes: number;
  pagas: number;
  /** Centavos que ainda faltam pagar (só a parte da pessoa nas contas divididas). */
  faltaPagar: number;
  /** Centavos já pagos. */
  pago: number;
  /** 0 a 1: quanto do valor total do mês já foi pago. */
  percentualPago: number;
}

function valorParaMim(l: LancamentoComDetalhes): number {
  return l.minha_parte_centavos ?? l.valor_centavos;
}

export function resumoDaLista(lancamentos: LancamentoComDetalhes[]): ResumoDaLista {
  let pendentes = 0;
  let pagas = 0;
  let faltaPagar = 0;
  let pago = 0;
  for (const l of lancamentos) {
    if (l.pago === 1) {
      pagas += 1;
      pago += valorParaMim(l);
    } else {
      pendentes += 1;
      faltaPagar += valorParaMim(l);
    }
  }
  const total = pago + faltaPagar;
  return { pendentes, pagas, faltaPagar, pago, percentualPago: total > 0 ? pago / total : 0 };
}

/** Diferença em dias inteiros entre duas datas AAAA-MM-DD (positivo = a data é depois de hoje). */
export function diasAte(dataIso: string, hojeIso: string): number {
  const [a, m, d] = dataIso.split('-').map(Number);
  const [ah, mh, dh] = hojeIso.split('-').map(Number);
  return Math.round(
    (new Date(a, m - 1, d).getTime() - new Date(ah, mh - 1, dh).getTime()) / 86400000
  );
}

/** "Vence hoje", "Vence amanhã", "Vence em 5 dias", "Venceu há 3 dias". */
export function textoDoPrazo(vencimentoIso: string, hojeIso: string): string {
  const dias = diasAte(vencimentoIso, hojeIso);
  if (dias === 0) return 'Vence hoje';
  if (dias === 1) return 'Vence amanhã';
  if (dias > 1) return `Vence em ${dias} dias`;
  if (dias === -1) return 'Venceu ontem';
  return `Venceu há ${-dias} dias`;
}
