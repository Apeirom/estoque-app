import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, LayoutAnimation, Platform, UIManager } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Produto } from '../services/storage';
import { ProductListItem } from './ProductListItem';

interface Props {
  nomeProduto: string;
  itens: Produto[];
  onSell: (item: Produto) => void;
  onDelete: (item: Produto) => void;
}

const ORDEM_TAMANHOS = ['16', 'PP', 'P', 'M', 'G', 'GG', 'EG', 'EGG', 'XG', 'G1', 'G2', 'G3', 'G4'];;

// Helper para formatar moeda
const formatMoney = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

export function ProductGroup({ nomeProduto, itens, onSell, onDelete }: Props) {
  const [expandido, setExpandido] = useState(false);

  // CÁLCULOS
  const totalPecas = itens.reduce((acc, item) => acc + item.quantidade, 0);
  const precoUnitario = itens.length > 0 ? (itens[0].preco || 0) : 0;
  const valorTotalGrupo = totalPecas * precoUnitario;

  const itensOrdenados = [...itens].sort((a, b) => {
    return ORDEM_TAMANHOS.indexOf(a.tamanho) - ORDEM_TAMANHOS.indexOf(b.tamanho);
  });

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandido(!expandido);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.header} onPress={toggleExpand} activeOpacity={0.7}>
        <View style={styles.headerInfo}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingRight: 10}}>
            <Text style={styles.title}>{nomeProduto}</Text>
            {/* Exibe o total financeiro no canto */}
            <Text style={styles.priceTag}>{formatMoney(valorTotalGrupo)}</Text>
          </View>
          
          <Text style={styles.subtitle}>
            {totalPecas} un. x {formatMoney(precoUnitario)}
          </Text>
        </View>
        <MaterialIcons 
          name={expandido ? "keyboard-arrow-up" : "keyboard-arrow-down"} 
          size={24} 
          color="#666" 
        />
      </TouchableOpacity>

      {expandido && (
        <View style={styles.body}>
          {itensOrdenados.map(item => (
            <ProductListItem 
              key={item.id}
              item={item}
              onSell={onSell}
              onDelete={onDelete}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', borderRadius: 8, marginBottom: 10, overflow: 'hidden', elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  header: { flexDirection: 'row', padding: 15, justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8f9fa', borderLeftWidth: 5, borderLeftColor: '#007bff' },
  headerInfo: { flex: 1 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  priceTag: { fontSize: 16, fontWeight: 'bold', color: '#28a745' }, // Valor em verde
  subtitle: { fontSize: 12, color: '#666', marginTop: 2 },
  body: { padding: 10, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
});