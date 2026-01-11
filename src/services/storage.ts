import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Produto {
  id: string;
  nome: string;
  tamanho: string;
  quantidade: number;
  preco: number; // <--- NOVO CAMPO
}

const STORAGE_KEY = '@estoque_roupas_v2'; // Mudei a versão para evitar conflito com dados antigos sem preço

export const carregarEstoque = async (): Promise<Produto[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error("Erro ao carregar", e);
    return [];
  }
};

const salvarEstoque = async (dados: Produto[]) => {
  try {
    const jsonValue = JSON.stringify(dados);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error("Erro ao salvar", e);
  }
};

// Agora aceita PREÇO
export const adicionarProduto = async (nome: string, tamanho: string, qtd: number, preco: number) => {
  let estoque = await carregarEstoque();
  
  const nomeLimpo = nome.trim();
  const tamanhoLimpo = tamanho.trim();

  // REGRA DE NEGÓCIO: Atualizar o preço de TODOS os itens com esse nome
  // Se eu mudo o preço da Camiseta P, a Camiseta M também muda.
  estoque = estoque.map(p => {
    if (p.nome.toLowerCase() === nomeLimpo.toLowerCase()) {
      return { ...p, preco: preco }; // Atualiza preço antigo
    }
    return p;
  });

  const index = estoque.findIndex(p => p.nome.toLowerCase() === nomeLimpo.toLowerCase() && p.tamanho === tamanhoLimpo);

  if (index !== -1) {
    estoque[index].quantidade += qtd;
    estoque[index].preco = preco; // Garante atualização
  } else {
    const novoProduto: Produto = {
      id: Date.now().toString(),
      nome: nomeLimpo,
      tamanho: tamanhoLimpo,
      quantidade: qtd,
      preco: preco // Salva o preço
    };
    estoque.push(novoProduto);
  }

  await salvarEstoque(estoque);
  return true;
};

export const realizarVenda = async (nome: string, tamanho: string, qtdVenda: number) => {
  const estoque = await carregarEstoque();
  const index = estoque.findIndex(p => p.nome === nome && p.tamanho === tamanho);

  if (index === -1) throw new Error("Produto não encontrado!");
  if (estoque[index].quantidade < qtdVenda) throw new Error(`Estoque insuficiente! Tem: ${estoque[index].quantidade}`);

  estoque[index].quantidade -= qtdVenda;
  await salvarEstoque(estoque);
  return "Venda registrada!";
};

export const deletarProduto = async (nome: string, tamanho: string) => {
  let estoque = await carregarEstoque();
  estoque = estoque.filter(p => !(p.nome === nome && p.tamanho === tamanho));
  await salvarEstoque(estoque);
  return "Item excluído!";
};