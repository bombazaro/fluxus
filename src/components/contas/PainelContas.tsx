import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTema } from '@/src/theme';
import { Botao } from '@/src/components/ui/Botao';
import { LancamentoComDetalhes, TipoConta } from '@/src/types';
import { ResumoDaLista, textoDoPrazo } from '@/src/domain/resumoDaLista';
import { formatarData, formatarMoeda, separarMoeda } from '@/src/utils/formatadores';

const ROTULO_TIPO: Record<TipoConta, string> = {
  fixa: 'Fixa, todo mês',
  variavel: 'Varia a cada mês',
  parcelada: 'Parcelada',
  unica: 'Única',
};

/** Resumo do mês no painel lateral das Contas (só no computador). */
export function ResumoDasContas({ resumo }: { resumo: ResumoDaLista }) {
  const { colors, typography } = useTema();
  const { simbolo, numero } = separarMoeda(formatarMoeda(resumo.faltaPagar));
  const pct = Math.round(resumo.percentualPago * 100);

  return (
    <View style={[styles.casco, { backgroundColor: colors.casco }]}>
      <Text
        style={{
          color: colors.cascoApoio,
          fontFamily: typography.fontFamily.medium,
          fontSize: 13,
        }}>
        Falta pagar neste mês
      </Text>
      <View
        accessible
        accessibilityLabel={`Falta pagar neste mês: ${formatarMoeda(resumo.faltaPagar)}`}
        style={styles.valorLinha}>
        <Text
          style={[
            styles.simbolo,
            { color: colors.ouro, fontFamily: typography.fontFamily.semiBold },
          ]}>
          {simbolo}
        </Text>
        <Text
          style={[styles.numero, { color: colors.ouro, fontFamily: typography.fontFamily.bold }]}>
          {numero}
        </Text>
      </View>
      <Text
        style={{
          color: colors.cascoApoio,
          fontFamily: typography.fontFamily.regular,
          fontSize: 13,
        }}>
        {resumo.pendentes} {resumo.pendentes === 1 ? 'conta pendente' : 'contas pendentes'} ·{' '}
        {resumo.pagas} {resumo.pagas === 1 ? 'paga' : 'pagas'}
      </Text>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={`${pct}% já pago`}
        accessibilityValue={{ min: 0, max: 100, now: pct }}
        style={[styles.trilho, { backgroundColor: 'rgba(244,241,228,0.25)' }]}>
        <View
          style={{ width: `${pct}%`, height: 6, borderRadius: 3, backgroundColor: colors.ouro }}
        />
      </View>
      <View style={styles.pagoLinha}>
        <Text
          style={{
            color: colors.cascoApoio,
            fontFamily: typography.fontFamily.regular,
            fontSize: 12,
          }}>
          Pago {formatarMoeda(resumo.pago)}
        </Text>
        <Text
          style={{
            color: colors.cascoApoio,
            fontFamily: typography.fontFamily.regular,
            fontSize: 12,
          }}>
          {pct}%
        </Text>
      </View>
    </View>
  );
}

export interface DetalheDaContaProps {
  lancamento: LancamentoComDetalhes;
  hojeIso: string;
  onMarcarPago: () => void;
  onAbrir: () => void;
}

/** Detalhe da conta selecionada na lista, ao lado dela (só no computador). */
export function DetalheDaConta({
  lancamento: l,
  hojeIso,
  onMarcarPago,
  onAbrir,
}: DetalheDaContaProps) {
  const { colors, typography, spacing } = useTema();
  const paga = l.pago === 1;
  const valor = l.minha_parte_centavos ?? l.valor_centavos;
  const semData = l.sem_vencimento === 1;

  const linhas: { rotulo: string; valor: string }[] = [
    { rotulo: 'Vencimento', valor: semData ? 'Sem data' : formatarData(l.vencimento) },
    { rotulo: 'Categoria', valor: l.categoria_nome },
    { rotulo: 'Tipo', valor: ROTULO_TIPO[l.conta_tipo] ?? l.conta_tipo },
  ];
  if (l.parcela_numero) {
    linhas.push({
      rotulo: 'Parcela',
      valor: l.parcelas_total
        ? `${l.parcela_numero} de ${l.parcelas_total}`
        : `${l.parcela_numero}`,
    });
  }
  linhas.push({
    rotulo: 'Divisão',
    valor:
      l.compartilhada === 1
        ? `Dividida, sua parte ${formatarMoeda(valor)} de ${formatarMoeda(l.valor_centavos)}`
        : 'Só você',
  });

  const status = paga
    ? 'Paga'
    : semData
      ? 'Sem data de vencimento'
      : textoDoPrazo(l.vencimento, hojeIso);
  const corStatus = paga
    ? colors.success
    : !semData && l.vencimento < hojeIso
      ? colors.danger
      : colors.warning;

  return (
    <View style={[styles.detalhe, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.cabecalho}>
        <View style={[styles.tile, { backgroundColor: l.categoria_cor + '20' }]}>
          <Ionicons
            name={(l.categoria_icone || 'pricetag') as keyof typeof Ionicons.glyphMap}
            size={26}
            color={l.categoria_cor || colors.primary}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{ color: corStatus, fontFamily: typography.fontFamily.semiBold, fontSize: 12 }}>
            {status}
          </Text>
          <Text
            numberOfLines={2}
            style={{ color: colors.text, fontFamily: typography.fontFamily.bold, fontSize: 20 }}>
            {l.conta_nome}
          </Text>
        </View>
        <Text style={{ color: colors.text, fontFamily: typography.fontFamily.bold, fontSize: 18 }}>
          {formatarMoeda(valor)}
        </Text>
      </View>

      <View style={{ marginTop: spacing.base }}>
        {linhas.map((linha, i) => (
          <View
            key={linha.rotulo}
            style={[
              styles.linha,
              { borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.border },
            ]}>
            <Text
              style={{
                color: colors.textSecondary,
                fontFamily: typography.fontFamily.regular,
                fontSize: 14,
              }}>
              {linha.rotulo}
            </Text>
            <Text
              style={{
                color: colors.text,
                fontFamily: typography.fontFamily.semiBold,
                fontSize: 14,
                flexShrink: 1,
                textAlign: 'right',
              }}>
              {linha.valor}
            </Text>
          </View>
        ))}
      </View>

      <View style={[styles.botoes, { marginTop: spacing.base }]}>
        <Botao
          titulo={paga ? 'Marcar como não paga' : 'Marcar como paga'}
          variante={paga ? 'secundario' : 'principal'}
          onPress={onMarcarPago}
          iconeEsquerda={paga ? undefined : <Ionicons name="checkmark" size={18} color="#FFFFFF" />}
        />
        <Botao titulo="Abrir" variante="secundario" onPress={onAbrir} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  casco: { borderRadius: 20, padding: 24 },
  valorLinha: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 2 },
  simbolo: { fontSize: 18, lineHeight: 24, marginTop: 8 },
  numero: { fontSize: 40, lineHeight: 48, letterSpacing: -1.2 },
  trilho: { height: 6, borderRadius: 3, marginTop: 16, overflow: 'hidden' },
  pagoLinha: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  detalhe: { borderRadius: 20, borderWidth: 1, padding: 24 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  tile: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    minHeight: 44,
  },
  botoes: { gap: 10 },
});
