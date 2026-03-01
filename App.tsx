import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, Alert, Platform, Share, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { FontAwesome5 } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { ProductForm } from './src/components/ProductForm';
import { ProductGroup } from './src/components/ProductGroup';
import { SaleModal } from './src/components/SaleModal';
import { Produto, carregarEstoque, adicionarProduto, realizarVenda, deletarProduto } from './src/services/storage';

// Helper de formatação
const formatMoney = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

// --- NOVA ORDEM DEFINIDA ---
const ORDEM_TAMANHOS = ['16', 'PP', 'P', 'M', 'G', 'GG', 'EG', 'EGG', 'XG', 'G1', 'G2', 'G3', 'G4'];

export default function App() {
  const [estoque, setEstoque] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [itemSelecionado, setItemSelecionado] = useState<Produto | null>(null);

  useEffect(() => {
    atualizarLista();
  }, []);

  const atualizarLista = async () => {
    setLoading(true);
    const dados = await carregarEstoque();
    setEstoque(dados);
    setLoading(false);
  };

  // AGRUPAMENTO
  const gruposDeProdutos = estoque.reduce((acc, item) => {
    if (!acc[item.nome]) acc[item.nome] = [];
    acc[item.nome].push(item);
    return acc;
  }, {} as Record<string, Produto[]>);

  const listaAgrupada = Object.keys(gruposDeProdutos).map(nome => ({
    nome,
    itens: gruposDeProdutos[nome]
  }));

  // CALCULAR VALOR TOTAL DO ESTOQUE
  const valorTotalEstoque = estoque.reduce((acc, item) => {
    return acc + (item.quantidade * (item.preco || 0));
  }, 0);

  // --- LÓGICA DE COMPARTILHAR (COM ORDENAÇÃO) ---
  const compartilharEstoque = async () => {
    if (estoque.length === 0) {
      Alert.alert("Vazio", "Não há nada no estoque.");
      return;
    }

    let texto = "📦 *RELATÓRIO FINANCEIRO DE ESTOQUE*\n";
    texto += `💰 Valor Total: *${formatMoney(valorTotalEstoque)}*\n`;
    texto += `👕 Total Peças: ${estoque.reduce((acc, i) => acc + i.quantidade, 0)}\n\n`;
    texto += "------------------------------\n\n";
    
    listaAgrupada.forEach(grupo => {
      const qtdTotal = grupo.itens.reduce((acc, i) => acc + i.quantidade, 0);
      const precoUnit = grupo.itens[0].preco || 0;
      const valorTotalGrupo = qtdTotal * precoUnit;

      texto += `🔸 *${grupo.nome}*\n`;
      texto += `   Valor: ${formatMoney(valorTotalGrupo)} (${formatMoney(precoUnit)}/un)\n`;
      
      // --- AQUI ESTÁ A MÁGICA DA ORDENAÇÃO ---
      // Cria uma cópia da lista e ordena baseada no índice da lista ORDEM_TAMANHOS
      const itensOrdenados = [...grupo.itens].sort((a, b) => {
        let indexA = ORDEM_TAMANHOS.indexOf(a.tamanho.toUpperCase()); // Garante maiúscula
        let indexB = ORDEM_TAMANHOS.indexOf(b.tamanho.toUpperCase());

        // Se o tamanho não estiver na lista (ex: "U"), joga pro final (999)
        if (indexA === -1) indexA = 999;
        if (indexB === -1) indexB = 999;

        return indexA - indexB;
      });

      const tamanhosTexto = itensOrdenados
        .map(i => `   ▫️ ${i.tamanho}: ${i.quantidade}`)
        .join('\n');
      
      texto += `${tamanhosTexto}\n\n`;
    });

    try {
      await Share.share({ message: texto });
    } catch (error: any) {
      Alert.alert(error.message);
    }
  };

  const handleAdicionar = async (nome: string, tamanho: string, qtd: number, preco: number) => {
    if (!nome.trim()) {
      Alert.alert("Atenção", "Digite o nome da peça.");
      return;
    }
    await adicionarProduto(nome, tamanho, qtd, preco);
    atualizarLista();
    Alert.alert("✅ Sucesso", "Item e valores atualizados!");
  };

  const handleAbrirVenda = (item: Produto) => {
    setItemSelecionado(item);
    setModalVisible(true);
  };

  const handleConfirmarVenda = async (qtd: number) => {
    if (!itemSelecionado) return;
    try {
      const msg = await realizarVenda(itemSelecionado.nome, itemSelecionado.tamanho, qtd);
      setModalVisible(false);
      atualizarLista();
      Alert.alert("💰 Venda", msg);
    } catch (error: any) {
      Alert.alert("Erro", error.message);
    }
  };

  const handleDeletar = async (p: Produto) => {
    Alert.alert(
      "Excluir Item",
      `Deseja apagar ${p.nome}?`,
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Apagar", style: 'destructive',
          onPress: async () => {
            await deletarProduto(p.nome, p.tamanho);
            atualizarLista();
          }
        }
      ]
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <StatusBar style="dark" backgroundColor="#e9ecef" />
        
        <View style={styles.headerContainer}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.headerLabel}>Valor em Estoque</Text>
              <Text style={styles.headerValue}>{formatMoney(valorTotalEstoque)}</Text>
            </View>
            
            <TouchableOpacity style={styles.shareBtn} onPress={compartilharEstoque}>
              <FontAwesome5 name="share-alt" size={18} color="#fff" />
              <Text style={styles.shareBtnText}>Relatório</Text>
            </TouchableOpacity>
          </View>
        </View>

        <FlatList
          data={listaAgrupada}
          keyExtractor={(item) => item.nome}
          renderItem={({ item }) => (
            <ProductGroup 
              nomeProduto={item.nome}
              itens={item.itens}
              onSell={handleAbrirVenda}
              onDelete={handleDeletar}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshing={loading}
          onRefresh={atualizarLista}
          ListHeaderComponent={
            <ProductForm 
              onAdd={handleAdicionar} 
              dadosCompletos={estoque.map(p => ({ nome: p.nome, preco: p.preco || 0 }))}
            />
          }
          ListEmptyComponent={<Text style={styles.emptyText}>Nenhum item no estoque.</Text>}
          removeClippedSubviews={true}
          keyboardShouldPersistTaps="handled"
        />

        <SaleModal 
          visible={modalVisible}
          item={itemSelecionado}
          onClose={() => setModalVisible(false)}
          onConfirm={handleConfirmarVenda}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#e9ecef', paddingTop: Platform.OS === 'android' ? 35 : 0 },
  headerContainer: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLabel: { fontSize: 14, color: '#666', textTransform: 'uppercase' },
  headerValue: { fontSize: 28, fontWeight: 'bold', color: '#28a745' },
  shareBtn: { flexDirection: 'row', backgroundColor: '#007bff', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 25, alignItems: 'center', gap: 8, elevation: 3 },
  shareBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  listContent: { paddingHorizontal: 15, paddingBottom: 50, paddingTop: 15 },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 20 },
});