import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTema } from '@/src/theme';
import { LancamentoComDetalhes, Renda } from '@/src/types';
import { ItemConta } from '@/src/components/contas/ItemConta';
import { textoDoPrazo } from '@/src/domain/resumoDaLista';
import { formatarData, formatarMoeda } from '@/src/utils/formatadores';

export interface PainelDoDiaProps {
  dataIso: string | null;
  hojeIso: string;
  lancamentos: LancamentoComDetalhes[];
  rendas: Renda[];
  totalContasCentavos: number;
  onAbrirConta: (contaId: number) => void;
  onTogglePago: (lancamento: LancamentoComDetalhes) => void;
}

/** O dia escolhido no calendário, ao lado da grade (só no computador). */
export function PainelDoDia({
  dataIso,
  hojeIso,
  lancamentos,
  rendas,
  totalContasCentavos,
  onAbrirConta,
  onTogglePago,
}: PainelDoDiaProps) {
  const { colors, typography, spacing } = useTema();

  if (!dataIso) {
    return (
      <View style={[styles.caixa, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text
          style={{
            color: colors.textSecondary,
            fontFamily: typography.fontFamily.regular,
            fontSize: 14,
          }}>
          Escolha um dia no calendário para ver as contas dele.
        </Text>
      </View>
    );
  }

  const temPendente = lancamentos.some((l) => l.pago === 0);

  return (
    <View style={[styles.caixa, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {temPendente ? (
        <Text
          style={{
            color: colors.warning,
            fontFamily: typography.fontFamily.semiBold,
            fontSize: 12,
          }}>
          {textoDoPrazo(dataIso, hojeIso)}
        </Text>
      ) : null}
      <Text
        accessibilityRole="header"
        style={{ color: colors.text, fontFamily: typography.fontFamily.bold, fontSize: 20 }}>
        {formatarData(dataIso)}
      </Text>
      <Text
        style={{
          color: colors.textSecondary,
          fontFamily: typography.fontFamily.regular,
          fontSize: 13,
          marginBottom: spacing.base,
        }}>
        Total do dia:{' '}
        <Text style={{ color: colors.text, fontFamily: typography.fontFamily.bold }}>
          {formatarMoeda(totalContasCentavos)}
        </Text>
      </Text>

      {rendas.map((r) => (
        <View key={`r-${r.id}`} style={[styles.renda, { marginBottom: spacing.sm }]}>
          <Ionicons name="arrow-down-circle" size={20} color={colors.info} />
          <Text
            style={{
              flex: 1,
              marginLeft: spacing.sm,
              color: colors.text,
              fontFamily: typography.fontFamily.medium,
              fontSize: 15,
            }}>
            {r.nome}
          </Text>
          <Text
            style={{ color: colors.info, fontFamily: typography.fontFamily.bold, fontSize: 15 }}>
            {formatarMoeda(r.valor_centavos)}
          </Text>
        </View>
      ))}

      {lancamentos.length === 0 && rendas.length === 0 ? (
        <Text
          style={{
            color: colors.textSecondary,
            fontFamily: typography.fontFamily.regular,
            fontSize: 14,
          }}>
          Nenhuma conta vence neste dia.
        </Text>
      ) : (
        lancamentos.map((l) => (
          <ItemConta
            key={l.id}
            lancamento={l}
            onPress={() => onAbrirConta(l.conta_id)}
            onTogglePago={() => onTogglePago(l)}
          />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  caixa: { borderRadius: 20, borderWidth: 1, padding: 24 },
  renda: { flexDirection: 'row', alignItems: 'center' },
});
