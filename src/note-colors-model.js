// Deterministic palette with Ukrainian names; no arbitrary CSS accepted.
export const colorFamilies=[
 ['Сірий',['#f8fafc','#e2e8f0','#cbd5e1','#94a3b8','#475569','#1e293b']],
 ['Червоний',['#fee2e2','#fecaca','#fca5a5','#ef4444','#b91c1c','#7f1d1d']],
 ['Помаранчевий',['#ffedd5','#fed7aa','#fdba74','#f97316','#c2410c','#7c2d12']],
 ['Золотистий',['#fef3c7','#fde68a','#fcd34d','#eab308','#a16207','#713f12']],
 ['Лаймовий',['#ecfccb','#d9f99d','#bef264','#84cc16','#4d7c0f','#365314']],
 ['Зелений',['#dcfce7','#bbf7d0','#86efac','#22c55e','#15803d','#14532d']],
 ['Бірюзовий',['#ccfbf1','#99f6e4','#5eead4','#14b8a6','#0f766e','#134e4a']],
 ['Блакитний',['#e0f2fe','#bae6fd','#7dd3fc','#0ea5e9','#0369a1','#0c4a6e']],
 ['Синій',['#dbeafe','#bfdbfe','#93c5fd','#3b82f6','#1d4ed8','#1e3a8a']],
 ['Фіолетовий',['#ede9fe','#ddd6fe','#c4b5fd','#8b5cf6','#6d28d9','#4c1d95']],
 ['Рожевий',['#fce7f3','#fbcfe8','#f9a8d4','#ec4899','#be185d','#831843']],
 ['Коричневий',['#f5e9df','#e7cbb4','#d5a77e','#a86e40','#794a28','#4b2c1b']]
];
export const standardColors=[['Чорний','#000000'],['Білий','#ffffff'],['Червоний','#ff0000'],['Помаранчевий','#ff8000'],['Жовтий','#ffff00'],['Зелений','#008000'],['Бірюзовий','#00b0b0'],['Блакитний','#00bfff'],['Синій','#0000ff'],['Фіолетовий','#800080'],['Рожевий','#ff69b4'],['Коричневий','#804000']];
export const highlightColors=[['Лимонний','#fff59d'],['Медовий','#ffe082'],['Персиковий','#ffccbc'],['Рожевий','#f8bbd0'],['Лавандовий','#e1bee7'],['Блакитний','#b3e5fc'],['Мʼятний','#b2dfdb'],['Салатовий','#dcedc8'],['Сірий','#e2e8f0'],['Кремовий','#fff5d6']];
export const normalizeColor=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s.trim())?s.trim().toLowerCase():null;
export function colorName(c){const h=normalizeColor(c);if(!h)return 'Без кольору';const standard=[...standardColors,...highlightColors].find(x=>x[1]===h);if(standard)return standard[0];for(const [name,values] of colorFamilies){const i=values.indexOf(h);if(i>=0)return name+' · '+['дуже світлий','світлий','мʼякий','насичений','темний','дуже темний'][i];}return 'Власний колір';}
export function contrastInk(c){const h=normalizeColor(c);if(!h)return '#17294a';const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]>.179?'#000000':'#ffffff';}
