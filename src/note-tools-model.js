// Data only; never accept arbitrary CSS or HTML from a saved note.
export const blockPresets=[
 ['definition','Визначення','#edf2ff','#3451c6','left','▤'],
 ['rule','Правило','#fff5d6','#b48724','left','◆'],
 ['example','Приклад','#e8f5ef','#26816b','left','✓'],
 ['formula','Формула','#f1ecfc','#7451b4','full','∑'],
 ['attention','Увага','#fceDEA','#b94e40','left','!'],
 ['tip','Порада','#fff5d6','#b48724','left','✦'],
 ['error','Типова помилка','#fceDEA','#b94e40','left','×'],
 ['task','Завдання','#f0f8fe','#376e9c','full','✎'],
 ['experiment','Експеримент','#e8f5ef','#26816b','full','⚗'],
 ['think','Поміркуй','#f1ecfc','#7451b4','left','?'],
 ['fact','Цікавий факт','#f0f8fe','#376e9c','left','i'],
 ['summary','Підсумок','#edf2ff','#3451c6','left','✓'],
 ['code','Програмний код','#e9edf3','#475569','full','⌘'],
 ['quote','Цитата','#f3f5f8','#64748b','left','❝'],
 ['theorem','Теорема','#f1ecfc','#7451b4','full','∴'],
 ['challenge','Завдання із зірочкою','#fff5d6','#b48724','full','★'],
 ['custom','Власний стиль','#ffffff','#3451c6','full','']
].map(([kind,label,bg,border,edge,icon])=>({kind,label,bg:bg.toLowerCase(),border,edge,icon}));
const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const number=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
export function defaultBlock(kind='rule'){const p=blockPresets.find(x=>x.kind===kind)||blockPresets[0];return {...p,width:2,radius:12,pad:14,line:'solid',heading:p.label,show:true};}
export function readBlock(token){
 if(typeof token!=='string'||token.length>1000)return null;
 try{const b=JSON.parse(token);if(!b||!blockPresets.some(p=>p.kind===b.kind)||!hex(b.bg)||!hex(b.border)||!['full','left','bottom','none'].includes(b.edge)||!['solid','dashed','dotted','double'].includes(b.line)||!number(b.width,1,6)||!number(b.radius,0,24)||!number(b.pad,8,28)||typeof b.heading!=='string'||b.heading.length>80||typeof b.show!=='boolean')return null;
 const {kind,bg,border,edge,line,width,radius,pad,heading,show}=b;return {kind,bg:bg.toLowerCase(),border:border.toLowerCase(),edge,line,width,radius,pad,heading,show};
 }catch{return null;}
}
export function writeBlock(b){return JSON.stringify(readBlock(JSON.stringify(b)));}
export function blockStyle(b){return '--kd-bg:'+b.bg+';--kd-border:'+b.border+';--kd-width:'+b.width+'px;--kd-radius:'+b.radius+'px;--kd-pad:'+b.pad+'px;--kd-line:'+b.line;}
export function blockLabel(b){const p=blockPresets.find(x=>x.kind===b.kind);return b.show&&b.heading.trim()?[p?.icon,b.heading].filter(Boolean).join(' '):'';}
const T=String.raw;
export const formulaTemplates=[
 ['Дроби', [['Звичайний дріб',T`\frac{a}{b}`,T`\frac{#0}{#?}`],['Вкладений дріб',T`\frac{1}{\frac{a}{b}}`,T`\frac{#0}{\frac{#?}{#?}}`],['Ділення',T`a\div b`,T`\div`]]],
 ['Степені та індекси',[['Степінь',T`x^2`,T`#@^{#?}`],['Нижній індекс',T`a_n`,T`#@_{#?}`],['Два індекси',T`x_i^2`,T`#@_{#?}^{#?}`],['Ізотоп',T`{}^{14}_{6}\mathrm C`,T`{}^{#?}_{#?}\mathrm{#?}`]]],
 ['Корені',[['Квадратний корінь',T`\sqrt{x}`,T`\sqrt{#0}`],['Корінь n-го степеня',T`\sqrt[3]{x}`,T`\sqrt[#?]{#0}`]]],
 ['Інтеграли',[['Інтеграл',T`\int f(x)\,dx`,T`\int #0\,dx`],['Визначений інтеграл',T`\int_a^b f(x)\,dx`,T`\int_{#?}^{#?}#0\,dx`],['Подвійний інтеграл',T`\iint_D f\,dS`,T`\iint_{#?}#0\,dS`]]],
 ['Суми та границі',[['Сума',T`\sum_{i=1}^n i`,T`\sum_{#?}^{#?}#0`],['Добуток',T`\prod_{i=1}^n a_i`,T`\prod_{#?}^{#?}#0`],['Границя',T`\lim_{x\to0}f(x)`,T`\lim_{#?\to#?}#0`]]],
 ['Дужки',[['Круглі',T`\left(\frac ab\right)`,T`\left(#0\right)`],['Квадратні',T`\left[\frac ab\right]`,T`\left[#0\right]`],['Модуль',T`\left|x\right|`,T`\left|#0\right|`],['Норма',T`\left\|x\right\|`,T`\left\|#0\right\|`]]],
 ['Функції',[['Синус',T`\sin x`,T`\sin(#0)`],['Косинус',T`\cos x`,T`\cos(#0)`],['Тангенс',T`\tan x`,T`\tan(#0)`],['Логарифм',T`\log_a x`,T`\log_{#?}(#0)`],['Натуральний логарифм',T`\ln x`,T`\ln(#0)`]]],
 ['Вектори',[['Вектор',T`\vec{AB}`,T`\vec{#0}`],['Відрізок',T`\overline{AB}`,T`\overline{#0}`],['Середнє',T`\bar{x}`,T`\bar{#0}`],['Похідна',T`f'(x)`,T`f'(#0)`]]],
 ['Матриці та системи',[['Матриця 2×2',T`\begin{pmatrix}a&b\\c&d\end{pmatrix}`,T`\begin{pmatrix}#?&#?\\#?&#?\end{pmatrix}`],['Матриця 3×3',T`\begin{bmatrix}a&b&c\\d&e&f\\g&h&i\end{bmatrix}`,T`\begin{bmatrix}#?&#?&#?\\#?&#?&#?\\#?&#?&#?\end{bmatrix}`],['Система рівнянь',T`\begin{cases}x+y=5\\x-y=1\end{cases}`,T`\begin{cases}#?\\#?\end{cases}`]]]
];
export const formulaLibrary=[
 ['Математика',[['Корені квадратного рівняння',T`x_{1,2}=\frac{-b\pm\sqrt{b^2-4ac}}{2a}`],['Дискримінант',T`D=b^2-4ac`],['Арифметична прогресія',T`a_n=a_1+(n-1)d`],['Тригонометрична тотожність',T`\sin^2 x+\cos^2 x=1`]]],
 ['Фізика',[['Другий закон Ньютона',T`F=ma`],['Закон Ома',T`I=\frac{U}{R}`],['Кінетична енергія',T`E_k=\frac{mv^2}{2}`],['Густина',T`\rho=\frac{m}{V}`]]],
 ['Хімія',[['Кількість речовини',T`n=\frac{m}{M}`],['Утворення води',T`2\mathrm{H}_2+\mathrm{O}_2\rightarrow2\mathrm{H}_2\mathrm{O}`],['Масова частка',T`\omega=\frac{m_{\text{речовини}}}{m_{\text{розчину}}}\cdot100\%`],['Ізотоп Карбону',T`{}^{14}_{6}\mathrm C`]]],
 ['Інформатика',[['Потужність алфавіту',T`N=2^i`],['Обсяг повідомлення',T`I=K\cdot i`],['Середнє арифметичне',T`\bar{x}=\frac1n\sum_{i=1}^n x_i`],['Двійкова система',T`101_2=1\cdot2^2+0\cdot2^1+1\cdot2^0`]]],
 ['Геометрія',[['Теорема Піфагора',T`a^2+b^2=c^2`],['Площа круга',T`S=\pi r^2`],['Формула Герона',T`S=\sqrt{p(p-a)(p-b)(p-c)}`],['Обʼєм кулі',T`V=\frac43\pi r^3`]]],
 ['Економіка',[['Складні відсотки',T`S=P\left(1+\frac{r}{100}\right)^n`],['Прибуток',T`P=TR-TC`],['Рентабельність витрат',T`R=\frac{P}{C}\cdot100\%`]]]
];
export const symbolGroups=[
 ['Математика','±:плюс-мінус ∓:мінус-плюс ×:множення ÷:ділення ≠:не-дорівнює ≈:приблизно ≡:тотожно ≤:менше-або-дорівнює ≥:більше-або-дорівнює ∞:нескінченність √:корінь ∑:сума ∏:добуток ∫:інтеграл ∂:частинна-похідна ∆:приріст ∝:пропорційність ∈:належить ∉:не-належить ∪:обʼєднання ∩:перетин ⊂:підмножина ⊆:підмножина-або-рівність ∅:порожня-множина ∀:для-всіх ∃:існує ∧:конʼюнкція ∨:дизʼюнкція ¬:заперечення'],
 ['Грецькі літери','α:альфа β:бета γ:гамма δ:дельта ε:епсилон ζ:дзета η:ета θ:тета ι:йота κ:каппа λ:лямбда μ:мю ν:ню ξ:ксі π:пі ρ:ро σ:сигма τ:тау φ:фі χ:хі ψ:псі ω:омега Γ:гамма Δ:дельта Θ:тета Λ:лямбда Ξ:ксі Π:пі Σ:сигма Φ:фі Ψ:псі Ω:омега'],
 ['Стрілки','←:ліворуч →:праворуч ↑:вгору ↓:вниз ↔:двобічна ↕:вгору-вниз ⇒:наслідок ⇐:ліворуч ⇔:еквівалентність ↦:відображення ↗:діагональ ↘:діагональ ↙:діагональ ↖:діагональ ⇌:рівновага ⟶:довга-стрілка ⟵:довга-стрілка'],
 ['Одиниці','°:градус ℃:цельсій ℉:фаренгейт µ:мікро Ω:ом Å:ангстрем ℓ:літр ㎜:міліметр ㎝:сантиметр ㎞:кілометр ㎏:кілограм ㎡:метр-квадратний ㎥:метр-кубічний ‰:проміле %:відсоток'],
 ['Індекси','⁰:верхній-нуль ¹:верхня-одиниця ²:квадрат ³:куб ⁴:верхня-четвірка ⁵:верхня-пʼятірка ⁶:верхня-шістка ⁷:верхня-сімка ⁸:верхня-вісімка ⁹:верхня-девʼятка ⁺:верхній-плюс ⁻:верхній-мінус ⁼:верхня-рівність ₀:нижній-нуль ₁:нижня-одиниця ₂:нижня-двійка ₃:нижня-трійка ₄:нижня-четвірка ₅:нижня-пʼятірка ₆:нижня-шістка ₇:нижня-сімка ₈:нижня-вісімка ₉:нижня-девʼятка ₊:нижній-плюс ₋:нижній-мінус'],
 ['Геометрія','∠:кут ∟:прямий-кут ⊥:перпендикуляр ∥:паралельність △:трикутник □:квадрат ○:коло ◇:ромб ≅:конгруентність ∼:подібність ⌒:дуга π:пі'],
 ['Типографіка','«:лапки »:лапки „:лапки “:лапки ”:лапки ’:апостроф —:тире –:тире …:три-крапки §:параграф №:номер ©:авторське-право ®:зареєстрована-марка ™:торгова-марка †:виноска ‡:подвійна-виноска •:маркер ·:середня-крапка'],
 ['Позначки','✓:галочка ✔:галочка ✕:хрестик ✖:хрестик ★:зірка ☆:зірка ⚑:прапорець ⚠:увага ☐:порожній-прапорець ☑:позначений-прапорець ☒:викреслений-прапорець ●:коло ○:коло ◆:ромб ◇:ромб']
].map(([group,entries])=>[group,entries.split(' ').map(x=>{const [symbol,name]=x.split(':');return {symbol,name:name.replaceAll('-',' '),code:'U+'+symbol.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')};})]);
export function findSymbols(query,group='Усі'){const q=String(query||'').trim().toLowerCase();return symbolGroups.filter(([g])=>group==='Усі'||g===group).flatMap(([,items])=>items).filter(s=>!q||[s.symbol,s.name,s.code,s.code.slice(2)].some(v=>v.toLowerCase().includes(q)));}
