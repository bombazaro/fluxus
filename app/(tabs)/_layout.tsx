import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTema } from '@/src/theme';
import { Platform, Text, useWindowDimensions } from 'react-native';
import { LARGURA_MENU_LATERAL } from '@/src/domain/tamanhoDaTela';
import { useTamanhoDaTela } from '@/src/hooks/useTamanhoDaTela';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const { colors, typography } = useTema();
  const insets = useSafeAreaInsets();
  const { width: largura, height: altura } = useWindowDimensions();
  const estreito = largura < 360;
  // No desktop as abas viram um menu na lateral esquerda
  const lateral = useTamanhoDaTela() === 'largo';
  // Celular deitado: a barra encolhe e o rótulo vai para o lado do ícone, para sobrar tela para o conteúdo
  const deitado = !lateral && altura < 480;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: lateral ? colors.casco : colors.primaryDark,
        tabBarInactiveTintColor: lateral ? '#D5E4DF' : colors.textSecondary,
        tabBarActiveBackgroundColor: lateral ? colors.cascoTexto : undefined,
        tabBarItemStyle: lateral
          ? { borderRadius: 12, marginHorizontal: 12, marginVertical: 2 }
          : { paddingHorizontal: 0 },
        tabBarPosition: lateral ? 'left' : 'bottom',
        tabBarLabelPosition: deitado ? 'beside-icon' : undefined,
        tabBarVariant: lateral ? 'material' : 'uikit',
        tabBarStyle: lateral
          ? {
              backgroundColor: colors.casco,
              borderRightWidth: 0,
              width: LARGURA_MENU_LATERAL,
              minWidth: LARGURA_MENU_LATERAL,
              maxWidth: LARGURA_MENU_LATERAL,
              paddingTop: 24,
            }
          : {
              backgroundColor: colors.tabBar,
              borderTopColor: colors.tabBarBorder,
              borderTopWidth: 1,
              height:
                (deitado ? 44 : 58) +
                (Platform.OS === 'ios' ? insets.bottom : Math.max(insets.bottom, 6)),
              paddingBottom: Math.max(insets.bottom, 6),
              paddingTop: deitado ? 2 : 6,
            },
        tabBarLabel: ({ color, children }) => (
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            style={{
              color,
              fontFamily: typography.fontFamily.medium,
              fontSize: lateral ? 15 : estreito ? 10.5 : 12,
              marginLeft: lateral ? 10 : 0,
            }}>
            {children}
          </Text>
        ),
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="contas"
        options={{
          title: 'Contas',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'receipt' : 'receipt-outline'}
              size={22}
              color={color as string}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="calendario"
        options={{
          title: 'Calendário',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'calendar' : 'calendar-outline'}
              size={22}
              color={color as string}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="planejar"
        options={{
          title: 'Planejar',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'stats-chart' : 'stats-chart-outline'}
              size={22}
              color={color as string}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="mais"
        options={{
          title: 'Mais',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'ellipsis-horizontal-circle' : 'ellipsis-horizontal-circle-outline'}
              size={22}
              color={color as string}
            />
          ),
        }}
      />
    </Tabs>
  );
}
