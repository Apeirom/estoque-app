import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Produto } from '../services/storage';

interface Props {
  visible: boolean;
  item: Produto | null;
  onClose: () => void;
  onConfirm: (qtd: number) => void;
}

export function SaleModal({ visible, item, onClose, onConfirm }: Props) {
  const [qtdVenda, setQtdVenda] = useState('1');

  // Reseta a quantidade sempre que o modal abre
  useEffect(() => {
    if (visible) setQtdVenda('1');
  }, [visible]);

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>💸 Registrar Venda</Text>
          
          <View style={styles.info}>
            <Text style={styles.text}>Produto: <Text style={styles.bold}>{item?.nome}</Text></Text>
            <Text style={styles.text}>Tamanho: <Text style={styles.bold}>{item?.tamanho}</Text></Text>
          </View>

          <Text style={styles.label}>Qtd Vendida:</Text>
          <TextInput
            style={styles.input}
            value={qtdVenda}
            onChangeText={setQtdVenda}
            keyboardType="numeric"
            autoFocus
          />

          <TouchableOpacity style={styles.btnConfirmar} onPress={() => onConfirm(parseInt(qtdVenda) || 1)}>
            <Text style={styles.btnText}>CONFIRMAR VENDA</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnCancelar} onPress={onClose}>
            <Text style={styles.btnText}>CANCELAR</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  box: { width: '80%', backgroundColor: '#fff', borderRadius: 8, padding: 20, elevation: 10 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 15, color: '#333' },
  info: { backgroundColor: '#f1f1f1', padding: 10, borderRadius: 4, marginBottom: 15 },
  text: { fontSize: 16, marginBottom: 5, color: '#333' },
  bold: { fontWeight: 'bold' },
  label: { fontWeight: 'bold', marginBottom: 5, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 4, padding: 10, fontSize: 18, textAlign: 'center', marginBottom: 15 },
  btnConfirmar: { backgroundColor: '#28a745', padding: 12, borderRadius: 4, alignItems: 'center', marginBottom: 8 },
  btnCancelar: { backgroundColor: '#6c757d', padding: 12, borderRadius: 4, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' }
});