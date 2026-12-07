import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTema } from '@/src/theme';
import { Ionicons } from '@expo/vector-icons';
import { FioDeSeguranca } from '@/src/components/ui/FioDeSeguranca';
import { ResumoMes } from '@/src/domain/resumoDoMes';
import { formatarMoeda, separarMoeda } from '@/src/utils/formatadores';

export interface CartaoSobraProps {
  resumo: ResumoMes;
  /** Leva a sobra para a reserva de emergência (só aparece se sobrar dinheiro). */
  onGuardarNaReserva?: () => void;
}

const COR_NEGATIVO = '#F2A29D';

/** Cartão do Início: a sobra do mês em numeral grande e a renda comprometida no fio de segurança. */
export function CartaoSobra({ resumo, onGuardarNaReserva }: CartaoSobraProps) {
  const { colors, typography, spacing } = useTema();

  const percentual = Math.round(resumo.percentualUsado * 100);
  const negativo = resumo.sobra < 0;
  const corValor = negativo ? COR_NEGATIVO : colors.ouro;
  const { sinal, simbolo, numero } = separarMoeda(formatarMoeda(resumo.sobra));

  return (
    <View
      style={[
        styles.casco,
        { backgroundColor: colors.casco, marginBottom: spacing.base, padding: spacing.xl },
      ]}>
      <Text
        style={{
          color: colors.cascoApoio,
          fontFamily: typography.fontFamily.medium,
          fontSize: 14,
        }}>
        Sobra estimada do mês
      </Text>
      <View
        accessible
        accessibilityLabel={`Sobra estimada do mês: ${formatarMoeda(resumo.sobra)}`}
        style={styles.valorLinha}>
        <Text
          style={[styles.simbolo, { color: corValor, fontFamily: typography.fontFamily.semiBold }]}>
          {sinal}
          {simbolo}
        </Text>
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          style={[styles.numero, { color: corValor, fontFamily: typography.fontFamily.bold }]}>
          {numero}
        </Text>
      </View>

      <View style={[styles.emMaos, { marginTop: spacing.sm }]}>
        <Text
          style={{
            color: colors.cascoApoio,
            fontFamily: typography.fontFamily.regular,
            fontSize: 13,
          }}>
          Em mãos agora
        </Text>
        <Text
          style={{
            color: colors.cascoTexto,
            fontFamily: typography.fontFamily.semiBold,
            fontSize: 16,
          }}>
          {formatarMoeda(resumo.sobraAtual)}
        </Text>
      </View>

      <View style={{ marginTop: spacing.base }}>
        <View style={styles.progressoInfo}>
          <Text
            style={{
              color: colors.cascoApoio,
              fontFamily: typography.fontFamily.regular,
              fontSize: 13,
            }}>
            Renda comprometida
          </Text>
          <Text
            style={{
              color: resumo.percentualUsado > 1 ? COR_NEGATIVO : colors.cascoTexto,
              fontFamily: typography.fontFamily.bold,
              fontSize: 13,
            }}>
            {percentual}%
          </Text>
        </View>
        <FioDeSeguranca
          progresso={resumo.percentualUsado}
          accessibilityLabel={`Renda comprometida: ${percentual}%`}
        />
      </View>

      {onGuardarNaReserva && resumo.sobra > 0 ? (
        <Pressable
          accessibilityRole="button"
          onPress={onGuardarNaReserva}
          style={[styles.reserva, { marginTop: spacing.sm }]}>
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.ouro} />
          <Text
            style={{
              color: colors.cascoTexto,
              fontFamily: typography.fontFamily.semiBold,
              fontSize: 14,
            }}>
            Guardar a sobra na reserva
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  casco: { borderRadius: 20 },
  valorLinha: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 2 },
  simbolo: { fontSize: 18, lineHeight: 24, marginTop: 9 },
  numero: { fontSize: 44, lineHeight: 54, letterSpacing: -1.3, flexShrink: 1 },
  emMaos: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  progressoInfo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  reserva: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    alignSelf: 'flex-start',
  },
});
