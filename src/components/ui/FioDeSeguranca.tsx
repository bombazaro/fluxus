import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTema } from '@/src/theme';

export interface FioDeSegurancaProps {
  /** 0 a 1; acima de 1 a renda foi toda usada e o fio muda de cor. */
  progresso: number;
  accessibilityLabel?: string;
}

const COR_ESTOURO = '#F2A29D';
const TRACOS = 21; // de 5 em 5%

/** Barra da renda comprometida desenhada como o fio de segurança de uma cédula. Fica sobre o casco verde. */
export function FioDeSeguranca({ progresso, accessibilityLabel }: FioDeSegurancaProps) {
  const { colors } = useTema();
  const valor = Math.max(0, Math.min(1, progresso));
  const cor = progresso > 1 ? COR_ESTOURO : colors.ouro;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(progresso, 1) * 100) }}
      style={styles.caixa}>
      <View style={[styles.trilho, { backgroundColor: colors.cascoTexto, opacity: 0.28 }]} />
      <View style={[styles.trilho, { width: `${valor * 100}%`, backgroundColor: cor }]} />
      <View style={styles.regua}>
        {Array.from({ length: TRACOS }, (_, i) => (
          <View
            key={i}
            style={[
              styles.traco,
              { height: i % 5 === 0 ? 8 : 4, backgroundColor: colors.cascoTexto },
            ]}
          />
        ))}
      </View>
      <View
        style={[
          styles.marcador,
          { left: `${valor * 100}%`, backgroundColor: cor, borderColor: colors.casco },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  caixa: { height: 30, justifyContent: 'flex-start' },
  trilho: { position: 'absolute', top: 8, left: 0, right: 0, height: 4, borderRadius: 2 },
  regua: {
    position: 'absolute',
    top: 18,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    opacity: 0.5,
  },
  traco: { width: 1 },
  marcador: {
    position: 'absolute',
    top: 3,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2.5,
    marginLeft: -7,
  },
});
