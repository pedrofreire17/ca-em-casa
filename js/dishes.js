// Catálogo inicial de pratos. Quantidades POR PESSOA (adulto).
// secção = zona do supermercado, usada para ordenar a lista de compras.
// tipo: carne | peixe | vegetariano ; origem: tradicional | outros ; categoria: prato (por defeito) | sopa
const S = { talho: 'Talho', peixe: 'Peixaria', legumes: 'Frutas e legumes', mercearia: 'Mercearia', frio: 'Laticínios e frio', padaria: 'Padaria', congelados: 'Congelados' };

const i = (nome, qtd, unidade, seccao) => ({ nome, qtd, unidade, seccao });

window.PRATOS_BASE = [
  { id: 'bacalhau-bras', nome: 'Bacalhau à Brás', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Bacalhau desfiado', 120, 'g', S.congelados), i('Batata palha', 60, 'g', S.mercearia), i('Ovos', 2, 'un', S.frio), i('Cebola', 0.5, 'un', S.legumes), i('Azeitonas pretas', 20, 'g', S.mercearia), i('Salsa', 0.1, 'molho', S.legumes) ] },
  { id: 'bacalhau-natas', nome: 'Bacalhau com natas', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Bacalhau desfiado', 130, 'g', S.congelados), i('Batata', 200, 'g', S.legumes), i('Natas', 70, 'ml', S.frio), i('Cebola', 0.5, 'un', S.legumes), i('Queijo ralado', 20, 'g', S.frio) ] },
  { id: 'bacalhau-gomes-sa', nome: 'Bacalhau à Gomes de Sá', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Lombo de bacalhau', 180, 'g', S.congelados), i('Batata', 250, 'g', S.legumes), i('Cebola', 1, 'un', S.legumes), i('Ovos', 1, 'un', S.frio), i('Azeitonas pretas', 20, 'g', S.mercearia), i('Azeite', 40, 'ml', S.mercearia) ] },
  { id: 'cozido', nome: 'Cozido à portuguesa', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Carne de vaca para cozer', 150, 'g', S.talho), i('Entrecosto de porco', 120, 'g', S.talho), i('Chouriço', 0.25, 'un', S.talho), i('Farinheira', 0.25, 'un', S.talho), i('Couve lombarda', 0.25, 'un', S.legumes), i('Batata', 200, 'g', S.legumes), i('Cenoura', 1, 'un', S.legumes), i('Arroz', 50, 'g', S.mercearia) ] },
  { id: 'arroz-pato', nome: 'Arroz de pato', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Pato', 0.25, 'un', S.talho), i('Arroz', 90, 'g', S.mercearia), i('Chouriço', 0.25, 'un', S.talho), i('Cebola', 0.5, 'un', S.legumes), i('Bacon', 30, 'g', S.talho) ] },
  { id: 'feijoada', nome: 'Feijoada à transmontana', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Feijão encarnado cozido', 200, 'g', S.mercearia), i('Entremeada', 100, 'g', S.talho), i('Chouriço', 0.25, 'un', S.talho), i('Orelheira', 60, 'g', S.talho), i('Cenoura', 0.5, 'un', S.legumes), i('Couve', 0.15, 'un', S.legumes), i('Arroz', 70, 'g', S.mercearia) ] },
  { id: 'carne-alentejana', nome: 'Carne de porco à alentejana', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Carne de porco em cubos', 180, 'g', S.talho), i('Amêijoa', 150, 'g', S.peixe), i('Batata', 200, 'g', S.legumes), i('Vinho branco', 50, 'ml', S.mercearia), i('Coentros', 0.15, 'molho', S.legumes), i('Alho', 2, 'dente', S.legumes) ] },
  { id: 'polvo-lagareiro', nome: 'Polvo à lagareiro', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Polvo', 300, 'g', S.congelados), i('Batata pequena', 250, 'g', S.legumes), i('Azeite', 60, 'ml', S.mercearia), i('Alho', 3, 'dente', S.legumes), i('Grelos', 100, 'g', S.legumes) ] },
  { id: 'caldeirada', nome: 'Caldeirada de peixe', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Peixe variado', 250, 'g', S.peixe), i('Batata', 200, 'g', S.legumes), i('Tomate', 1, 'un', S.legumes), i('Pimento', 0.5, 'un', S.legumes), i('Cebola', 1, 'un', S.legumes), i('Vinho branco', 50, 'ml', S.mercearia) ] },
  { id: 'sardinhas', nome: 'Sardinhas assadas com salada', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Sardinhas', 4, 'un', S.peixe), i('Batata', 200, 'g', S.legumes), i('Pimento', 0.5, 'un', S.legumes), i('Tomate', 1, 'un', S.legumes), i('Broa', 0.15, 'un', S.padaria) ] },
  { id: 'dourada-grelhada', nome: 'Dourada grelhada com legumes', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Dourada', 1, 'un', S.peixe), i('Batata', 200, 'g', S.legumes), i('Brócolos', 120, 'g', S.legumes), i('Limão', 0.5, 'un', S.legumes) ] },
  { id: 'pescada-cozida', nome: 'Pescada cozida com todos', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Pescada em postas', 200, 'g', S.peixe), i('Batata', 200, 'g', S.legumes), i('Cenoura', 1, 'un', S.legumes), i('Feijão verde', 100, 'g', S.legumes), i('Ovos', 1, 'un', S.frio) ] },
  { id: 'arroz-marisco', nome: 'Arroz de marisco', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Mistura de marisco', 200, 'g', S.congelados), i('Arroz', 90, 'g', S.mercearia), i('Tomate', 1, 'un', S.legumes), i('Cebola', 0.5, 'un', S.legumes), i('Coentros', 0.15, 'molho', S.legumes) ] },
  { id: 'arroz-tamboril', nome: 'Arroz de tamboril', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Tamboril', 200, 'g', S.peixe), i('Camarão', 80, 'g', S.congelados), i('Arroz', 90, 'g', S.mercearia), i('Tomate', 1, 'un', S.legumes), i('Coentros', 0.15, 'molho', S.legumes) ] },
  { id: 'frango-assado', nome: 'Frango assado com batatas', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Frango', 0.33, 'un', S.talho), i('Batata', 250, 'g', S.legumes), i('Alho', 2, 'dente', S.legumes), i('Limão', 0.25, 'un', S.legumes) ] },
  { id: 'bifanas', nome: 'Bifanas à moda de Vendas Novas', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Bifanas de porco', 150, 'g', S.talho), i('Papo-secos', 2, 'un', S.padaria), i('Alho', 2, 'dente', S.legumes), i('Vinho branco', 40, 'ml', S.mercearia) ] },
  { id: 'rojoes', nome: 'Rojões à minhota', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Carne de porco (rojões)', 200, 'g', S.talho), i('Batata', 200, 'g', S.legumes), i('Castanhas', 60, 'g', S.legumes), i('Vinho branco', 50, 'ml', S.mercearia) ] },
  { id: 'bitoque', nome: 'Bitoque', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Bife de vaca', 180, 'g', S.talho), i('Ovos', 1, 'un', S.frio), i('Batata', 200, 'g', S.legumes), i('Arroz', 60, 'g', S.mercearia), i('Alface', 0.2, 'un', S.legumes) ] },
  { id: 'jardineira', nome: 'Jardineira', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Carne de vaca para estufar', 180, 'g', S.talho), i('Batata', 150, 'g', S.legumes), i('Cenoura', 1, 'un', S.legumes), i('Ervilhas', 60, 'g', S.congelados) ] },
  { id: 'empadao', nome: 'Empadão de carne', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Carne picada', 150, 'g', S.talho), i('Batata', 250, 'g', S.legumes), i('Leite', 50, 'ml', S.frio), i('Cebola', 0.5, 'un', S.legumes), i('Queijo ralado', 20, 'g', S.frio) ] },
  { id: 'arroz-frango', nome: 'Arroz de frango', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Frango em pedaços', 200, 'g', S.talho), i('Arroz', 90, 'g', S.mercearia), i('Chouriço', 0.15, 'un', S.talho), i('Cebola', 0.5, 'un', S.legumes) ] },
  { id: 'caldo-verde', nome: 'Caldo verde', origem: 'tradicional', tipo: 'carne', categoria: 'sopa', ingredientes: [
    i('Couve galega cortada', 80, 'g', S.legumes), i('Batata', 150, 'g', S.legumes), i('Chouriço', 0.15, 'un', S.talho), i('Cebola', 0.25, 'un', S.legumes) ] },
  { id: 'sopa-legumes', nome: 'Sopa de legumes', origem: 'tradicional', tipo: 'vegetariano', categoria: 'sopa', ingredientes: [
    i('Batata', 100, 'g', S.legumes), i('Cenoura', 1, 'un', S.legumes), i('Courgette', 0.3, 'un', S.legumes), i('Abóbora', 80, 'g', S.legumes), i('Cebola', 0.25, 'un', S.legumes) ] },
  { id: 'esparguete-bolonhesa', nome: 'Esparguete à bolonhesa', origem: 'outros', tipo: 'carne', ingredientes: [
    i('Esparguete', 100, 'g', S.mercearia), i('Carne picada', 130, 'g', S.talho), i('Polpa de tomate', 100, 'g', S.mercearia), i('Cebola', 0.5, 'un', S.legumes), i('Queijo ralado', 20, 'g', S.frio) ] },
  { id: 'lasanha', nome: 'Lasanha', origem: 'outros', tipo: 'carne', ingredientes: [
    i('Placas de lasanha', 80, 'g', S.mercearia), i('Carne picada', 130, 'g', S.talho), i('Polpa de tomate', 100, 'g', S.mercearia), i('Molho bechamel', 80, 'ml', S.frio), i('Queijo mozzarella', 40, 'g', S.frio) ] },
  { id: 'salmao-forno', nome: 'Salmão no forno com legumes', origem: 'outros', tipo: 'peixe', ingredientes: [
    i('Salmão em postas', 180, 'g', S.peixe), i('Batata doce', 200, 'g', S.legumes), i('Brócolos', 120, 'g', S.legumes), i('Limão', 0.25, 'un', S.legumes) ] },
  { id: 'caril-frango', nome: 'Caril de frango', origem: 'outros', tipo: 'carne', ingredientes: [
    i('Peito de frango', 180, 'g', S.talho), i('Leite de coco', 100, 'ml', S.mercearia), i('Caril em pó', 5, 'g', S.mercearia), i('Arroz basmati', 80, 'g', S.mercearia), i('Cebola', 0.5, 'un', S.legumes) ] },
  { id: 'hamburguer', nome: 'Hambúrguer no prato', origem: 'outros', tipo: 'carne', ingredientes: [
    i('Hambúrguer de vaca', 1, 'un', S.talho), i('Ovos', 1, 'un', S.frio), i('Batata', 200, 'g', S.legumes), i('Alface', 0.2, 'un', S.legumes) ] },
  { id: 'omelete', nome: 'Omelete com salada', origem: 'outros', tipo: 'vegetariano', ingredientes: [
    i('Ovos', 3, 'un', S.frio), i('Cogumelos', 60, 'g', S.legumes), i('Queijo', 30, 'g', S.frio), i('Alface', 0.25, 'un', S.legumes), i('Tomate', 1, 'un', S.legumes) ] },
  { id: 'risotto-cogumelos', nome: 'Risotto de cogumelos', origem: 'outros', tipo: 'vegetariano', ingredientes: [
    i('Arroz carolino', 90, 'g', S.mercearia), i('Cogumelos', 120, 'g', S.legumes), i('Queijo parmesão', 25, 'g', S.frio), i('Cebola', 0.5, 'un', S.legumes), i('Vinho branco', 40, 'ml', S.mercearia) ] },
  { id: 'grao-bacalhau', nome: 'Salada de grão com bacalhau', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Grão-de-bico cozido', 150, 'g', S.mercearia), i('Bacalhau desfiado', 100, 'g', S.congelados), i('Ovos', 1, 'un', S.frio), i('Cebola roxa', 0.25, 'un', S.legumes), i('Salsa', 0.1, 'molho', S.legumes) ] },
  { id: 'sopa-feijao', nome: 'Sopa de feijão', origem: 'tradicional', tipo: 'vegetariano', categoria: 'sopa', ingredientes: [
    i('Feijão encarnado cozido', 80, 'g', S.mercearia), i('Batata', 80, 'g', S.legumes), i('Couve', 0.1, 'un', S.legumes), i('Cenoura', 0.5, 'un', S.legumes), i('Cebola', 0.25, 'un', S.legumes) ] },
  { id: 'creme-abobora', nome: 'Creme de abóbora', origem: 'tradicional', tipo: 'vegetariano', categoria: 'sopa', ingredientes: [
    i('Abóbora', 180, 'g', S.legumes), i('Batata', 60, 'g', S.legumes), i('Cebola', 0.25, 'un', S.legumes), i('Cenoura', 0.5, 'un', S.legumes) ] },
  { id: 'sopa-grao-espinafres', nome: 'Sopa de grão com espinafres', origem: 'tradicional', tipo: 'vegetariano', categoria: 'sopa', ingredientes: [
    i('Grão-de-bico cozido', 80, 'g', S.mercearia), i('Espinafres', 50, 'g', S.legumes), i('Batata', 60, 'g', S.legumes), i('Cebola', 0.25, 'un', S.legumes) ] },
  { id: 'canja', nome: 'Canja de galinha', origem: 'tradicional', tipo: 'carne', categoria: 'sopa', ingredientes: [
    i('Frango em pedaços', 80, 'g', S.talho), i('Massa para sopa', 25, 'g', S.mercearia), i('Cenoura', 0.3, 'un', S.legumes), i('Limão', 0.1, 'un', S.legumes) ] },
  { id: 'creme-cenoura', nome: 'Creme de cenoura', origem: 'outros', tipo: 'vegetariano', categoria: 'sopa', ingredientes: [
    i('Cenoura', 2, 'un', S.legumes), i('Batata', 60, 'g', S.legumes), i('Cebola', 0.25, 'un', S.legumes) ] },
  { id: 'sopa-peixe', nome: 'Sopa de peixe', origem: 'tradicional', tipo: 'peixe', categoria: 'sopa', ingredientes: [
    i('Peixe variado', 80, 'g', S.peixe), i('Tomate', 0.5, 'un', S.legumes), i('Massa para sopa', 20, 'g', S.mercearia), i('Cebola', 0.25, 'un', S.legumes), i('Coentros', 0.1, 'molho', S.legumes) ] },
  // ---- Pratos de costume da família (Pedro, 2026-12-11) ----
  { id: 'coxas-grelhadas', nome: 'Coxas de frango grelhadas com arroz e salada', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Coxas de frango', 300, 'g', S.talho), i('Arroz', 60, 'g', S.mercearia), i('Alface', 0.25, 'un', S.legumes), i('Tomate', 1, 'un', S.legumes), i('Limão', 0.25, 'un', S.legumes), i('Alho', 1, 'dente', S.legumes) ] },
  { id: 'bifes-grelhados', nome: 'Bifes de peru grelhados com legumes', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Bifes de peru', 150, 'g', S.talho), i('Batata', 150, 'g', S.legumes), i('Brócolos', 120, 'g', S.legumes), i('Cenoura', 1, 'un', S.legumes), i('Limão', 0.25, 'un', S.legumes) ] },
  { id: 'peixe-forno', nome: 'Peixe grelhado no forno com batatas e legumes', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Robalo', 1, 'un', S.peixe), i('Batata pequena', 200, 'g', S.legumes), i('Cebola', 0.5, 'un', S.legumes), i('Tomate', 1, 'un', S.legumes), i('Pimento', 0.5, 'un', S.legumes), i('Azeite', 15, 'ml', S.mercearia) ] },
  { id: 'bacalhau-cozido', nome: 'Bacalhau cozido com grão e legumes', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Lombo de bacalhau', 180, 'g', S.congelados), i('Batata', 200, 'g', S.legumes), i('Grão-de-bico cozido', 80, 'g', S.mercearia), i('Ovos', 1, 'un', S.frio), i('Couve', 0.25, 'un', S.legumes), i('Cenoura', 1, 'un', S.legumes), i('Azeite', 15, 'ml', S.mercearia), i('Alho', 1, 'dente', S.legumes) ] },
  { id: 'salmao-grelhado', nome: 'Salmão grelhado com legumes salteados', origem: 'outros', tipo: 'peixe', ingredientes: [
    i('Salmão em postas', 180, 'g', S.peixe), i('Batata doce', 150, 'g', S.legumes), i('Courgette', 0.5, 'un', S.legumes), i('Brócolos', 100, 'g', S.legumes), i('Limão', 0.25, 'un', S.legumes) ] },
  { id: 'pota-estufada', nome: 'Pota estufada com batata', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Pota', 250, 'g', S.peixe), i('Batata', 200, 'g', S.legumes), i('Cebola', 0.5, 'un', S.legumes), i('Tomate', 1, 'un', S.legumes), i('Pimento', 0.5, 'un', S.legumes), i('Vinho branco', 50, 'ml', S.mercearia), i('Alho', 1, 'dente', S.legumes) ] },
  { id: 'entrecosto-forno', nome: 'Entrecosto no forno com batatas', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Entrecosto de porco', 300, 'g', S.talho), i('Batata pequena', 250, 'g', S.legumes), i('Cebola', 0.5, 'un', S.legumes), i('Alho', 2, 'dente', S.legumes), i('Vinho branco', 50, 'ml', S.mercearia), i('Limão', 0.25, 'un', S.legumes) ] },
  { id: 'feijao-frade-atum', nome: 'Feijão-frade com atum e ovo', origem: 'tradicional', tipo: 'peixe', ingredientes: [
    i('Feijão-frade cozido', 150, 'g', S.mercearia), i('Atum em lata', 1, 'un', S.mercearia), i('Ovos', 1, 'un', S.frio), i('Cebola roxa', 0.25, 'un', S.legumes), i('Salsa', 0.1, 'molho', S.legumes), i('Azeite', 15, 'ml', S.mercearia) ] },
  { id: 'peru-assado', nome: 'Peru assado com batatas', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Perna de peru', 300, 'g', S.talho), i('Batata pequena', 250, 'g', S.legumes), i('Cebola', 0.5, 'un', S.legumes), i('Alho', 2, 'dente', S.legumes), i('Vinho branco', 50, 'ml', S.mercearia), i('Azeite', 15, 'ml', S.mercearia) ] },
  { id: 'vitela-assada', nome: 'Vitela assada com batatas', origem: 'tradicional', tipo: 'carne', ingredientes: [
    i('Vitela para assar', 250, 'g', S.talho), i('Batata pequena', 250, 'g', S.legumes), i('Cebola', 0.5, 'un', S.legumes), i('Alho', 2, 'dente', S.legumes), i('Vinho branco', 50, 'ml', S.mercearia), i('Azeite', 15, 'ml', S.mercearia) ] },
];

window.SECCOES = Object.values(S);

// ---- Metadados por prato: época (meses 1-12), tempo (min), bom para marmita, cores da imagem ----
const META = {
  'bacalhau-bras':        { epoca: [], tempo: 30, marmita: false, cor: ['#d8a347', '#5a3413'] },
  'bacalhau-natas':       { epoca: [12], tempo: 45, marmita: true, cor: ['#c98a3a', '#5a3413'] },
  'bacalhau-gomes-sa':    { epoca: [12], tempo: 50, marmita: false, cor: ['#b9853a', '#4a2c10'] },
  'cozido':               { epoca: [11, 12, 1, 2], tempo: 150, marmita: true, cor: ['#8d3b2b', '#3a1410'] },
  'arroz-pato':           { epoca: [11, 12, 1], tempo: 90, marmita: true, cor: ['#a8622c', '#40210d'] },
  'feijoada':             { epoca: [11, 12, 1, 2], tempo: 120, marmita: true, cor: ['#7a2a22', '#2c0e0b'] },
  'carne-alentejana':     { epoca: [], tempo: 60, marmita: false, cor: ['#9b6a2c', '#3a230b'] },
  'polvo-lagareiro':      { epoca: [12], tempo: 70, marmita: false, cor: ['#6a3a6e', '#24122a'] },
  'caldeirada':           { epoca: [], tempo: 60, marmita: false, cor: ['#b4572e', '#3e1a0b'] },
  'sardinhas':            { epoca: [6, 7, 8, 9], tempo: 30, marmita: false, cor: ['#2d6f8f', '#0e2a38'] },
  'dourada-grelhada':     { epoca: [], tempo: 30, marmita: false, cor: ['#3a7f8f', '#10303a'] },
  'pescada-cozida':       { epoca: [], tempo: 30, marmita: false, cor: ['#7f9a6a', '#283620'] },
  'arroz-marisco':        { epoca: [], tempo: 50, marmita: false, cor: ['#c4502e', '#44160a'] },
  'arroz-tamboril':       { epoca: [], tempo: 50, marmita: false, cor: ['#c06a3a', '#40200e'] },
  'frango-assado':        { epoca: [], tempo: 75, marmita: true, cor: ['#b0742a', '#3f230b'] },
  'bifanas':              { epoca: [5, 6, 7, 8, 9], tempo: 25, marmita: false, cor: ['#a0582a', '#38190a'] },
  'rojoes':               { epoca: [10, 11, 12, 1], tempo: 60, marmita: true, cor: ['#8a4a26', '#2e1409'] },
  'bitoque':              { epoca: [], tempo: 25, marmita: false, cor: ['#8c4a2a', '#2e140a'] },
  'jardineira':           { epoca: [10, 11, 12, 1, 2, 3], tempo: 80, marmita: true, cor: ['#8f5a2e', '#30190a'] },
  'empadao':              { epoca: [], tempo: 60, marmita: true, cor: ['#9a5a2e', '#33190a'] },
  'arroz-frango':         { epoca: [], tempo: 45, marmita: true, cor: ['#b88a3a', '#40280e'] },
  'caldo-verde':          { epoca: [10, 11, 12, 1, 2, 3], tempo: 35, marmita: true, cor: ['#3d6b2e', '#142812'] },
  'sopa-legumes':         { epoca: [], tempo: 40, marmita: true, cor: ['#c2702a', '#3e1f08'] },
  'esparguete-bolonhesa': { epoca: [], tempo: 35, marmita: true, cor: ['#b0402a', '#3a120a'] },
  'lasanha':              { epoca: [], tempo: 75, marmita: true, cor: ['#b4502a', '#3c160a'] },
  'salmao-forno':         { epoca: [], tempo: 35, marmita: false, cor: ['#d16a4a', '#4a1d12'] },
  'caril-frango':         { epoca: [], tempo: 40, marmita: true, cor: ['#c9952a', '#47300a'] },
  'hamburguer':           { epoca: [], tempo: 25, marmita: false, cor: ['#7a3e22', '#2a1208'] },
  'omelete':              { epoca: [], tempo: 15, marmita: false, cor: ['#d6b13a', '#4a3a0a'] },
  'risotto-cogumelos':    { epoca: [10, 11], tempo: 40, marmita: false, cor: ['#8f7a5a', '#2e261a'] },
  'sopa-feijao':          { epoca: [10, 11, 12, 1, 2, 3], tempo: 45, marmita: true, cor: ['#7a2a22', '#2c0e0b'] },
  'creme-abobora':        { epoca: [9, 10, 11, 12], tempo: 35, marmita: true, cor: ['#e08a2a', '#4a2508'] },
  'sopa-grao-espinafres': { epoca: [], tempo: 35, marmita: true, cor: ['#4f7a2e', '#1a2a10'] },
  'canja':                { epoca: [11, 12, 1, 2], tempo: 50, marmita: true, cor: ['#d6b13a', '#4a3a0a'] },
  'creme-cenoura':        { epoca: [], tempo: 30, marmita: true, cor: ['#e0702a', '#4a2008'] },
  'sopa-peixe':           { epoca: [], tempo: 50, marmita: true, cor: ['#b4572e', '#3e1a0b'] },
  'coxas-grelhadas':      { epoca: [], tempo: 40, marmita: true, cor: ['#c08a3a', '#3f2a0e'] },
  'bifes-grelhados':      { epoca: [], tempo: 25, marmita: true, cor: ['#a87a4a', '#38260f'] },
  'peixe-forno':          { epoca: [], tempo: 45, marmita: false, cor: ['#4a8a9a', '#123038'] },
  'bacalhau-cozido':      { epoca: [12], tempo: 40, marmita: false, cor: ['#c9b07a', '#4a3a1a'] },
  'salmao-grelhado':      { epoca: [], tempo: 25, marmita: false, cor: ['#e07a5a', '#4a1d12'] },
  'pota-estufada':        { epoca: [], tempo: 50, marmita: true, cor: ['#b4603a', '#3e1a0b'] },
  'entrecosto-forno':     { epoca: [], tempo: 80, marmita: true, cor: ['#9a4a26', '#331409'] },
  'feijao-frade-atum':    { epoca: [5, 6, 7, 8, 9], tempo: 20, marmita: true, cor: ['#8a9a5a', '#2a3018'] },
  'peru-assado':          { epoca: [], tempo: 100, marmita: true, cor: ['#b8803a', '#40280e'] },
  'vitela-assada':        { epoca: [], tempo: 120, marmita: true, cor: ['#8f4a2a', '#30140a'] },
  'grao-bacalhau':        { epoca: [5, 6, 7, 8, 9], tempo: 20, marmita: true, cor: ['#a89a5a', '#36301a'] },
};
for (const p of window.PRATOS_BASE) Object.assign(p, META[p.id] || {});

// ---- Hábitos da família ----
// habitual: os pratos que fazem muitas vezes (aparecem mais nas sugestões)
// leve: grelhados, cozidos, forno, saladas (mais saudáveis); pesado: fritos, enchidos, natas
// travessa: faz-se uma travessa e sobra para outra refeição; assado: assado com batatas de domingo
const HABITOS = {
  habitual: ['coxas-grelhadas', 'bifes-grelhados', 'peixe-forno', 'bacalhau-cozido', 'bacalhau-natas', 'jardineira', 'esparguete-bolonhesa', 'sardinhas', 'salmao-grelhado', 'pota-estufada', 'entrecosto-forno', 'arroz-marisco', 'feijao-frade-atum', 'grao-bacalhau', 'omelete', 'frango-assado', 'peru-assado', 'vitela-assada'],
  leve: ['coxas-grelhadas', 'bifes-grelhados', 'peixe-forno', 'bacalhau-cozido', 'salmao-grelhado', 'salmao-forno', 'sardinhas', 'dourada-grelhada', 'pescada-cozida', 'feijao-frade-atum', 'grao-bacalhau', 'omelete', 'polvo-lagareiro', 'pota-estufada', 'caldo-verde', 'sopa-legumes', 'sopa-feijao', 'creme-abobora', 'sopa-grao-espinafres', 'canja', 'creme-cenoura', 'sopa-peixe'],
  pesado: ['cozido', 'feijoada', 'rojoes', 'bifanas', 'hamburguer', 'carne-alentejana', 'arroz-pato', 'lasanha', 'bacalhau-bras', 'bitoque'],
  travessa: ['frango-assado', 'peru-assado', 'vitela-assada', 'entrecosto-forno', 'lasanha', 'empadao', 'bacalhau-natas', 'bacalhau-gomes-sa', 'arroz-pato', 'jardineira'],
  assado: ['frango-assado', 'peru-assado', 'vitela-assada', 'entrecosto-forno'],
};
for (const [k, ids] of Object.entries(HABITOS)) for (const p of window.PRATOS_BASE) if (ids.includes(p.id)) p[k] = true;

// ---- Preços médios aproximados (€) por kg, litro ou unidade. Os pais podem corrigir. ----
// [preço, base] em que base: 'kg' (para g), 'l' (para ml), 'un' (para un/dente/molho)
window.PRECOS = {
  'Bacalhau desfiado': [11, 'kg'], 'Lombo de bacalhau': [16, 'kg'], 'Batata': [1.2, 'kg'], 'Batata palha': [6, 'kg'],
  'Batata pequena': [1.6, 'kg'], 'Batata doce': [2, 'kg'], 'Ovos': [0.28, 'un'], 'Cebola': [0.25, 'un'], 'Cebola roxa': [0.3, 'un'],
  'Azeitonas pretas': [6, 'kg'], 'Salsa': [0.8, 'un'], 'Coentros': [0.8, 'un'], 'Natas': [4, 'l'], 'Queijo ralado': [10, 'kg'],
  'Azeite': [8, 'l'], 'Carne de vaca para cozer': [9, 'kg'], 'Entrecosto de porco': [6, 'kg'], 'Chouriço': [3, 'un'],
  'Farinheira': [2.5, 'un'], 'Couve lombarda': [1.5, 'un'], 'Cenoura': [0.15, 'un'], 'Arroz': [1.5, 'kg'], 'Pato': [12, 'un'],
  'Bacon': [10, 'kg'], 'Feijão encarnado cozido': [2.5, 'kg'], 'Entremeada': [6, 'kg'], 'Orelheira': [5, 'kg'], 'Couve': [1.2, 'un'],
  'Carne de porco em cubos': [7, 'kg'], 'Amêijoa': [12, 'kg'], 'Vinho branco': [3, 'l'], 'Alho': [0.1, 'un'], 'Polvo': [14, 'kg'],
  'Grelos': [4, 'kg'], 'Peixe variado': [9, 'kg'], 'Tomate': [0.35, 'un'], 'Pimento': [0.6, 'un'], 'Sardinhas': [0.5, 'un'],
  'Broa': [2.5, 'un'], 'Dourada': [4.5, 'un'], 'Brócolos': [3, 'kg'], 'Limão': [0.3, 'un'], 'Pescada em postas': [9, 'kg'],
  'Feijão verde': [4, 'kg'], 'Mistura de marisco': [9, 'kg'], 'Tamboril': [16, 'kg'], 'Camarão': [12, 'kg'], 'Frango': [7, 'un'],
  'Bifanas de porco': [7, 'kg'], 'Papo-secos': [0.15, 'un'], 'Carne de porco (rojões)': [6.5, 'kg'], 'Castanhas': [6, 'kg'],
  'Bife de vaca': [15, 'kg'], 'Alface': [0.9, 'un'], 'Carne de vaca para estufar': [10, 'kg'], 'Ervilhas': [3, 'kg'],
  'Carne picada': [8, 'kg'], 'Leite': [0.9, 'l'], 'Frango em pedaços': [5, 'kg'], 'Couve galega cortada': [5, 'kg'],
  'Courgette': [0.7, 'un'], 'Abóbora': [1.8, 'kg'], 'Esparguete': [1.5, 'kg'], 'Polpa de tomate': [2, 'kg'], 'Placas de lasanha': [4, 'kg'],
  'Molho bechamel': [4, 'l'], 'Queijo mozzarella': [9, 'kg'], 'Salmão em postas': [18, 'kg'], 'Peito de frango': [8, 'kg'],
  'Leite de coco': [4, 'l'], 'Caril em pó': [20, 'kg'], 'Arroz basmati': [3, 'kg'], 'Hambúrguer de vaca': [1.2, 'un'],
  'Cogumelos': [6, 'kg'], 'Queijo': [9, 'kg'], 'Arroz carolino': [1.8, 'kg'], 'Queijo parmesão': [22, 'kg'], 'Grão-de-bico cozido': [2.5, 'kg'], 'Coxas de frango': [4.5, 'kg'], 'Bifes de peru': [9, 'kg'], 'Robalo': [5, 'un'], 'Pota': [8, 'kg'],
  'Atum em lata': [1.3, 'un'], 'Feijão-frade cozido': [2.5, 'kg'], 'Perna de peru': [6, 'kg'], 'Vitela para assar': [14, 'kg'], 'Espinafres': [6, 'kg'], 'Massa para sopa': [1.6, 'kg'],
};

// Custo de um ingrediente para uma dada quantidade. Desconhecido = 0.
window.custoIngrediente = function (ing, mult = 1) {
  const p = window.PRECOS[ing.nome];
  if (!p) return 0;
  const q = (+ing.qtd || 0) * mult;
  const [preco, base] = p;
  if (base === 'kg') return ing.unidade === 'kg' ? q * preco : ing.unidade === 'g' ? q / 1000 * preco : 0;
  if (base === 'l') return ing.unidade === 'l' ? q * preco : ing.unidade === 'ml' ? q / 1000 * preco : 0;
  return ['un', 'dente', 'molho'].includes(ing.unidade) ? q * preco : 0;
};
window.custoPorPessoa = p => p.ingredientes.reduce((s, i) => s + window.custoIngrediente(i), 0);

// ---- Calorias aproximadas: [kcal, base] em que base '100' = por 100 g ou 100 ml, 'un' = por unidade (parte comestível). ----
// Valores médios de tabelas de composição de alimentos (cru, salvo indicação). Servem para ter uma ideia, não são exatos.
window.KCAL = {
  'Bacalhau desfiado': [80, '100'], 'Lombo de bacalhau': [80, '100'], 'Batata palha': [540, '100'], 'Ovos': [75, 'un'],
  'Cebola': [40, 'un'], 'Cebola roxa': [40, 'un'], 'Azeitonas pretas': [150, '100'], 'Salsa': [10, 'un'], 'Coentros': [8, 'un'],
  'Batata': [80, '100'], 'Batata pequena': [80, '100'], 'Batata doce': [86, '100'], 'Natas': [300, '100'], 'Queijo ralado': [400, '100'],
  'Azeite': [880, '100'], 'Carne de vaca para cozer': [200, '100'], 'Entrecosto de porco': [280, '100'], 'Chouriço': [350, 'un'],
  'Farinheira': [400, 'un'], 'Couve lombarda': [200, 'un'], 'Couve': [150, 'un'], 'Cenoura': [25, 'un'], 'Arroz': [355, '100'],
  'Arroz basmati': [355, '100'], 'Arroz carolino': [355, '100'], 'Pato': [2400, 'un'], 'Bacon': [450, '100'],
  'Feijão encarnado cozido': [100, '100'], 'Feijão-frade cozido': [110, '100'], 'Grão-de-bico cozido': [130, '100'],
  'Entremeada': [380, '100'], 'Orelheira': [250, '100'], 'Carne de porco em cubos': [170, '100'], 'Carne de porco (rojões)': [220, '100'],
  'Bifanas de porco': [150, '100'], 'Amêijoa': [30, '100'], 'Vinho branco': [20, '100'], 'Alho': [4, 'un'], 'Polvo': [80, '100'],
  'Grelos': [30, '100'], 'Peixe variado': [100, '100'], 'Tomate': [20, 'un'], 'Pimento': [25, 'un'], 'Sardinhas': [100, 'un'],
  'Broa': [1800, 'un'], 'Dourada': [250, 'un'], 'Robalo': [250, 'un'], 'Brócolos': [34, '100'], 'Limão': [15, 'un'],
  'Pescada em postas': [75, '100'], 'Feijão verde': [30, '100'], 'Mistura de marisco': [80, '100'], 'Tamboril': [75, '100'],
  'Camarão': [85, '100'], 'Frango': [1700, 'un'], 'Frango em pedaços': [180, '100'], 'Peito de frango': [110, '100'],
  'Coxas de frango': [190, '100'], 'Bifes de peru': [105, '100'], 'Perna de peru': [150, '100'], 'Papo-secos': [150, 'un'],
  'Castanhas': [190, '100'], 'Bife de vaca': [150, '100'], 'Carne de vaca para estufar': [170, '100'], 'Vitela para assar': [130, '100'],
  'Carne picada': [230, '100'], 'Alface': [60, 'un'], 'Ervilhas': [80, '100'], 'Leite': [47, '100'], 'Couve galega cortada': [35, '100'],
  'Courgette': [35, 'un'], 'Abóbora': [26, '100'], 'Esparguete': [355, '100'], 'Massa para sopa': [355, '100'], 'Placas de lasanha': [355, '100'],
  'Polpa de tomate': [30, '100'], 'Molho bechamel': [130, '100'], 'Queijo mozzarella': [280, '100'], 'Queijo': [350, '100'],
  'Queijo parmesão': [400, '100'], 'Salmão em postas': [200, '100'], 'Leite de coco': [200, '100'], 'Caril em pó': [320, '100'],
  'Hambúrguer de vaca': [250, 'un'], 'Cogumelos': [22, '100'], 'Espinafres': [23, '100'], 'Pota': [80, '100'], 'Atum em lata': [150, 'un'],
};
// Calorias de um ingrediente para uma dada quantidade. Desconhecido = 0.
window.kcalIngrediente = function (ing, mult = 1) {
  const k = window.KCAL[ing.nome];
  if (!k) return 0;
  const q = (+ing.qtd || 0) * mult;
  if (k[1] === '100') return ['g', 'ml'].includes(ing.unidade) ? q / 100 * k[0] : ['kg', 'l'].includes(ing.unidade) ? q * 10 * k[0] : 0;
  return ['un', 'dente', 'molho'].includes(ing.unidade) ? q * k[0] : 0;
};
