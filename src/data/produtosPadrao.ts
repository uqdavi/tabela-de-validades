export type Produto = { id: string; nome: string; refrigerado: string; congelado: string; selecionado: boolean };
export const tituloPadrao = 'TABELA DE VALIDADES PARA ITENS ABERTOS E/OU PRODUZIDOS';
const linhas: [string, string, string][] = [
  ['ARROZ BRANCO OU DE LEITE','3 dias','-'],
  ['CARNE DE CORDEIRO','5 dias','30 dias'],
  ['BAIÃO DE DOIS','2 dias','-'],
  ['BANANA TIPO COZIDA','3 dias','-'],
  ['BATATA DOCE COZIDA','3 dias','-'],
  ['BOBÓ DE CAMARÃO','1 dia','-'],
  ['BRÓCOLIS','3 dias','30 dias'],
  ['CAMARÃO','3 dias','30 dias'],
  ['DADINHO DE TAPIOCA','2 dias','-'],
  ['ESCONDIDINHO DE CARNE DE SOL','2 dias','-'],
  ['FARINHA DE MANDIOCA','Temperatura Ambiente','30 dias'],
  ["FAROFA D'ÁGUA, CROCANTE E CARIOCA",'2 dias','-'],
  ['FEIJÃO CAIPIRA','3 dias','-'],
  ['FEIJÃO VERDE OU PRETO OU CAIPIRA','3 dias','-'],
  ['FRANGO CROCANTE OU EMPANADO','5 dias','30 dias'],
  ['GELEIA DE MENTA','30 dias','-'],
  ['KETCHUP TRADICIONAL','7 dias','-'],
  ['LEGUMES COZIDOS','3 dias','30 dias'],
  ['MACAXEIRA EMPANADA','2 dias','-'],
  ['MACAXEIRA FRITA','3 dias','30 dias'],
  ['MACAXEIRA COZIDA','3 dias','-'],
  ['MIX DE GRÃOS','15 dias','-'],
  ['MOLHO BRANCO','5 dias','-'],
  ['MOLHO DE MOQUECA','2 dias','-'],
  ['MOLHO DE QUEIJO COALHO','2 dias','-'],
  ['MOLHO DE TOMATE OU TAMARINDO','7 dias','-'],
  ['MOQUEQUINHA DE PEIXE','2 dias','-'],
  ['PAÇOCA','15 dias','-'],
  ['PASTA DE ALHO','7 dias','-'],
  ['PASTEL DE CARNE E DE QUEIJO','3 dias','30 dias'],
  ['PIRÃO DE QUEIJO','2 dias','-'],
  ['PURÊ DE MACAXEIRA','3 dias','-'],
  ['QUEIJO COALHO, MANTEIGA OU MUSSARELA','5 dias','-'],
  ['QUEIJO PARMESÃO RALADO','7 dias','-'],
  ['RAPADURA','Temperatura Ambiente','30 dias'],
  ['SPAGHETTI OU PENNE','3 dias','-'],
  ['TORRADAS ASSADAS','5 dias','-'],
  ['TORTILHA DE OVO','2 dias','-'],
  ['VINAGRETE','2 dias','-'],
];
export function criarCatalogo(): Produto[] {
  return linhas.map(([nome, refrigerado, congelado]) => ({ id: crypto.randomUUID(), nome, refrigerado, congelado, selecionado: false }));
}
export function produtosValidos(value: unknown): value is Produto[] {
  return Array.isArray(value) && value.every(p => p && typeof p.id === 'string' && typeof p.nome === 'string' && typeof p.refrigerado === 'string' && typeof p.congelado === 'string' && typeof p.selecionado === 'boolean') && new Set(value.map(p => p.id)).size === value.length;
}
export const opcoesValidade = ['-', ...Array.from({length: 30}, (_, i) => `${i + 1} ${i === 0 ? 'dia' : 'dias'}`), 'Temperatura Ambiente'];