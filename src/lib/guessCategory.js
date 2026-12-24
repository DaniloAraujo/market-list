import { normalizeName } from '@/lib/quickAdd';

const KEYWORDS = {
  hortifruti:
    'abacate,abacaxi,abobora,abobrinha,acelga,agriao,alecrim,alface,alho,alho poro,ameixa,amora,banana,batata,batata doce,berinjela,beterraba,brocolis,caqui,cebola,cebolinha,cenoura,cheiro verde,chuchu,coentro,cogumelo,couve,couve flor,espinafre,fruta,gengibre,goiaba,hortela,inhame,jilo,kiwi,laranja,legumes,limao,maca,mamao,mandioca,mandioquinha,manga,manjericao,maracuja,melancia,melao,mexerica,milho verde,morango,nabo,pepino,pera,pessego,pimenta,pimentao,quiabo,rabanete,repolho,rucula,salsinha,tangerina,tomate,tomate cereja,uva,vagem,verdura',
  acougue:
    'acem,alcatra,almondega,asa de frango,bacon,bife,bisteca,calabresa,camarao,carne,carne moida,contra file,costela,costelinha,coxa,coxao,cupim,file,file mignon,fraldinha,frango,hamburguer,linguica,lombo,maminha,merluza,musculo,patinho,peito de frango,peixe,pernil,picanha,salmao,salsicha,sobrecoxa,tilapia,toucinho',
  alimentos:
    'acucar,achocolatado,adocante,amendoim,amido de milho,arroz,atum,aveia,azeite,azeitona,biscoito,bolacha,cafe,caldo,canjica,catchup,cereal,chocolate,coco ralado,creme de leite,creme cheese,doce de leite,ervilha,extrato de tomate,farinha,farofa,feijao,fermento,fuba,gelatina,geleia,granola,grao de bico,iogurte,ketchup,leite,leite condensado,leite em po,lentilha,macarrao,maionese,manteiga,margarina,massa,mel,milho,milho de pipoca,miojo,molho,molho de tomate,mortadela,mostarda,mucarela,nescau,oleo,oregano,ovo,ovos,pipoca,polvilho,presunto,queijo,ravioli,requeijao,sal,salgadinho,sardinha,shoyu,sorvete,tapioca,tempero,toddy,torrada,trigo,vinagre',
  bebidas:
    'agua,agua de coco,agua mineral,cafe gelado,cerveja,cha,coca,coca cola,energetico,espumante,gin,guarana,isotonico,refrigerante,suco,vinho,vodka,whisky',
  padaria: 'baguete,bisnaguinha,bolo,broa,croissant,panetone,pao,pao de forma,pao de queijo,pao frances,rosca,sonho,torta',
  limpeza:
    'agua sanitaria,alcool,alvejante,amaciante,balde,cera,desengordurante,desinfetante,detergente,esponja,flanela,inseticida,la de aco,limpa vidro,limpador,lustra moveis,multiuso,pano de chao,pano de prato,papel aluminio,papel filme,papel toalha,pedra sanitaria,rodo,sabao,sabao em po,saco de lixo,sacos de lixo,vassoura,veja',
  higiene:
    'absorvente,algodao,aparelho de barbear,condicionador,cotonete,creme dental,desodorante,enxaguante,escova de dente,fio dental,fralda,fraldas,guardanapo,lenco umedecido,papel higienico,pasta de dente,sabonete,shampoo',
  beleza: 'base,batom,creme hidratante,esmalte,acetona,hidratante,maquiagem,perfume,protetor solar,rimel,tinta de cabelo',
  farmacia:
    'analgesico,antialergico,band aid,curativo,dipirona,dorflex,esparadrapo,gaze,ibuprofeno,paracetamol,remedio,soro,termometro,vitamina',
  fitness: 'barra de proteina,creatina,pasta de amendoim,pre treino,whey',
  pet: 'areia de gato,areia sanitaria,biscoito canino,petisco,racao,sache de gato,tapete higienico',
};

const RULES = Object.entries(KEYWORDS)
  .flatMap(([category, words]) => words.split(',').map((word) => ({ category, word })))
  .sort((a, b) => b.word.length - a.word.length);

const matches = (text, word) => {
  const index = ` ${text} `.search(new RegExp(` ${word}(?:s|es)? `));
  return index < 0 ? null : index;
};

export function guessCategory(name) {
  const text = normalizeName(name).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (text.length < 2) return '';
  let best = null;
  for (const { category, word } of RULES) {
    const index = matches(text, word);
    if (index === null) continue;
    if (!best || index < best.index) best = { category, index };
  }
  return best?.category ?? '';
}

const DISPLAY = [
  'Abacate', 'Abacaxi', 'Alface', 'Alho', 'Banana', 'Batata', 'Brócolis', 'Cebola', 'Cenoura', 'Laranja', 'Limão', 'Maçã', 'Mamão', 'Morango', 'Pepino', 'Tomate', 'Uva',
  'Acém', 'Bacon', 'Carne moída', 'Frango', 'Linguiça', 'Peito de frango', 'Peixe', 'Picanha', 'Salsicha',
  'Açúcar', 'Achocolatado', 'Arroz', 'Atum', 'Aveia', 'Azeite', 'Biscoito', 'Café', 'Chocolate', 'Creme de leite', 'Farinha de trigo', 'Feijão', 'Iogurte', 'Leite', 'Leite condensado', 'Macarrão', 'Maionese', 'Manteiga', 'Margarina', 'Molho de tomate', 'Óleo de soja', 'Ovos', 'Presunto', 'Queijo muçarela', 'Requeijão', 'Sal', 'Vinagre',
  'Água mineral', 'Cerveja', 'Refrigerante', 'Suco', 'Vinho',
  'Bolo', 'Pão de forma', 'Pão de queijo', 'Pão francês',
  'Água sanitária', 'Amaciante', 'Desinfetante', 'Detergente', 'Esponja', 'Papel toalha', 'Sabão em pó', 'Sacos de lixo',
  'Condicionador', 'Creme dental', 'Desodorante', 'Fio dental', 'Fraldas', 'Papel higiênico', 'Sabonete', 'Shampoo',
  'Ração', 'Areia de gato', 'Protetor solar',
];

export const COMMON_PRODUCTS = DISPLAY.map((name) => ({ name, category: guessCategory(name), unit: 'un', count: 0 }));

export function matchSuggestions(query, history, { limit = 6 } = {}) {
  const text = normalizeName(query);
  if (text.length < 2) return [];
  const seen = new Set();
  const found = [];
  for (const entry of [...history, ...COMMON_PRODUCTS]) {
    const key = normalizeName(entry.name);
    if (seen.has(key)) continue;
    const starts = key.startsWith(text);
    if (!starts && !key.includes(` ${text}`)) continue;
    seen.add(key);
    found.push({ ...entry, rank: (starts ? 1000 : 0) + Math.min(entry.count ?? 0, 900) });
  }
  return found.sort((a, b) => b.rank - a.rank || a.name.localeCompare(b.name, 'pt-BR')).slice(0, limit);
}
