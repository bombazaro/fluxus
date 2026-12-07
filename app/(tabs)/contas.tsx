import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Href, useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { useTema } from '@/src/theme';
import { useTamanhoDaTela } from '@/src/hooks/useTamanhoDaTela';
import { useMesStore, FiltroSituacao, obterHojeIso } from '@/src/store/useMesStore';
import { ItemConta } from '@/src/components/contas/ItemConta';
import { CampoTexto, EstadoVazio, Fab, SeletorMes } from '@/src/components/ui';
import { DetalheDaConta, ResumoDasContas } from '@/src/components/contas/PainelContas';
import { resumoDaLista } from '@/src/domain/resumoDaLista';
import { MenuAdicionar } from '@/src/components/home/MenuAdicionar';
import { classificarSituacao } from '@/src/domain/classificarSituacao';
import { Categoria, LancamentoComDetalhes, SituacaoConta } from '@/src/types';
import { categoriasRepo } from '@/src/db/repositorios/categoriasRepo';

type Secao = { titulo: string; situacao: SituacaoConta; itens: LancamentoComDetalhes[] };
type LinhaLista =
  | { tipo: 'cabecalho'; chave: string; secao: Secao }
  | { tipo: 'conta'; chave: string; lancamento: LancamentoComDetalhes };

function valorParaMim(l: LancamentoComDetalhes): number {
  return l.minha_parte_centavos ?? l.valor_centavos;
}

export default function ContasScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { colors, typography, spacing, radii } = useTema();

  const {
    mesRef,
    lancamentos,
    carregando,
    filtroSituacao,
    filtroCategoriaId,
    busca,
    ultimoDesfeito,
    trocarMes,
    irParaHoje,
    carregarMes,
    marcarPago,
    desfazerUltimoPago,
    limparDesfazer,
    setFiltroSituacao,
    setFiltroCategoriaId,
    setBusca,
    ordenarPorValor,
    setOrdenarPorValor,
  } = useMesStore();

  // No desktop os filtros ficam numa coluna ao lado da lista
  const largo = useTamanhoDaTela() === 'largo';

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [menuAberto, setMenuAberto] = useState(false);
  const [selecionadoId, setSelecionadoId] = useState<number | null>(null);

  useEffect(() => {
    carregarMes(db);
  }, [db, carregarMes]);

  // Recarrega ao voltar para a aba: a pessoa pode ter criado uma categoria nova
  useFocusEffect(
    useCallback(() => {
      categoriasRepo
        .listarTodas(db)
        .then(setCategorias)
        .catch(() => {});
    }, [db])
  );

  // Temporizador para esconder o aviso de desfazer após 5 segundos
  useEffect(() => {
    if (ultimoDesfeito) {
      const timer = setTimeout(() => {
        limparDesfazer();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [ultimoDesfeito, limparDesfazer]);

  const hojeIso = obterHojeIso();

  // Filtragem dos lançamentos
  const lancamentosFiltrados = useMemo(() => {
    return lancamentos.filter((l) => {
      // Filtro de busca
      if (busca.trim()) {
        const termo = busca.toLowerCase();
        if (!l.conta_nome.toLowerCase().includes(termo)) {
          return false;
        }
      }

      // Filtro de categoria
      if (filtroCategoriaId !== null && l.categoria_id !== filtroCategoriaId) {
        return false;
      }

      // Filtro de situação
      if (filtroSituacao === 'pendentes' && l.pago === 1) return false;
      if (filtroSituacao === 'pagas' && l.pago === 0) return false;

      return true;
    });
  }, [lancamentos, busca, filtroCategoriaId, filtroSituacao]);

  // Agrupamento por situação
  const secoes = useMemo(() => {
    const atrasadas: LancamentoComDetalhes[] = [];
    const estaSemana: LancamentoComDetalhes[] = [];
    const maisAdiante: LancamentoComDetalhes[] = [];
    const semVencimento: LancamentoComDetalhes[] = [];
    const pagas: LancamentoComDetalhes[] = [];

    for (const l of lancamentosFiltrados) {
      const sit = classificarSituacao(l.vencimento, l.pago, hojeIso, l.sem_vencimento === 1);
      if (sit === 'paga') pagas.push(l);
      else if (sit === 'atrasada') atrasadas.push(l);
      else if (sit === 'esta_semana') estaSemana.push(l);
      else if (sit === 'sem_vencimento') semVencimento.push(l);
      else maisAdiante.push(l);
    }

    const resultado: Secao[] = [];
    if (atrasadas.length > 0) {
      resultado.push({ titulo: 'Atrasadas', situacao: 'atrasada', itens: atrasadas });
    }
    if (estaSemana.length > 0) {
      resultado.push({ titulo: 'Esta semana', situacao: 'esta_semana', itens: estaSemana });
    }
    if (maisAdiante.length > 0) {
      resultado.push({ titulo: 'Mais adiante', situacao: 'mais_adiante', itens: maisAdiante });
    }
    if (semVencimento.length > 0) {
      resultado.push({
        titulo: 'Sem vencimento',
        situacao: 'sem_vencimento',
        itens: semVencimento,
      });
    }
    if (pagas.length > 0) {
      resultado.push({ titulo: 'Pagas', situacao: 'paga', itens: pagas });
    }

    if (ordenarPorValor) {
      for (const secao of resultado) {
        secao.itens.sort((a, b) => valorParaMim(b) - valorParaMim(a));
      }
    }

    return resultado;
  }, [lancamentosFiltrados, hojeIso, ordenarPorValor]);

  // Uma linha por cabeçalho ou conta: a FlatList só desenha o que aparece na tela
  const linhas = useMemo(() => {
    const resultado: LinhaLista[] = [];
    for (const secao of secoes) {
      resultado.push({ tipo: 'cabecalho', chave: `s-${secao.situacao}`, secao });
      for (const lancamento of secao.itens) {
        resultado.push({ tipo: 'conta', chave: `l-${lancamento.id}`, lancamento });
      }
    }
    return resultado;
  }, [secoes]);

  // No desktop a conta aberta aparece no painel ao lado; sem escolha, vale a primeira da lista
  const selecionado = useMemo(() => {
    const doId = lancamentosFiltrados.find((l) => l.id === selecionadoId);
    if (doId) return doId;
    const primeira = linhas.find((l) => l.tipo === 'conta');
    return primeira && primeira.tipo === 'conta' ? primeira.lancamento : null;
  }, [lancamentosFiltrados, linhas, selecionadoId]);
  const resumoLista = useMemo(() => resumoDaLista(lancamentos), [lancamentos]);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.container, { backgroundColor: colors.background }]}>
      <SeletorMes
        mesRef={mesRef}
        onTrocarMes={(delta) => trocarMes(delta, db)}
        onIrParaHoje={() => irParaHoje(db)}
      />

      <View style={largo ? styles.corpoLargo : styles.corpo}>
        <View style={styles.colunaCentral}>
          <View>
            {/* Barra de busca e filtros */}
            <View style={{ paddingHorizontal: spacing.base, paddingTop: spacing.sm }}>
              <CampoTexto
                placeholder="Buscar conta pelo nome..."
                value={busca}
                onChangeText={setBusca}
                containerStyle={{ marginBottom: spacing.xs }}
              />

              {/* Chips de filtro: Todas | Pendentes | Pagas */}
              <View style={[styles.filtrosRow, largo && { flexWrap: 'wrap' }]}>
                {(['todas', 'pendentes', 'pagas'] as FiltroSituacao[]).map((sit) => {
                  const ativa = filtroSituacao === sit;
                  const rotulos: Record<FiltroSituacao, string> = {
                    todas: 'Todas',
                    pendentes: 'Pendentes',
                    pagas: 'Pagas',
                  };
                  return (
                    <Pressable
                      key={sit}
                      accessibilityRole="button"
                      accessibilityState={{ selected: ativa }}
                      onPress={() => setFiltroSituacao(sit)}
                      style={[
                        styles.filtroPill,
                        {
                          backgroundColor: ativa ? colors.acao : colors.surface,
                          borderColor: ativa ? colors.primary : colors.border,
                          borderRadius: radii.full,
                          paddingHorizontal: spacing.md,
                          paddingVertical: 6,
                        },
                      ]}>
                      <Text
                        style={{
                          color: ativa ? '#FFFFFF' : colors.textSecondary,
                          fontFamily: typography.fontFamily.medium,
                          fontSize: 13,
                        }}>
                        {rotulos[sit]}
                      </Text>
                    </Pressable>
                  );
                })}
                <Pressable
                  accessibilityRole="switch"
                  accessibilityState={{ checked: ordenarPorValor }}
                  accessibilityLabel="Mostrar as maiores contas primeiro"
                  onPress={() => setOrdenarPorValor(!ordenarPorValor)}
                  style={[
                    styles.filtroPill,
                    {
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: ordenarPorValor ? colors.primaryLight : colors.surface,
                      borderColor: ordenarPorValor ? colors.primary : colors.border,
                      borderRadius: radii.full,
                      paddingHorizontal: spacing.md,
                      paddingVertical: 6,
                    },
                  ]}>
                  <Ionicons
                    name="swap-vertical"
                    size={14}
                    color={ordenarPorValor ? colors.primary : colors.textSecondary}
                  />
                  <Text
                    style={{
                      color: ordenarPorValor ? colors.primary : colors.textSecondary,
                      fontFamily: typography.fontFamily.medium,
                      fontSize: 13,
                      marginLeft: 4,
                    }}>
                    Maiores
                  </Text>
                </Pressable>
              </View>

              {/* Chips de Categorias */}
              {categorias.length > 0 ? (
                <ScrollView
                  horizontal={!largo}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={[
                    styles.categoriasScroll,
                    { paddingVertical: spacing.xs },
                    largo && { flexWrap: 'wrap' },
                  ]}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: filtroCategoriaId === null }}
                    onPress={() => setFiltroCategoriaId(null)}
                    style={[
                      styles.categoriaFiltroChip,
                      {
                        backgroundColor:
                          filtroCategoriaId === null ? colors.surfaceVariant : 'transparent',
                        borderColor: filtroCategoriaId === null ? colors.text : colors.border,
                        borderRadius: radii.full,
                      },
                    ]}>
                    <Text
                      style={{
                        color: colors.text,
                        fontFamily: typography.fontFamily.medium,
                        fontSize: 12,
                      }}>
                      Todas Categorias
                    </Text>
                  </Pressable>
                  {categorias.map((cat) => {
                    const ativo = filtroCategoriaId === cat.id;
                    return (
                      <Pressable
                        key={cat.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: ativo }}
                        onPress={() => setFiltroCategoriaId(ativo ? null : cat.id)}
                        style={[
                          styles.categoriaFiltroChip,
                          {
                            backgroundColor: ativo ? cat.cor : colors.surface,
                            borderColor: ativo ? cat.cor : colors.border,
                            borderRadius: radii.full,
                          },
                        ]}>
                        <Text
                          style={{
                            color: ativo ? '#FFFFFF' : colors.text,
                            fontFamily: typography.fontFamily.medium,
                            fontSize: 12,
                          }}>
                          {cat.nome}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              ) : null}
            </View>
          </View>
          <View style={styles.listaArea}>
            {/* Lista de Contas */}
            {lancamentosFiltrados.length === 0 ? (
              <ScrollView
                contentContainerStyle={{ flex: 1, justifyContent: 'center' }}
                refreshControl={
                  <RefreshControl
                    refreshing={carregando}
                    onRefresh={() => carregarMes(db)}
                    colors={[colors.primary]}
                  />
                }>
                <EstadoVazio
                  icone="receipt-outline"
                  titulo="Nenhuma conta encontrada"
                  subtitulo={
                    busca || filtroCategoriaId !== null || filtroSituacao !== 'todas'
                      ? 'Tente mudar os filtros de busca'
                      : 'Cadastre suas contas deste mês pelo botão "+"'
                  }
                  textoBotao={
                    !busca && filtroCategoriaId === null && filtroSituacao === 'todas'
                      ? 'Cadastrar primeira conta'
                      : undefined
                  }
                  onPressBotao={() => router.push('/conta/nova')}
                />
              </ScrollView>
            ) : (
              <FlatList
                data={linhas}
                keyExtractor={(item) => item.chave}
                contentContainerStyle={{ padding: spacing.base, paddingBottom: 100 }}
                initialNumToRender={15}
                windowSize={7}
                refreshControl={
                  <RefreshControl
                    refreshing={carregando}
                    onRefresh={() => carregarMes(db)}
                    colors={[colors.primary]}
                  />
                }
                renderItem={({ item }) =>
                  item.tipo === 'cabecalho' ? (
                    <View style={[styles.secaoCabecalho, { marginTop: spacing.sm }]}>
                      <Text
                        accessibilityRole="header"
                        style={[
                          styles.secaoTexto,
                          {
                            color:
                              item.secao.situacao === 'atrasada'
                                ? colors.danger
                                : item.secao.situacao === 'esta_semana'
                                  ? colors.warning
                                  : item.secao.situacao === 'paga'
                                    ? colors.success
                                    : colors.textSecondary,
                            fontFamily: typography.fontFamily.bold,
                          },
                        ]}>
                        {item.secao.titulo.toUpperCase()} ({item.secao.itens.length})
                      </Text>
                    </View>
                  ) : (
                    <ItemConta
                      lancamento={item.lancamento}
                      selecionado={largo && selecionado?.id === item.lancamento.id}
                      onPress={() =>
                        largo
                          ? setSelecionadoId(item.lancamento.id)
                          : router.push(`/conta/${item.lancamento.conta_id}`)
                      }
                      onTogglePago={() =>
                        marcarPago(db, item.lancamento.id, item.lancamento.pago === 0)
                      }
                    />
                  )
                }
              />
            )}
          </View>
        </View>
        {largo ? (
          <ScrollView
            style={styles.painelLateral}
            contentContainerStyle={{ padding: spacing.base, gap: spacing.base }}>
            <ResumoDasContas resumo={resumoLista} />
            {selecionado ? (
              <DetalheDaConta
                lancamento={selecionado}
                hojeIso={hojeIso}
                onMarcarPago={() => marcarPago(db, selecionado.id, selecionado.pago === 0)}
                onAbrir={() => router.push(`/conta/${selecionado.conta_id}`)}
              />
            ) : null}
          </ScrollView>
        ) : null}
      </View>

      {/* Toast / Banner Desfazer (5 segundos) */}
      {ultimoDesfeito ? (
        <View
          style={[
            styles.desfazerBanner,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.button,
              bottom: spacing.xxl + 40,
              shadowColor: colors.cardShadow,
            },
          ]}>
          <Text
            style={[
              styles.desfazerTexto,
              { color: colors.text, fontFamily: typography.fontFamily.medium },
            ]}>
            Status de pagamento alterado.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Desfazer pagamento"
            onPress={() => desfazerUltimoPago(db)}
            style={styles.desfazerBtn}>
            <Text
              style={[
                styles.desfazerBtnTexto,
                { color: colors.primary, fontFamily: typography.fontFamily.bold },
              ]}>
              DESFAZER
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* FAB "+" */}
      <Fab accessibilityLabel="Adicionar gasto ou conta" onPress={() => setMenuAberto(true)} />

      <MenuAdicionar
        visivel={menuAberto}
        onFechar={() => setMenuAberto(false)}
        onGastoRapido={() => router.push('/gasto-rapido')}
        onNovaConta={() => router.push('/conta/nova')}
        onTextoLivre={() => router.push('/texto-livre' as Href)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  corpo: { flex: 1 },
  corpoLargo: { flex: 1, flexDirection: 'row' },
  colunaCentral: { flex: 1 },
  listaArea: { flex: 1 },
  painelLateral: { width: 380, flexGrow: 0, flexShrink: 0 },
  filtrosRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
    marginBottom: 4,
  },
  filtroPill: {
    borderWidth: 1,
  },
  categoriasScroll: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  categoriaFiltroChip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  secaoCabecalho: {
    marginBottom: 8,
  },
  secaoTexto: {
    fontSize: 13,
    letterSpacing: 0.5,
  },
  desfazerBanner: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderWidth: 1,
    elevation: 5,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    zIndex: 90,
  },
  desfazerTexto: {
    fontSize: 14,
  },
  desfazerBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  desfazerBtnTexto: {
    fontSize: 14,
  },
});
