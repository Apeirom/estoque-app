import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Keyboard } from 'react-native';

const TAMANHOS = ['16', 'PP', 'P', 'M', 'G', 'GG', 'EG', 'EGG', 'XG', 'G1', 'G2', 'G3', 'G4'];

interface Props {
  // Agora recebe preço também
  onAdd: (nome: string, tamanho: string, qtd: number, preco: number) => void;
  // Recebe lista completa de objetos para buscar o preço
  dadosCompletos: { nome: string, preco: number }[]; 
}

export function ProductForm({ onAdd, dadosCompletos }: Props) {
  const [nome, setNome] = useState('');
  const [tamanho, setTamanho] = useState('M');
  const [quantidade, setQuantidade] = useState('1');
  const [preco, setPreco] = useState(''); // Estado do preço
  
  const [sugestoes, setSugestoes] = useState<string[]>([]);
  const [mostrandoSugestoes, setMostrandoSugestoes] = useState(false);

  // Lista única de nomes para o filtro
  const nomesUnicos = Array.from(new Set(dadosCompletos.map(d => d.nome)));

  const handleNomeChange = (text: string) => {
    setNome(text);
    if (text.length > 0) {
      const filtro = nomesUnicos.filter(p => 
        p.toLowerCase().includes(text.toLowerCase()) && p.toLowerCase() !== text.toLowerCase()
      );
      setSugestoes(filtro.slice(0, 3));
      setMostrandoSugestoes(true);
    } else {
      setMostrandoSugestoes(false);
    }
  };

  const selecionarSugestao = (sugestao: string) => {
    setNome(sugestao);
    setMostrandoSugestoes(false);
    Keyboard.dismiss();

    // AUTO-PREENCHER PREÇO
    // Procura se já existe esse produto e qual o preço dele
    const itemExistente = dadosCompletos.find(d => d.nome === sugestao);
    if (itemExistente && itemExistente.preco) {
      setPreco(itemExistente.preco.toString());
    }
  };

  const handleSubmit = () => {
    // Validação simples
    if (!preco) {
        alert("Digite o preço!");
        return;
    }
    
    // Converte vírgula para ponto se o usuário digitar errado
    const precoFormatado = parseFloat(preco.replace(',', '.'));

    onAdd(nome, tamanho, parseInt(quantidade), precoFormatado);
    
    setNome('');
    setQuantidade('1');
    setPreco(''); // Limpa preço
    setMostrandoSugestoes(false);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>➕ Cadastrar / Repor</Text>
      </View>
      
      <View style={styles.body}>
        <Text style={styles.label}>Peça:</Text>
        <View>
          <TextInput
            style={styles.input}
            placeholder="Ex: Camiseta Básica"
            value={nome}
            onChangeText={handleNomeChange}
            onFocus={() => nome.length > 0 && setMostrandoSugestoes(true)}
          />
          
          {mostrandoSugestoes && sugestoes.length > 0 && (
            <View style={styles.autocompleteContainer}>
              {sugestoes.map((sugestao, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.suggestionItem}
                  onPress={() => selecionarSugestao(sugestao)}
                >
                  <Text style={styles.suggestionText}>📝 {sugestao}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Linha com Preço e Tamanho */}
        <View style={{flexDirection: 'row', gap: 10}}>
            <View style={{flex: 1}}>
                <Text style={styles.label}>Valor (R$):</Text>
                <TextInput
                    style={styles.input}
                    value={preco}
                    onChangeText={setPreco}
                    keyboardType="numeric"
                    placeholder="0.00"
                />
            </View>
            <View style={{flex: 1}}>
                <Text style={styles.label}>Qtd:</Text>
                <TextInput
                    style={styles.input}
                    value={quantidade}
                    onChangeText={setQuantidade}
                    keyboardType="numeric"
                    placeholder="1"
                />
            </View>
        </View>

        <Text style={styles.label}>Tamanho:</Text>
        <View style={styles.sizeScrollContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {TAMANHOS.map(t => (
                <TouchableOpacity 
                key={t} 
                style={[styles.sizeOption, tamanho === t && styles.sizeOptionSelected]}
                onPress={() => setTamanho(t)}
                >
                <Text style={[styles.sizeOptionText, tamanho === t && styles.sizeOptionTextSelected]}>
                    {t}
                </Text>
                </TouchableOpacity>
            ))}
            </ScrollView>
        </View>

        <TouchableOpacity style={styles.btnEntrada} onPress={handleSubmit}>
          <Text style={styles.btnText}>SALVAR NO ESTOQUE</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 8, marginBottom: 25, elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 5, borderTopWidth: 5, borderTopColor: '#28a745', overflow: 'visible', zIndex: 10 },
  header: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#f1f1f1' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  body: { padding: 15 },
  label: { fontWeight: 'bold', marginBottom: 5, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 4, padding: 10, marginBottom: 15, fontSize: 16, backgroundColor: '#fff' },
  autocompleteContainer: { position: 'absolute', top: 80, left: 0, right: 0, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 4, zIndex: 999, elevation: 5 },
  suggestionItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  suggestionText: { color: '#555' },
  sizeScrollContainer: { marginBottom: 15, height: 50 },
  sizeOption: { width: 45, height: 45, borderRadius: 25, borderWidth: 1, borderColor: '#ccc', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa', marginRight: 8 },
  sizeOptionSelected: { backgroundColor: '#343a40', borderColor: '#343a40' },
  sizeOptionText: { fontWeight: 'bold', color: '#333', fontSize: 12 },
  sizeOptionTextSelected: { color: '#fff' },
  btnEntrada: { backgroundColor: '#28a745', padding: 12, borderRadius: 4, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});