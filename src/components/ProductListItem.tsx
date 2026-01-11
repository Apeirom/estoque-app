import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { Produto } from '../services/storage';

interface Props {
  item: Produto;
  onSell: (item: Produto) => void;
  onDelete: (item: Produto) => void;
}

export function ProductListItem({ item, onSell, onDelete }: Props) {
  const estoqueBaixo = item.quantidade < 5;

  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <Text style={styles.title}>{item.nome}</Text>
        <View style={styles.badges}>
          <View style={styles.sizeBadge}>
            <Text style={styles.sizeText}>{item.tamanho}</Text>
          </View>
          <Text style={[styles.qtdText, { color: estoqueBaixo ? '#dc3545' : '#28a745' }]}>
            {item.quantidade} un.
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={[styles.btn, styles.btnSell]} onPress={() => onSell(item)}>
          <FontAwesome5 name="dollar-sign" size={16} color="#FFF" />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.btn, styles.btnDelete]} onPress={() => onDelete(item)}>
          <MaterialIcons name="delete" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  badges: { flexDirection: 'row', alignItems: 'center' },
  sizeBadge: { backgroundColor: '#e9ecef', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginRight: 10 },
  sizeText: { fontWeight: 'bold', fontSize: 12, color: '#555' },
  qtdText: { fontWeight: 'bold', fontSize: 14 },
  actions: { flexDirection: 'row', gap: 8 },
  btn: { width: 35, height: 35, justifyContent: 'center', alignItems: 'center', borderRadius: 4 },
  btnSell: { backgroundColor: '#28a745' },
  btnDelete: { backgroundColor: '#dc3545' },
});