import React from 'react';
import { Pressable, Text } from 'react-native';
import { Href, useRouter } from 'expo-router';
import { useTema } from '@/src/theme';
import { Cartao } from '@/src/components/ui';
import { useContaStore } from '@/src/store/useContaStore';

/**
 * Faixa para quem tinha a conta ligada neste aparelho e ficou sem login (sessão vencida ou
 * apagada pelo navegador). Sem ela, as mudanças ficam só aqui e nada avisa.
 */
export function AvisoSessaoPerdida() {
  const { colors, typography, spacing } = useTema();
  const router = useRouter();
  const perdeuLogin = useContaStore((s) => s.perdeuLogin);
  const usuario = useContaStore((s) => s.usuario);

  if (!perdeuLogin || usuario) return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Você saiu da conta. Suas mudanças neste aparelho não estão sendo sincronizadas. Toque para entrar de novo."
      // as rotas tipadas só ganham esta tela quando o Expo gera os tipos de novo
      onPress={() => router.push('/conta-sincronizada' as Href)}>
      <Cartao
        style={{
          backgroundColor: colors.dangerLight,
          borderColor: colors.danger,
          marginBottom: spacing.base,
        }}>
        <Text
          style={{
            color: colors.text,
            fontFamily: typography.fontFamily.semiBold,
            fontSize: typography.fontSize.body,
          }}>
          Você saiu da conta. Entre de novo para sincronizar.
        </Text>
        <Text
          style={{
            color: colors.textSecondary,
            fontFamily: typography.fontFamily.regular,
            fontSize: typography.fontSize.caption,
            marginTop: spacing.xs,
          }}>
          O que você mudar neste aparelho fica só aqui até entrar. Seus dados continuam salvos.
          Toque para entrar.
        </Text>
      </Cartao>
    </Pressable>
  );
}
