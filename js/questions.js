/* QuizMaster question bank + quiz building helpers. */

export const CATEGORIES = [
  { id: 'general', name: 'General Knowledge', monogram: 'GK', blurb: 'Everyday facts, numbers and famous firsts.' },
  { id: 'science', name: 'Science', monogram: 'SC', blurb: 'Space, biology, chemistry and physics.' },
  { id: 'history', name: 'History', monogram: 'HS', blurb: 'Empires, revolutions and turning points.' },
  { id: 'technology', name: 'Technology', monogram: 'TC', blurb: 'Computing, the web and the devices we use.' },
  { id: 'geography', name: 'Geography', monogram: 'GE', blurb: 'Capitals, oceans, mountains and borders.' },
  { id: 'arts', name: 'Arts & Literature', monogram: 'AL', blurb: 'Books, painting, music and the stage.' },
];

export const DIFFICULTIES = ['easy', 'medium', 'hard'];

const raw = [
  /* ---------------- General Knowledge ---------------- */
  { category: 'general', difficulty: 'easy', q: 'How many sides does a hexagon have?', options: ['Five', 'Six', 'Seven', 'Eight'], answer: 1, explanation: 'A hexagon has six straight sides and six corners.' },
  { category: 'general', difficulty: 'easy', q: 'Which colour is a ripe lemon?', options: ['Blue', 'Green', 'Yellow', 'Purple'], answer: 2, explanation: 'A ripe lemon is yellow, thanks to pigments called carotenoids.' },
  { category: 'general', difficulty: 'easy', q: 'How many days are in a leap year?', options: ['364', '365', '366', '367'], answer: 2, explanation: 'A leap year adds one day, 29 February, for a total of 366 days.' },
  { category: 'general', difficulty: 'easy', q: 'How many continents are there on Earth?', options: ['Five', 'Six', 'Seven', 'Eight'], answer: 2, explanation: 'Most schools teach seven continents: Africa, Antarctica, Asia, Europe, North America, Oceania and South America.' },
  { category: 'general', difficulty: 'medium', q: 'How many players from one team are on a football pitch at kick-off?', options: ['Nine', 'Ten', 'Eleven', 'Twelve'], answer: 2, explanation: 'Each team starts with eleven players, including the goalkeeper.' },
  { category: 'general', difficulty: 'medium', q: 'How many strings does a standard guitar have?', options: ['Four', 'Five', 'Six', 'Seven'], answer: 2, explanation: 'A standard guitar has six strings, tuned E A D G B E.' },
  { category: 'general', difficulty: 'medium', q: 'What is the currency of Japan?', options: ['Won', 'Yuan', 'Yen', 'Ringgit'], answer: 2, explanation: 'Japan uses the yen. The won is Korean and the yuan is Chinese.' },
  { category: 'general', difficulty: 'medium', q: 'How many squares are on a standard chessboard?', options: ['36', '49', '64', '81'], answer: 2, explanation: 'A chessboard is an 8 by 8 grid, which gives 64 squares.' },
  { category: 'general', difficulty: 'hard', q: 'What is the only even prime number?', options: ['Zero', 'One', 'Two', 'Four'], answer: 2, explanation: 'Two is prime and even. Every other even number can be divided by two.' },
  { category: 'general', difficulty: 'hard', q: 'How many keys does a standard modern piano have?', options: ['76', '81', '88', '96'], answer: 2, explanation: 'A modern piano has 88 keys: 52 white and 36 black.' },
  { category: 'general', difficulty: 'hard', q: 'How many rings are on the Olympic flag?', options: ['Four', 'Five', 'Six', 'Seven'], answer: 1, explanation: 'Five interlocking rings stand for the five inhabited continents.' },
  { category: 'general', difficulty: 'hard', q: 'How many time zones does Russia have?', options: ['Seven', 'Nine', 'Eleven', 'Thirteen'], answer: 2, explanation: 'Russia spans eleven time zones, more than any other country.' },

  /* ---------------- Science ---------------- */
  { category: 'science', difficulty: 'easy', q: 'At what temperature does pure water freeze?', options: ['-10 °C', '0 °C', '10 °C', '100 °C'], answer: 1, explanation: 'Pure water freezes at 0 °C (32 °F) at normal pressure.' },
  { category: 'science', difficulty: 'easy', q: 'Which planet is closest to the Sun?', options: ['Venus', 'Earth', 'Mercury', 'Mars'], answer: 2, explanation: 'Mercury orbits closest to the Sun, about 58 million km away.' },
  { category: 'science', difficulty: 'easy', q: 'Which gas do plants take in to make food?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], answer: 2, explanation: 'Plants take in carbon dioxide and release oxygen during photosynthesis.' },
  { category: 'science', difficulty: 'easy', q: 'What is the largest organ of the human body?', options: ['Liver', 'Brain', 'Skin', 'Lungs'], answer: 2, explanation: 'The skin is the largest organ. It covers about two square metres in an adult.' },
  { category: 'science', difficulty: 'medium', q: 'What is the chemical symbol for gold?', options: ['Ag', 'Au', 'Gd', 'Go'], answer: 1, explanation: 'Gold uses Au, from the Latin word aurum. Ag is silver.' },
  { category: 'science', difficulty: 'medium', q: 'Which part of a cell is called the powerhouse?', options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Vacuole'], answer: 2, explanation: 'Mitochondria release energy from food in the form of ATP.' },
  { category: 'science', difficulty: 'medium', q: 'Roughly how fast does light travel in a vacuum?', options: ['3,000 km/s', '30,000 km/s', '300,000 km/s', '3,000,000 km/s'], answer: 2, explanation: 'Light travels at about 300,000 kilometres per second.' },
  { category: 'science', difficulty: 'medium', q: 'Which gas makes up most of Earth’s atmosphere?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Argon'], answer: 1, explanation: 'Nitrogen is about 78 percent of the atmosphere. Oxygen is about 21 percent.' },
  { category: 'science', difficulty: 'hard', q: 'What is the SI unit of electrical resistance?', options: ['Volt', 'Ampere', 'Ohm', 'Watt'], answer: 2, explanation: 'Resistance is measured in ohms. One ohm is one volt per ampere.' },
  { category: 'science', difficulty: 'hard', q: 'What is the approximate half-life of carbon-14?', options: ['573 years', '5,730 years', '57,300 years', '573,000 years'], answer: 1, explanation: 'Carbon-14 has a half-life of about 5,730 years, which makes it useful for dating old material.' },
  { category: 'science', difficulty: 'hard', q: 'Which subatomic particle has no electric charge?', options: ['Proton', 'Electron', 'Neutron', 'Photon'], answer: 2, explanation: 'Neutrons have no charge. Protons are positive and electrons are negative.' },
  { category: 'science', difficulty: 'hard', q: 'How many nucleotides code for one amino acid in most organisms?', options: ['One', 'Two', 'Three', 'Four'], answer: 2, explanation: 'Three nucleotides form a codon, and each codon codes for one amino acid.' },

  /* ---------------- History ---------------- */
  { category: 'history', difficulty: 'easy', q: 'Who was the first President of the United States?', options: ['Abraham Lincoln', 'George Washington', 'Thomas Jefferson', 'John Adams'], answer: 1, explanation: 'George Washington served as the first U.S. president from 1789 to 1797.' },
  { category: 'history', difficulty: 'easy', q: 'In which year did World War II end?', options: ['1918', '1939', '1945', '1949'], answer: 2, explanation: 'World War II ended in 1945 after the surrender of Germany and Japan.' },
  { category: 'history', difficulty: 'easy', q: 'Which ancient civilisation built the pyramids at Giza?', options: ['Greeks', 'Romans', 'Egyptians', 'Persians'], answer: 2, explanation: 'The pyramids at Giza were built for Egyptian pharaohs about 4,500 years ago.' },
  { category: 'history', difficulty: 'easy', q: 'Who was the first person to walk on the Moon?', options: ['Buzz Aldrin', 'Yuri Gagarin', 'Neil Armstrong', 'Michael Collins'], answer: 2, explanation: 'Neil Armstrong stepped onto the Moon on 20 July 1969.' },
  { category: 'history', difficulty: 'medium', q: 'In which year was the Magna Carta sealed?', options: ['1066', '1215', '1348', '1492'], answer: 1, explanation: 'King John sealed the Magna Carta at Runnymede in 1215.' },
  { category: 'history', difficulty: 'medium', q: 'Who was the first Roman Emperor?', options: ['Julius Caesar', 'Augustus', 'Nero', 'Marcus Aurelius'], answer: 1, explanation: 'Augustus, born Octavian, became the first Roman Emperor in 27 BC.' },
  { category: 'history', difficulty: 'medium', q: 'Which wall fell in 1989?', options: ['Hadrian’s Wall', 'The Great Wall', 'The Berlin Wall', 'The Western Wall'], answer: 2, explanation: 'The Berlin Wall fell on 9 November 1989, a key step toward German reunification.' },
  { category: 'history', difficulty: 'medium', q: 'In which year did the Titanic sink?', options: ['1905', '1912', '1918', '1923'], answer: 1, explanation: 'The Titanic struck an iceberg and sank on 15 April 1912.' },
  { category: 'history', difficulty: 'hard', q: 'In which year was the Battle of Hastings?', options: ['1066', '1099', '1215', '1314'], answer: 0, explanation: 'The Battle of Hastings took place in 1066, when William of Normandy defeated King Harold.' },
  { category: 'history', difficulty: 'hard', q: 'Who was the last Mughal emperor of India?', options: ['Akbar', 'Aurangzeb', 'Bahadur Shah Zafar', 'Shah Jahan'], answer: 2, explanation: 'Bahadur Shah Zafar was the last Mughal emperor. He was exiled after 1857.' },
  { category: 'history', difficulty: 'hard', q: 'In which year was the Treaty of Versailles signed?', options: ['1914', '1917', '1919', '1921'], answer: 2, explanation: 'The Treaty of Versailles was signed on 28 June 1919, formally ending World War I with Germany.' },
  { category: 'history', difficulty: 'hard', q: 'Suleiman the Magnificent ruled which empire?', options: ['Persian', 'Ottoman', 'Byzantine', 'Mughal'], answer: 1, explanation: 'Suleiman I ruled the Ottoman Empire from 1520 to 1566, its longest reign.' },

  /* ---------------- Technology ---------------- */
  { category: 'technology', difficulty: 'easy', q: 'What does “WWW” stand for?', options: ['World Web Works', 'World Wide Web', 'Wide Web World', 'Web World Wide'], answer: 1, explanation: 'WWW stands for World Wide Web, the linked pages served over the internet.' },
  { category: 'technology', difficulty: 'easy', q: 'Which device is used mainly to type text into a computer?', options: ['Monitor', 'Keyboard', 'Speaker', 'Mouse'], answer: 1, explanation: 'A keyboard is the main input device for typing text.' },
  { category: 'technology', difficulty: 'easy', q: 'What does CPU stand for?', options: ['Computer Power Unit', 'Central Processing Unit', 'Core Program Utility', 'Central Print Unit'], answer: 1, explanation: 'The CPU, or Central Processing Unit, runs the instructions of a program.' },
  { category: 'technology', difficulty: 'easy', q: 'Which of these is an image file extension?', options: ['.mp3', '.docx', '.jpg', '.exe'], answer: 2, explanation: '.jpg is an image format. .mp3 is audio and .exe is a program file.' },
  { category: 'technology', difficulty: 'medium', q: 'Who is credited with inventing the World Wide Web?', options: ['Bill Gates', 'Tim Berners-Lee', 'Steve Jobs', 'Vint Cerf'], answer: 1, explanation: 'Tim Berners-Lee invented the web at CERN and published the first site in 1991.' },
  { category: 'technology', difficulty: 'medium', q: 'What does HTML stand for?', options: ['HyperText Markup Language', 'High Tech Modern Language', 'Hyperlink Text Machine Language', 'Home Tool Markup Language'], answer: 0, explanation: 'HTML means HyperText Markup Language. It gives web pages their structure.' },
  { category: 'technology', difficulty: 'medium', q: 'Which company develops Windows?', options: ['Apple', 'IBM', 'Microsoft', 'Google'], answer: 2, explanation: 'Microsoft develops Windows. Apple makes macOS and Google makes Android.' },
  { category: 'technology', difficulty: 'medium', q: 'What does “RAM” stand for?', options: ['Read Access Memory', 'Random Access Memory', 'Rapid Access Module', 'Runtime Access Memory'], answer: 1, explanation: 'RAM is Random Access Memory. It is fast, short-term working memory.' },
  { category: 'technology', difficulty: 'hard', q: 'What does the HTTP status code 404 mean?', options: ['Server Error', 'Unauthorised', 'Not Found', 'Moved Permanently'], answer: 2, explanation: '404 means the server cannot find the requested resource.' },
  { category: 'technology', difficulty: 'hard', q: 'Which language runs directly in every web browser?', options: ['Python', 'Java', 'JavaScript', 'C++'], answer: 2, explanation: 'JavaScript is the built-in language of web browsers. Python, Java and C++ need a runtime or a compile step.' },
  { category: 'technology', difficulty: 'hard', q: 'What does SQL stand for?', options: ['Simple Query Logic', 'Structured Query Language', 'System Quality Layer', 'Service Query Link'], answer: 1, explanation: 'SQL means Structured Query Language. It is used to read and change data in relational databases.' },
  { category: 'technology', difficulty: 'hard', q: 'In which year was the first iPhone released?', options: ['2005', '2007', '2009', '2011'], answer: 1, explanation: 'Apple released the first iPhone in 2007. The App Store followed in 2008.' },

  /* ---------------- Geography ---------------- */
  { category: 'geography', difficulty: 'easy', q: 'What is the capital of France?', options: ['Lyon', 'Marseille', 'Paris', 'Nice'], answer: 2, explanation: 'Paris is the capital and largest city of France.' },
  { category: 'geography', difficulty: 'easy', q: 'Which is the largest ocean on Earth?', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], answer: 3, explanation: 'The Pacific Ocean is the largest and deepest ocean.' },
  { category: 'geography', difficulty: 'easy', q: 'On which continent is Egypt?', options: ['Asia', 'Europe', 'Africa', 'South America'], answer: 2, explanation: 'Egypt is mainly in North Africa, with the Sinai Peninsula in Asia.' },
  { category: 'geography', difficulty: 'easy', q: 'Which river flows through Cairo and into the Mediterranean?', options: ['Amazon', 'Nile', 'Danube', 'Ganges'], answer: 1, explanation: 'The Nile flows north through Egypt into the Mediterranean Sea.' },
  { category: 'geography', difficulty: 'medium', q: 'What is the capital of Australia?', options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], answer: 2, explanation: 'Canberra is the capital. Sydney and Melbourne are larger cities.' },
  { category: 'geography', difficulty: 'medium', q: 'Which is the highest mountain above sea level?', options: ['K2', 'Mount Everest', 'Kilimanjaro', 'Denali'], answer: 1, explanation: 'Mount Everest rises 8,849 metres above sea level, the highest point on Earth.' },
  { category: 'geography', difficulty: 'medium', q: 'Which is the largest hot desert in the world?', options: ['Gobi', 'Sahara', 'Mojave', 'Kalahari'], answer: 1, explanation: 'The Sahara is the largest hot desert, covering much of North Africa.' },
  { category: 'geography', difficulty: 'medium', q: 'Which country is shaped like a boot?', options: ['Spain', 'Greece', 'Italy', 'Portugal'], answer: 2, explanation: 'Italy is often called the boot because of its long peninsula.' },
  { category: 'geography', difficulty: 'hard', q: 'What is the capital of Mongolia?', options: ['Astana', 'Ulaanbaatar', 'Bishkek', 'Tashkent'], answer: 1, explanation: 'Ulaanbaatar is the capital and largest city of Mongolia.' },
  { category: 'geography', difficulty: 'hard', q: 'Mount Kilimanjaro is in which country?', options: ['Kenya', 'Tanzania', 'Uganda', 'Ethiopia'], answer: 1, explanation: 'Kilimanjaro stands in north-eastern Tanzania, near the Kenyan border.' },
  { category: 'geography', difficulty: 'hard', q: 'Which strait separates Asia from North America?', options: ['Gibraltar', 'Bering', 'Malacca', 'Hormuz'], answer: 1, explanation: 'The Bering Strait separates Russia from Alaska and links the Pacific and Arctic oceans.' },
  { category: 'geography', difficulty: 'hard', q: 'Which country has the most people?', options: ['China', 'India', 'United States', 'Indonesia'], answer: 1, explanation: 'India passed China in population in 2023 and is now the most populous country.' },

  /* ---------------- Arts & Literature ---------------- */
  { category: 'arts', difficulty: 'easy', q: 'Who wrote the play “Romeo and Juliet”?', options: ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Oscar Wilde'], answer: 1, explanation: 'William Shakespeare wrote Romeo and Juliet in the 1590s.' },
  { category: 'arts', difficulty: 'easy', q: 'Who painted the Mona Lisa?', options: ['Michelangelo', 'Raphael', 'Leonardo da Vinci', 'Vincent van Gogh'], answer: 2, explanation: 'Leonardo da Vinci painted the Mona Lisa in the early 16th century.' },
  { category: 'arts', difficulty: 'easy', q: 'Which colour do you get when you mix blue and yellow paint?', options: ['Orange', 'Green', 'Purple', 'Brown'], answer: 1, explanation: 'Blue and yellow mix to make green. This is a basic rule of colour mixing.' },
  { category: 'arts', difficulty: 'easy', q: 'How many lines does a sonnet have?', options: ['Twelve', 'Fourteen', 'Sixteen', 'Twenty'], answer: 1, explanation: 'A sonnet has fourteen lines, usually in iambic pentameter.' },
  { category: 'arts', difficulty: 'medium', q: 'Who wrote the novel “Nineteen Eighty-Four”?', options: ['Aldous Huxley', 'George Orwell', 'Ray Bradbury', 'H. G. Wells'], answer: 1, explanation: 'George Orwell published Nineteen Eighty-Four in 1949.' },
  { category: 'arts', difficulty: 'medium', q: 'Which painter famously cut off part of his own ear?', options: ['Claude Monet', 'Pablo Picasso', 'Vincent van Gogh', 'Paul Cézanne'], answer: 2, explanation: 'Vincent van Gogh harmed his ear in 1888 during a period of poor mental health.' },
  { category: 'arts', difficulty: 'medium', q: 'Which novel opens with “It is a truth universally acknowledged”?', options: ['Jane Eyre', 'Pride and Prejudice', 'Great Expectations', 'Wuthering Heights'], answer: 1, explanation: 'That famous line opens Jane Austen’s Pride and Prejudice.' },
  { category: 'arts', difficulty: 'medium', q: 'Who composed the Ninth Symphony with “Ode to Joy”?', options: ['Mozart', 'Bach', 'Beethoven', 'Chopin'], answer: 2, explanation: 'Ludwig van Beethoven completed his Ninth Symphony in 1824.' },
  { category: 'arts', difficulty: 'hard', q: 'Who wrote “One Hundred Years of Solitude”?', options: ['Jorge Luis Borges', 'Gabriel García Márquez', 'Pablo Neruda', 'Isabel Allende'], answer: 1, explanation: 'Gabriel García Márquez published the novel in 1967. It is a key work of magical realism.' },
  { category: 'arts', difficulty: 'hard', q: 'Which art movement was Salvador Dalí part of?', options: ['Cubism', 'Surrealism', 'Impressionism', 'Expressionism'], answer: 1, explanation: 'Dalí was a leading Surrealist, known for dreamlike images such as melting clocks.' },
  { category: 'arts', difficulty: 'hard', q: 'Which Shakespeare play features the character Prospero?', options: ['The Tempest', 'Hamlet', 'Macbeth', 'Othello'], answer: 0, explanation: 'Prospero is the exiled duke in The Tempest.' },
  { category: 'arts', difficulty: 'hard', q: 'Who wrote the poem “The Waste Land”?', options: ['W. B. Yeats', 'T. S. Eliot', 'Ezra Pound', 'Robert Frost'], answer: 1, explanation: 'T. S. Eliot published The Waste Land in 1922.' },
];

export const QUESTIONS = raw.map((item, index) => ({
  ...item,
  id: `q${String(index + 1).padStart(3, '0')}`,
}));

const byIdMap = new Map(QUESTIONS.map((q) => [q.id, q]));

export function byId(id) {
  return byIdMap.get(id) || null;
}

export function categoryName(id) {
  return CATEGORIES.find((c) => c.id === id)?.name || 'Mixed topics';
}

export function difficultyLabel(value) {
  if (value === 'mixed') return 'Mixed';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function countsByCategory() {
  const map = {};
  for (const c of CATEGORIES) map[c.id] = { total: 0, easy: 0, medium: 0, hard: 0 };
  for (const q of QUESTIONS) {
    map[q.category].total += 1;
    map[q.category][q.difficulty] += 1;
  }
  return map;
}

/* Seeded PRNG so the daily challenge is the same for everyone on a date. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffle(list, random = Math.random) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Build a quiz. Filter by category and difficulty when possible, then top up
 * from related pools so the requested length is always met when the bank allows.
 */
export function buildQuiz({ length = 15, category = 'all', difficulty = 'mixed', mode = 'standard', day = null } = {}) {
  const random = mode === 'daily' ? mulberry32(hashString(`daily-${day || dateKey()}`)) : Math.random;

  if (mode === 'daily') {
    const daily = shuffle(QUESTIONS, random);
    const picked = [];
    const target = Math.min(length, 10);
    // Two easy, five medium, three hard keeps the daily set balanced.
    for (const level of ['easy', 'medium', 'hard']) {
      const quota = level === 'medium' ? Math.ceil(target / 2) : Math.floor(target / 4);
      picked.push(...daily.filter((q) => q.difficulty === level).slice(0, quota));
    }
    for (const q of daily) {
      if (picked.length >= target) break;
      if (!picked.includes(q)) picked.push(q);
    }
    return shuffle(picked.slice(0, target), random);
  }

  const pool = QUESTIONS.filter((q) => (category === 'all' || q.category === category));
  const matching = pool.filter((q) => difficulty === 'mixed' || q.difficulty === difficulty);
  const picked = shuffle(matching, random);

  if (picked.length < length) {
    const extras = shuffle(pool.filter((q) => !picked.includes(q)), random);
    picked.push(...extras);
  }
  if (picked.length < length) {
    const extras = shuffle(QUESTIONS.filter((q) => !picked.includes(q)), random);
    picked.push(...extras);
  }

  return picked.slice(0, Math.min(length, QUESTIONS.length));
}

export function buildFromIds(ids) {
  return ids.map(byId).filter(Boolean);
}

export function questionOfDay(day = dateKey()) {
  const random = mulberry32(hashString(`qotd-${day}`));
  return QUESTIONS[Math.floor(random() * QUESTIONS.length)];
}

export function secondsForLength(length) {
  const presets = { 5: 300, 10: 600, 15: 900 };
  return presets[length] || Math.max(180, length * 60);
}
