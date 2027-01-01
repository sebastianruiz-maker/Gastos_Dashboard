/* ============================================================
   TAXONOMÍA: Grupos y subcategorías
   ============================================================ */
const BASE_GROUPS = {
  MOVILIDAD:  { emoji: '🚗', color: 'var(--g-auto)',       label: 'Movilidad' },
  CASA:       { emoji: '🏠', color: 'var(--g-casa)',       label: 'Casa' },
  SALIR:      { emoji: '🍻', color: 'var(--g-ocio)',       label: 'Salir' },
  COMPRAS:    { emoji: '🛍️', color: 'var(--g-compras)',    label: 'Compras' },
  FINANZAS:   { emoji: '💳', color: 'var(--g-finanzas)',   label: 'Finanzas' },
  OTROS:      { emoji: '📌', color: 'var(--g-salud)',      label: 'Otros' },
  AJUSTES:    { emoji: '↩️', color: 'var(--g-ajustes)',    label: 'Ajustes' }
};
// Grupos de la taxonomía v1: solo se usan si se revierte la migración
const OLD_BASE_GROUPS = {
  CASA:       { emoji: '🏠', color: 'var(--g-casa)',       label: 'Casa' },
  AUTO:       { emoji: '🚗', color: 'var(--g-auto)',       label: 'Auto' },
  COMIDA:     { emoji: '🍔', color: 'var(--g-comida)',     label: 'Comida' },
  OCIO:       { emoji: '🍻', color: 'var(--g-ocio)',       label: 'Ocio' },
  COMPRAS:    { emoji: '🛍️', color: 'var(--g-compras)',    label: 'Compras' },
  TRANSPORTE: { emoji: '🚇', color: 'var(--g-transporte)', label: 'Transporte' },
  SALUD:      { emoji: '💊', color: 'var(--g-salud)',      label: 'Salud' },
  FINANZAS:   { emoji: '💳', color: 'var(--g-finanzas)',   label: 'Finanzas' },
  AJUSTES:    { emoji: '↩️', color: 'var(--g-ajustes)',    label: 'Ajustes' }
};

// Paleta de colores para grupos custom (rotan)
const CUSTOM_GROUP_COLORS = ['#c17e9e', '#7ea6c1', '#9ec17e', '#c1a67e', '#a67ec1', '#7ec1b3', '#c1897e', '#8a9ec1'];

// GROUPS combina los base con los custom del usuario (getter dinámico)
const GROUPS = new Proxy({}, {
  get(_, key) {
    if (BASE_GROUPS[key]) return BASE_GROUPS[key];
    const custom = (typeof state !== 'undefined' && state.customGroups) ? state.customGroups[key] : null;
    return custom || undefined;
  },
  has(_, key) {
    return !!BASE_GROUPS[key] || !!(typeof state !== 'undefined' && state.customGroups && state.customGroups[key]);
  },
  ownKeys() {
    const custom = (typeof state !== 'undefined' && state.customGroups) ? Object.keys(state.customGroups) : [];
    return [...Object.keys(BASE_GROUPS), ...custom];
  },
  getOwnPropertyDescriptor() {
    return { enumerable: true, configurable: true };
  }
});

// GROUP_KEYS ahora es una función que devuelve base + custom
function getGroupKeys() {
  const custom = (typeof state !== 'undefined' && state.customGroups) ? Object.keys(state.customGroups) : [];
  return [...Object.keys(BASE_GROUPS), ...custom];
}
// Compat: GROUP_KEYS como getter
Object.defineProperty(window, 'GROUP_KEYS', { get: getGroupKeys });

const INITIAL_CATEGORIES = {
  MOVILIDAD: ['Bencina', 'Estacionamiento y TAG', 'Uber y transporte', 'Mantención auto'],
  CASA: ['Supermercado', 'Cuentas de la casa', 'Hogar y trámites'],
  SALIR: ['Botillería', 'Comer afuera', 'Salidas y eventos'],
  COMPRAS: ['Ropa', 'Tecnología', 'Otras compras'],
  FINANZAS: ['Deuda internacional', 'Seguros y suscripciones', 'Costos del banco'],
  OTROS: ['Salud', 'Trabajo y estudios'],
  AJUSTES: ['Abono TC', 'Reversa']
};


/* ============================================================
   TAXONOMÍA v2: 18 tipos en 6 grupos (antes 51 subcategorías en 12 grupos)
   ============================================================
   TAX_MAP traduce cada categoría antigua a su tipo nuevo. Es idempotente:
   aplicarlo dos veces da lo mismo, porque ningún nombre nuevo es una clave
   antigua que apunte a otra cosa. migrateTaxonomy() guarda la categoría
   anterior en mv.catPrev para poder revertir con revertTaxonomy(). */
const TAX_VERSION = 2;
const TAX_MAP = {
  "AUTO > Bencina": "MOVILIDAD > Bencina",
  "TRANSPORTE > Estacionamiento": "MOVILIDAD > Estacionamiento y TAG",
  "AUTO > Estacionamiento": "MOVILIDAD > Estacionamiento y TAG",
  "AUTO > TAG": "MOVILIDAD > Estacionamiento y TAG",
  "TRANSPORTE > Uber / Taxi": "MOVILIDAD > Uber y transporte",
  "TRANSPORTE > BIP / Metro": "MOVILIDAD > Uber y transporte",
  "AUTO > Mantención": "MOVILIDAD > Mantención auto",
  "CASA > Supermercado": "CASA > Supermercado",
  "CASA > Servicios": "CASA > Cuentas de la casa",
  "CASA > Arreglos": "CASA > Hogar y trámites",
  "CASA > Decoración": "CASA > Hogar y trámites",
  "CASA > Mascotas": "CASA > Hogar y trámites",
  "CASA > Documentos Personales": "CASA > Hogar y trámites",
  "FINANZAS > Contribuciones": "CASA > Hogar y trámites",
  "OCIO > Botillería": "SALIR > Botillería",
  "COMIDA > Antojos": "SALIR > Comer afuera",
  "COMIDA > Restaurantes": "SALIR > Comer afuera",
  "COMIDA > Comida rápida": "SALIR > Comer afuera",
  "COMIDA > Delivery": "SALIR > Comer afuera",
  "COMIDA > Café / Snacks": "SALIR > Comer afuera",
  "COMIDA > Almuerzo": "SALIR > Comer afuera",
  "COMIDA > Desayuno": "SALIR > Comer afuera",
  "OCIO > Salidas": "SALIR > Salidas y eventos",
  "OCIO > Eventos": "SALIR > Salidas y eventos",
  "OCIO > Deportes": "SALIR > Salidas y eventos",
  "COMPRAS > Ropa": "COMPRAS > Ropa",
  "COMPRAS > Tecnología": "COMPRAS > Tecnología",
  "COMPRAS > Otros": "COMPRAS > Otras compras",
  "COMPRAS > Regalos": "COMPRAS > Otras compras",
  "COMPRAS > Articulos personales": "COMPRAS > Otras compras",
  "COMPRAS > Equipamiento": "COMPRAS > Otras compras",
  "PERSONAL > Peluqueria": "COMPRAS > Otras compras",
  "FINANZAS > Deuda internacional": "FINANZAS > Deuda internacional",
  "AUTO > Seguro": "FINANZAS > Seguros y suscripciones",
  "FINANZAS > Seguros personales": "FINANZAS > Seguros y suscripciones",
  "FINANZAS > Suscripciones": "FINANZAS > Seguros y suscripciones",
  "FINANZAS > Comisión banco": "FINANZAS > Costos del banco",
  "FINANZAS > Intereses": "FINANZAS > Costos del banco",
  "SALUD > Farmacia": "OTROS > Salud",
  "SALUD > Óptica / Dental": "OTROS > Salud",
  "TRABAJO > Eventos": "OTROS > Trabajo y estudios",
  "TRABAJO > Plataformas": "OTROS > Trabajo y estudios",
  "ESTUDIOS > Idiomas": "OTROS > Trabajo y estudios",
  "AUTO > Lavado": "MOVILIDAD > Mantención auto",
  "COMPRAS > Niños": "COMPRAS > Otras compras",
  "OCIO > Cine / Streaming": "SALIR > Salidas y eventos",
  "SALUD > Médico": "OTROS > Salud",
  "SALUD > Seguro de salud": "FINANZAS > Seguros y suscripciones",
  "TRANSPORTE > Otros": "MOVILIDAD > Uber y transporte"
};

// Eje de cada tipo: comp = comprometido, nec = necesario, disc = discrecional
const TYPE_AXIS = {
  "MOVILIDAD > Bencina": "nec",
  "MOVILIDAD > Estacionamiento y TAG": "nec",
  "MOVILIDAD > Uber y transporte": "nec",
  "MOVILIDAD > Mantención auto": "nec",
  "CASA > Supermercado": "nec",
  "CASA > Cuentas de la casa": "comp",
  "CASA > Hogar y trámites": "nec",
  "SALIR > Botillería": "disc",
  "SALIR > Comer afuera": "disc",
  "SALIR > Salidas y eventos": "disc",
  "COMPRAS > Ropa": "disc",
  "COMPRAS > Tecnología": "disc",
  "COMPRAS > Otras compras": "disc",
  "FINANZAS > Deuda internacional": "comp",
  "FINANZAS > Seguros y suscripciones": "comp",
  "FINANZAS > Costos del banco": "comp",
  "OTROS > Salud": "nec",
  "OTROS > Trabajo y estudios": "comp"
};

const mapCat = c => (c && TAX_MAP[c]) ? TAX_MAP[c] : c;

// Migra el estado a la taxonomía v2. Devuelve cuántos movimientos cambiaron
// (0 si ya estaba migrado). No escribe nada: quien llama decide cuándo guardar.
function migrateTaxonomy(s) {
  if (!s || s.taxVersion >= TAX_VERSION) return 0;
  let n = 0;
  Object.values(s.months || {}).forEach(m => (m.movements || []).forEach(mv => {
    const nueva = mapCat(mv.category);
    if (nueva !== mv.category) {
      if (mv.catPrev === undefined) mv.catPrev = mv.category;   // para revertir
      mv.category = nueva; n++;
    }
  }));

  // Respaldo de lo que se reemplaza, para revertTaxonomy()
  s.taxPrev = {
    categories: JSON.parse(JSON.stringify(s.categories || {})),
    customGroups: JSON.parse(JSON.stringify(s.customGroups || {})),
    rules: Object.assign({}, s.rules || {})
  };

  const reglas = {};
  Object.entries(s.rules || {}).forEach(([k, v]) => { reglas[k] = mapCat(v); });
  s.rules = reglas;

  // Categorías: la taxonomía nueva, más cualquier subcategoría propia que el
  // mapa no conozca (hoy no hay ninguna, pero no se pierde si aparece).
  const cats = JSON.parse(JSON.stringify(INITIAL_CATEGORIES));
  const grupos = {};
  Object.entries(s.taxPrev.categories).forEach(([g, subs]) => (subs || []).forEach(sub => {
    const full = g + ' > ' + sub;
    if (g === 'AJUSTES' || TAX_MAP[full]) return;
    (cats[g] = cats[g] || []);
    if (!cats[g].includes(sub)) cats[g].push(sub);
    if (!BASE_GROUPS[g] && s.taxPrev.customGroups[g]) grupos[g] = s.taxPrev.customGroups[g];
  }));
  s.categories = cats;
  s.customGroups = grupos;
  s.taxVersion = TAX_VERSION;
  return n;
}

// Vuelve a las categorías anteriores a la migración.
function revertTaxonomy() {
  if (!state.taxPrev) { toast('No hay una migración que revertir'); return; }
  if (!confirm('¿Volver a las categorías antiguas? Los movimientos que clasificaste después de la migración quedarán en el tipo nuevo.')) return;
  let n = 0;
  Object.values(state.months || {}).forEach(m => (m.movements || []).forEach(mv => {
    if (mv.catPrev !== undefined) { mv.category = mv.catPrev; delete mv.catPrev; n++; }
  }));
  state.categories = state.taxPrev.categories;
  state.customGroups = state.taxPrev.customGroups;
  state.rules = state.taxPrev.rules;
  delete state.taxPrev;
  Object.keys(state.categories).forEach(g => {
    if (!BASE_GROUPS[g] && !state.customGroups[g] && OLD_BASE_GROUPS[g]) state.customGroups[g] = OLD_BASE_GROUPS[g];
  });
  state.taxVersion = 1;
  saveState({ immediate: true });
  renderAll();
  toast(`Categorías antiguas restauradas · ${n} movimientos`);
}

// Eje de un movimiento: comp / nec / disc, 'sd' si no tiene categoría
function axisOf(cat) {
  if (!cat) return 'sd';
  return TYPE_AXIS[cat] || 'disc';
}


/* Mapeo desde categorías legacy del Excel del usuario al nuevo sistema */
const LEGACY_MAP = {
  'ABONO TC':                                'AJUSTES > Abono TC',
  'REVERSA':                                 'AJUSTES > Reversa',
  'AUTO - BENCINA':                          'AUTO > Bencina',
  'AUTO - SEGURO AUTO':                      'AUTO > Seguro',
  'AUTO - TAG':                              'AUTO > TAG',
  'AUTO - LAVADO':                           'AUTO > Lavado',
  'AUTO - MANTENCION':                       'AUTO > Mantención',
  'CASA - ARREGLOS':                         'CASA > Arreglos',
  'CASA - SUPERMERCADO':                     'CASA > Supermercado',
  'CASA - SERVICIOS':                        'CASA > Servicios',
  'COMPRAS - COMIDA':                        'COMIDA > Restaurantes',
  'COMPRAS - NIÑOS':                         'COMPRAS > Niños',
  'COMPRAS - OTROS':                         'COMPRAS > Otros',
  'COMPRAS - REGALOS':                       'COMPRAS > Regalos',
  'COMPRAS - ROPA':                          'COMPRAS > Ropa',
  'DIVERSION Y OCIO - BOTILLERIA':           'OCIO > Botillería',
  'DIVERSION Y OCIO - CANCHA':               'OCIO > Deportes',
  'DIVERSION Y OCIO - EVENTOS':              'OCIO > Eventos',
  'DIVERSION Y OCIO - FUTBOLITO':            'OCIO > Deportes',
  'DIVERSION Y OCIO - MARIHUANA':            'OCIO > Salidas',
  'DIVERSION Y OCIO - SALIDAS':              'OCIO > Salidas',
  'OTROS - BIP':                             'TRANSPORTE > BIP / Metro',
  'OTROS - CHATGPT':                         'FINANZAS > Suscripciones',
  'OTROS - COMISION E INTERESES':            'FINANZAS > Comisión banco',
  'OTROS - CONTRIBUCIONES':                  'FINANZAS > Contribuciones',
  'OTROS - DEUDA INTERNACIONAL':             'FINANZAS > Deuda internacional',
  'OTROS - MELIPLUS':                        'FINANZAS > Suscripciones',
  'OTROS - NOSE':                            'COMPRAS > Otros',
  'OTROS - SEGURO PERSONAL':                 'FINANZAS > Seguros personales',
  'OTROS - SPOTIFY':                         'FINANZAS > Suscripciones',
  'OTROS - UBER':                            'TRANSPORTE > Uber / Taxi',
  'SALUD - MEDICO':                          'SALUD > Médico',
  'SALUD - REMEDIOS E INSUMOS':              'SALUD > Farmacia',
  'SALUD - SEGUROS':                         'SALUD > Seguro de salud'
};

/* ============================================================
   REGLAS INICIALES — comercio → "GRUPO > Subcategoría"
   ============================================================ */
const INITIAL_RULES = {
  // AUTO
  'COPEC':                       'AUTO > Bencina',
  'SHELL':                       'AUTO > Bencina',
  'PETROBRAS':                   'AUTO > Bencina',
  'ENEX':                        'AUTO > Bencina',
  'ARAMCO':                      'AUTO > Bencina',
  'HDI SEGUROS':                 'AUTO > Seguro',

  // TRANSPORTE
  'PAYU *UBER':                  'TRANSPORTE > Uber / Taxi',
  'UBER TRIP':                   'TRANSPORTE > Uber / Taxi',
  'DIDI':                        'TRANSPORTE > Uber / Taxi',
  'CABIFY':                      'TRANSPORTE > Uber / Taxi',
  'METRO':                       'TRANSPORTE > BIP / Metro',
  'HIPODROMO':                   'TRANSPORTE > BIP / Metro',

  // CASA
  'SODIMAC':                     'CASA > Arreglos',
  'EASY':                        'CASA > Arreglos',
  'IMPERIAL':                    'CASA > Arreglos',
  'CONSTRUMART':                 'CASA > Arreglos',
  'FERRETERIA':                  'CASA > Arreglos',
  'AGUAS ANDINAS':               'CASA > Servicios',
  'ENEL':                        'CASA > Servicios',
  'METROGAS':                    'CASA > Servicios',
  'ENTEL':                       'CASA > Servicios',
  'MOVISTAR':                    'CASA > Servicios',
  'WOM':                         'CASA > Servicios',
  'VTR':                         'CASA > Servicios',
  'GTD':                         'CASA > Servicios',
  'JUMBO':                       'CASA > Supermercado',
  'LIDER':                       'CASA > Supermercado',
  'TOTTUS':                      'CASA > Supermercado',
  'UNIMARC':                     'CASA > Supermercado',
  'EKONO':                       'CASA > Supermercado',
  'SANTA ISABEL':                'CASA > Supermercado',
  'CARNICERIA':                  'CASA > Supermercado',
  'PANIFICADORA':                'CASA > Supermercado',
  'PANADERIA':                   'CASA > Supermercado',
  'SUPERMERCADO':                'CASA > Supermercado',

  // COMIDA
  'BURGER KING':                 'COMIDA > Comida rápida',
  'MC DONALDS':                  'COMIDA > Comida rápida',
  'KFC':                         'COMIDA > Comida rápida',
  'STARBUCKS':                   'COMIDA > Café / Snacks',
  'MERPAGO*DUNKIN':              'COMIDA > Café / Snacks',
  'PEDIDOSYA':                   'COMIDA > Delivery',
  'UBER EATS':                   'COMIDA > Delivery',
  'RAPPI':                       'COMIDA > Delivery',
  'SUSHI':                       'COMIDA > Restaurantes',
  'BOMBO BURGER':                'COMIDA > Restaurantes',
  'SUMUP * SUSHI':               'COMIDA > Restaurantes',
  'SUMUP * DULCES':              'COMIDA > Café / Snacks',
  'KAMESH GURKHA':               'COMIDA > Restaurantes',
  'MELT PIZZ':                   'COMIDA > Comida rápida',

  // OCIO
  'LOS ALBOS':                   'OCIO > Botillería',
  'BOTILLERIA':                  'OCIO > Botillería',
  'MERCADOPAGO*LOSALBO':         'OCIO > Botillería',
  'CONFITERIA Y BAZAR':          'OCIO > Botillería',
  'EL REY DE':                   'OCIO > Botillería',
  'PK *DESCORCHACO':             'OCIO > Botillería',
  'TIJUANA':                     'OCIO > Salidas',
  'BOCACALLE':                   'OCIO > Salidas',
  'CAPATAZ CACHAPOAL':           'OCIO > Salidas',
  'BAR EL BOSQUE':               'OCIO > Salidas',
  'CINEMARK':                    'OCIO > Cine / Streaming',
  'CINEHOYTS':                   'OCIO > Cine / Streaming',
  'NETFLIX':                     'OCIO > Cine / Streaming',
  'DISNEY':                      'OCIO > Cine / Streaming',
  'HBO':                         'OCIO > Cine / Streaming',
  'PUNTO TICKET':                'OCIO > Eventos',
  'TICKETMASTER':                'OCIO > Eventos',
  'PASSLINE':                    'OCIO > Eventos',
  'TUU*EL CAMPING':              'OCIO > Deportes',

  // COMPRAS
  'FALABELLA':                   'COMPRAS > Ropa',
  'PARIS':                       'COMPRAS > Ropa',
  'RIPLEY':                      'COMPRAS > Ropa',
  'H&M':                         'COMPRAS > Ropa',
  'ZARA':                        'COMPRAS > Ropa',
  'ADIDAS':                      'COMPRAS > Ropa',
  'NIKE':                        'COMPRAS > Ropa',
  'LIPPI':                       'COMPRAS > Ropa',
  'DECATHLON':                   'COMPRAS > Ropa',
  'HUSH PUPPIES':                'COMPRAS > Ropa',
  'PAYU *ADIDAS':                'COMPRAS > Ropa',
  'MP *LIPPI':                   'COMPRAS > Ropa',
  'DP *FALABELLA':               'COMPRAS > Ropa',
  'MP *MERCADO LIB':             'COMPRAS > Otros',
  'MERCADOPAGO*MERCADO':         'COMPRAS > Otros',
  'HAULMER*JOYERIA':             'COMPRAS > Regalos',

  // SALUD
  'CRUZ VERDE':                  'SALUD > Farmacia',
  'C. VERDE':                    'SALUD > Farmacia',
  'SALCOBRAND':                  'SALUD > Farmacia',
  'AHUMADA':                     'SALUD > Farmacia',
  'AHUM ':                       'SALUD > Farmacia',
  'FARMACIA':                    'SALUD > Farmacia',
  'INTEGRAMEDICA':               'SALUD > Médico',
  'CLINICA':                     'SALUD > Médico',
  'OPTICAS':                     'SALUD > Óptica / Dental',

  // FINANZAS
  'SPOTIFY':                     'FINANZAS > Suscripciones',
  'OPENAI':                      'FINANZAS > Suscripciones',
  'CHATGPT':                     'FINANZAS > Suscripciones',
  'CLAUDE':                      'FINANZAS > Suscripciones',
  'MERPAGO*MELIMAS':             'FINANZAS > Suscripciones',
  'MERPAGO*MELI MAS':            'FINANZAS > Suscripciones',
  'CLARO':                       'CASA > Servicios',
  'COMISION MENSUAL':            'FINANZAS > Comisión banco',
  'IMPUESTO DECRETO LEY':        'FINANZAS > Comisión banco',
  'INTERESES ROTATIVOS':         'FINANZAS > Intereses',
  'BANCHILE SEGUROS':            'FINANZAS > Seguros personales',
  'TRASPASO DEUDA INTERNACIONAL':'FINANZAS > Deuda internacional',

  // AJUSTES
  'PAGO PESOS TEF':              'AJUSTES > Abono TC',
  'PAGO PESOS':                  'AJUSTES > Abono TC',
  'FLOW *B2B WEB SPA':           'AJUSTES > Reversa'
};
// Los dos mapas de arriba se escribieron con la taxonomía v1: se traducen al cargar.
Object.keys(LEGACY_MAP).forEach(k => { LEGACY_MAP[k] = mapCat(LEGACY_MAP[k]); });
Object.keys(INITIAL_RULES).forEach(k => { INITIAL_RULES[k] = mapCat(INITIAL_RULES[k]); });


/* ============================================================
   ESTADO Y PERSISTENCIA
   ============================================================ */
const STORAGE_KEY = 'gastos_dashboard_v2';
const THEME_KEY = 'gastos_dashboard_theme';

const DEFAULT_STATE = {
  months: {},
  rules: {},
  personRules: {},
  categories: {}, // { CASA: ['Supermercado', ...], ... }
  persons: ['SEBA', 'MAMA', 'PAPA', 'OTRO'],
  savings: {
    plan: {
      startDate: null,    // ISO yyyy-mm-dd
      endDate: null,
      usdRate: null
    },
    goals: []  // array of { id, name, owner, instrument, current, monthly, target, active, createdAt }
  },
  version: 2
};

// Metas iniciales basadas en el Excel Plan Ahorro Vivienda del usuario
const INITIAL_SAVINGS_GOALS = [
  { name: 'VIVIENDA',       owner: 'SEBA', instrument: 'RACIONAL',    current: 4781874, monthly: 600000, target: 11381874, active: true },
  { name: 'VACACIONES MOR', owner: 'SEBA', instrument: 'MERCADOPAGO', current: 130218,  monthly: 65000,  target: 845218,   active: true },
  { name: 'VACACIONES FAM', owner: 'OTRO', instrument: 'MERCADOPAGO', current: 120000,  monthly: 120000, target: 1440000,  active: true },
  { name: 'AUTO',           owner: 'SEBA', instrument: 'MERCADOPAGO', current: 531380,  monthly: 25000,  target: 806380,   active: true },
  { name: 'CABROS',         owner: 'SEBA', instrument: 'MERCADOPAGO', current: 200000,  monthly: 40000,  target: 640000,   active: true },
  { name: 'ACCIONES',       owner: 'SEBA', instrument: 'ACCIONES',    current: 2284071, monthly: 0,      target: 2284071,  active: true },
  { name: 'FRACCIONES',     owner: 'SEBA', instrument: 'FRACCIONAL',  current: 700000,  monthly: 0,      target: 700000,   active: true },
  { name: 'LIQUIDO',        owner: 'SEBA', instrument: 'LIQUIDO',     current: 957074,  monthly: 0,      target: 957074,   active: true }
];

const INSTRUMENT_LABELS = {
  LIQUIDO: 'Líquido',
  MERCADOPAGO: 'Mercado Pago',
  RACIONAL: 'Racional / DAP',
  ACCIONES: 'Acciones',
  FRACCIONAL: 'Fracciones',
  INMUEBLE: 'Inmueble',
  OTROS: 'Otros'
};

// ── FIREBASE STATE MANAGEMENT ──────────────────────────────────
function migrateFromV1(s) {
  Object.values(s.months || {}).forEach(m => {
    (m.movements || []).forEach(mv => {
      if (mv.category && !mv.category.includes(' > ')) {
        const mapped = LEGACY_MAP[mv.category];
        if (mapped) mv.category = mapped;
        else mv.category = null;
      }
    });
  });
  s.version = 2;
}

// ═══ SYNC:BEGIN ═══ (tests/sync.test.mjs extrae esta seccion; no quitar el marcador)
let _currentUser = null;
let _saveTimeout = null;
let _saveInFlight = false;
let _savePending = false;
let _applyingRemote = false;
let _unsubs = [];
let _migratedNow = 0;

// ── AMBIENTE ────────────────────────────────────────────────────
// Con ?env=preview la app escribe en una raiz distinta de Firestore, para
// poder probar con datos reales sin tocar los del dashboard de verdad.
const IS_PREVIEW = /[?&]env=preview\b/.test(location.search);
const ROOT = IS_PREVIEW ? 'preview_users' : 'users';

function markPreviewEnv() {
  if (!IS_PREVIEW) return;
  document.title = '[PRUEBA] ' + document.title;
  const b = document.createElement('div');
  b.id = 'previewBanner';
  b.textContent = 'AMBIENTE DE PRUEBA · datos separados de tu dashboard real';
  b.style.cssText = 'position:fixed; top:0; left:0; right:0; z-index:9999;' +
    'background:#b4541f; color:#fff; font-family:var(--mono,monospace); font-size:11px;' +
    'letter-spacing:.05em; text-align:center; padding:5px 8px; pointer-events:none;';
  document.body.appendChild(b);
  document.body.style.paddingTop = '26px';
}

// Esquema de datos en Firestore:
//   users/{uid}                  → { meta: "<json>", schema: 3, updatedAt }
//   users/{uid}/months/{monthId} → { data: "<json>", updatedAt }
// Un doc por mes: el límite de 1 MB de Firestore pasa a aplicar por mes,
// no al historial completo.
const SCHEMA = 3;

// Última versión confirmada en el servidor. Sirve para dos cosas:
//  1) escribir solo lo que cambió
//  2) distinguir nuestros propios writes de los de otro dispositivo
// meta     = lo que creemos que hay en el servidor (para reconocer nuestro eco)
// metaLocal = la serialización local equivalente a ese valor (para el diff)
// Se separan porque normalizeLoadedState() puede completar campos que el otro
// dispositivo no tenía; sin esta distinción cada uno re-escribiría el doc raíz
// al recibir al otro, en ping-pong infinito.
let _written = { meta: null, metaLocal: null, months: {} };

// Todo el estado MENOS los meses
function serializeMeta() {
  const rest = {};
  for (const k of Object.keys(state)) {
    if (k !== 'months') rest[k] = state[k];
  }
  return JSON.stringify(rest);
}

// Fija la forma local actual como línea base del diff, sin escribir nada.
// Se llama tras normalizar un estado recién cargado o llegado de otro equipo.
function syncMetaBaseline() {
  _written.metaLocal = serializeMeta();
}

function monthDocRef(uid, id) {
  const { db, doc } = window._fb;
  return doc(db, ROOT, uid, 'months', id);
}

async function saveState(opts) {
  _dv = null;
  if (!_currentUser || _applyingRemote) return;
  showSaveStatus('saving');
  clearTimeout(_saveTimeout);
  if (opts && opts.immediate) return flushSave();
  _saveTimeout = setTimeout(flushSave, 400);
}

// Escribe SOLO los documentos que cambiaron respecto a _written.
// Un comentario en un gasto de noviembre escribe el doc de noviembre y nada más.
async function flushSave() {
  if (!_currentUser) return;
  if (_saveInFlight) { _savePending = true; return; }
  _saveInFlight = true;
  try {
    const { db, doc, setDoc, deleteDoc } = window._fb;
    const uid = _currentUser.uid;
    const now = new Date().toISOString();
    const ops = [];

    const metaStr = serializeMeta();
    if (metaStr !== _written.metaLocal) {
      ops.push({ kind: 'meta', val: metaStr,
        run: () => setDoc(doc(db, ROOT, uid), { meta: metaStr, schema: SCHEMA, updatedAt: now }) });
    }

    const months = state.months || {};
    for (const id of Object.keys(months)) {
      const str = JSON.stringify(months[id]);
      if (str !== _written.months[id]) {
        ops.push({ kind: 'month', id: id, val: str,
          run: () => setDoc(monthDocRef(uid, id), { data: str, updatedAt: now }) });
      }
    }

    for (const id of Object.keys(_written.months)) {
      if (!months[id]) {
        ops.push({ kind: 'del', id: id, run: () => deleteDoc(monthDocRef(uid, id)) });
      }
    }

    if (!ops.length) { showSaveStatus('saved'); return; }

    // Marcar como escrito ANTES de enviar. Firestore avisa de nuestro propio
    // write por onSnapshot casi al instante, muchas veces antes de que el
    // setDoc resuelva; si _written todavía tuviera el valor viejo, el eco se
    // confundiría con un cambio de otro dispositivo y dispararía un re-render
    // y un re-guardado en bucle.
    const prev = { meta: _written.meta, metaLocal: _written.metaLocal, months: Object.assign({}, _written.months) };
    ops.forEach(o => {
      if (o.kind === 'meta') { _written.meta = o.val; _written.metaLocal = o.val; }
      else if (o.kind === 'month') _written.months[o.id] = o.val;
      else delete _written.months[o.id];
    });

    try {
      await Promise.all(ops.map(o => o.run()));
    } catch (e) {
      _written = prev;   // revertir para que el próximo intento lo reenvíe
      throw e;
    }
    showSaveStatus('saved');
  } catch (e) {
    console.error('Error guardando en Firebase:', e);
    showSaveStatus('error');
    toast('⚠ Error guardando — revisa tu conexión');
  } finally {
    _saveInFlight = false;
    if (_savePending) { _savePending = false; flushSave(); }
  }
}

function showSaveStatus(status) {
  let el = document.getElementById('saveStatus');
  if (!el) {
    el = document.createElement('div');
    el.id = 'saveStatus';
    el.style.cssText = 'position:fixed; bottom:16px; left:16px; z-index:500; font-family:var(--mono); font-size:11px; padding:6px 12px; border-radius:8px; transition:opacity 0.3s; pointer-events:none;';
    document.body.appendChild(el);
  }
  if (status === 'saving') {
    el.textContent = '⏳ Guardando…';
    el.style.background = 'var(--bg-3)';
    el.style.color = 'var(--text-3)';
    el.style.opacity = '1';
  } else if (status === 'saved') {
    el.textContent = '✓ Guardado';
    el.style.background = 'rgba(110,199,154,0.15)';
    el.style.color = 'var(--green)';
    el.style.opacity = '1';
    clearTimeout(el._hideTimer);
    el._hideTimer = setTimeout(() => { el.style.opacity = '0'; }, 1500);
  } else if (status === 'error') {
    el.textContent = '⚠ Error al guardar';
    el.style.background = 'rgba(232,119,102,0.15)';
    el.style.color = 'var(--red)';
    el.style.opacity = '1';
  }
}

// ── CARGA ───────────────────────────────────────────────────────
async function loadStateFromFirebase(uid) {
  const { db, doc, getDoc, collection, getDocs } = window._fb;
  const rootSnap = await getDoc(doc(db, ROOT, uid));
  if (!rootSnap.exists()) return null;   // usuario nuevo → wizard
  const root = rootSnap.data();

  // Formato antiguo: todo el estado en un único campo "state"
  if (root.state && !root.meta) return await migrateToSchema3(uid, root.state);

  if (!root.meta) return null;

  const s = JSON.parse(root.meta);
  s.months = {};
  _written.meta = root.meta;
  _written.months = {};

  const monthsSnap = await getDocs(collection(db, ROOT, uid, 'months'));
  monthsSnap.forEach(d => {
    const raw = d.data().data;
    if (!raw) return;
    try {
      s.months[d.id] = JSON.parse(raw);
      _written.months[d.id] = raw;
    } catch (e) {
      console.error('Mes ilegible, se omite:', d.id, e);
    }
  });
  return s;
}

// ── MIGRACIÓN: documento único → meta + subcolección de meses ───
// Escribe primero los meses y recién al final reemplaza el doc raíz.
// Si se corta a medio camino, volver a entrar repite la operación sin perder nada.
async function migrateToSchema3(uid, legacyJson) {
  const { db, doc, setDoc } = window._fb;
  const s = JSON.parse(legacyJson);
  if (!s.months) s.months = {};
  const now = new Date().toISOString();

  showSaveStatus('saving');

  const ids = Object.keys(s.months);
  const writtenMonths = {};
  for (const id of ids) {
    const str = JSON.stringify(s.months[id]);
    await setDoc(monthDocRef(uid, id), { data: str, updatedAt: now });
    writtenMonths[id] = str;
  }

  const rest = {};
  for (const k of Object.keys(s)) if (k !== 'months') rest[k] = s[k];
  const metaStr = JSON.stringify(rest);
  // setDoc sin merge: deja el doc raíz solo con los campos nuevos y elimina "state"
  await setDoc(doc(db, ROOT, uid), { meta: metaStr, schema: SCHEMA, updatedAt: now, migratedAt: now });

  _written.meta = metaStr;
  _written.metaLocal = metaStr;
  _written.months = writtenMonths;
  _migratedNow = ids.length;
  showSaveStatus('saved');
  console.log('[migración] ' + ids.length + ' mes(es) movidos a ' + ROOT + '/' + uid + '/months');
  return s;
}

// Asegura la forma de state.ui (preferencias de interfaz que viajan con meta)
function ensureUiState() {
  if (!state.ui || typeof state.ui !== 'object' || Array.isArray(state.ui)) state.ui = {};
  if (!Array.isArray(state.ui.selectedMonths)) state.ui.selectedMonths = [];
}

// Normaliza un estado recién cargado (o llegado de otro dispositivo)
function normalizeLoadedState() {
  if (!state.customGroups) state.customGroups = {};
  if (!state.categories || typeof state.categories !== 'object' || Array.isArray(state.categories))
    state.categories = JSON.parse(JSON.stringify(INITIAL_CATEGORIES));
  getGroupKeys().forEach(k => { if (!state.categories[k]) state.categories[k] = [...(INITIAL_CATEGORIES[k] || [])]; });
  if (!state.rules) state.rules = { ...INITIAL_RULES };
  if (!state.personRules) state.personRules = {};
  if (!state.persons || !state.persons.length) state.persons = ['YO', 'OTRO'];
  if (!state.months) state.months = {};
  if (!state.savings) state.savings = { plan: {}, goals: [], payments: {} };
  if (!state.savings.payments) state.savings.payments = {};
  if (!Array.isArray(state.prestamos)) state.prestamos = [];
  if (state.version !== 2) migrateFromV1(state);
  ensureUiState();
}

// ── SYNC EN VIVO ENTRE DISPOSITIVOS ─────────────────────────────
let _remoteRenderTimer = null;

function attachLiveSync(uid) {
  detachLiveSync();
  const { db, doc, collection, onSnapshot } = window._fb;

  // Meta: categorías, reglas, personas, metas de ahorro, configuración
  _unsubs.push(onSnapshot(doc(db, ROOT, uid), snap => {
    if (!snap.exists()) return;
    const metaStr = snap.data().meta;
    if (!metaStr || metaStr === _written.meta) return;   // write propio → ignorar
    let incoming;
    try { incoming = JSON.parse(metaStr); } catch (e) { return; }
    _applyingRemote = true;
    try {
      const months = state.months;
      state = incoming;
      state.months = months;
      normalizeLoadedState();
      _written.meta = metaStr;
      syncMetaBaseline();   // no re-escribir solo por haber normalizado
    } finally { _applyingRemote = false; }
    scheduleRemoteRender();
  }, err => console.error('sync meta:', err)));

  // Meses: uno por documento, llegan solo los que cambiaron
  _unsubs.push(onSnapshot(collection(db, ROOT, uid, 'months'), snap => {
    let changed = 0;
    _applyingRemote = true;
    try {
      snap.docChanges().forEach(ch => {
        const id = ch.doc.id;
        if (ch.type === 'removed') {
          if (state.months[id]) { delete state.months[id]; changed++; }
          delete _written.months[id];
          return;
        }
        const raw = ch.doc.data().data;
        if (!raw || raw === _written.months[id]) return;  // write propio → ignorar
        try {
          state.months[id] = JSON.parse(raw);
          _written.months[id] = raw;
          changed++;
        } catch (e) { console.error('Mes ilegible:', id, e); }
      });
    } finally { _applyingRemote = false; }
    if (changed) scheduleRemoteRender();
  }, err => console.error('sync meses:', err)));
}

function detachLiveSync() {
  _unsubs.forEach(u => { try { u(); } catch (e) {} });
  _unsubs = [];
  clearTimeout(_remoteRenderTimer);
}

// Re-render diferido: espera si estás escribiendo o tienes un modal abierto,
// para no borrarte lo que estás tipeando.
function scheduleRemoteRender(attempt) {
  const n = attempt || 0;
  clearTimeout(_remoteRenderTimer);
  _remoteRenderTimer = setTimeout(() => {
    if (n < 30 && isUserBusy()) { scheduleRemoteRender(n + 1); return; }
    renderAll();
    toast('↻ Actualizado desde otro dispositivo');
  }, n === 0 ? 300 : 1500);
}

function isUserBusy() {
  const el = document.activeElement;
  if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return true;
  if (document.querySelector('.modal-backdrop.visible')) return true;
  return false;
}
// ═══ SYNC:END ═══

function buildFreshState(wizardData) {
  const s = JSON.parse(JSON.stringify(DEFAULT_STATE));
  s.categories = JSON.parse(JSON.stringify(INITIAL_CATEGORIES));
  s.rules = { ...INITIAL_RULES };
  s.taxVersion = TAX_VERSION;
  s.customGroups = {};
  s.persons = wizardData.persons || ['YO', 'OTRO'];
  s.dashName = wizardData.dashName || 'Mi Dashboard';
  s.currency = wizardData.currency || 'CLP';
  s.prestamos = [];
  s.savings = { plan: { usdRate: null, year: new Date().getFullYear() }, goals: [], payments: {} };
  return s;
}

// ── AUTENTICACIÓN ───────────────────────────────────────────────
async function doGoogleLogin() {
  const { auth, GoogleAuthProvider, signInWithPopup, signInWithRedirect } = window._fb;
  document.getElementById('loginLoading').style.display = 'block';
  const provider = new GoogleAuthProvider();

  // Popup en todos lados, incluido el celular.
  //
  // Antes esto usaba signInWithRedirect en móvil, partiendo de que iOS bloquea
  // los popups. Eso ya no es cierto para un popup abierto por un toque del
  // usuario, y el redirect SÍ está roto acá: la app vive en github.io y el
  // authDomain de Firebase es firebaseapp.com. Son sitios distintos, y los
  // navegadores que separan el almacenamiento entre sitios (Safari 16.1+, o
  // sea todos los navegadores de iOS, y Chrome 115+) pierden el estado de la
  // redirección en el camino: vuelves de Google y apareces deslogueado.
  // Es la opción 2 de la guía de Firebase para este caso.
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    // Cerró la ventana a propósito: no es un error que mostrar
    if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') {
      document.getElementById('loginLoading').style.display = 'none';
      return;
    }
    // Último recurso. Puede fallar por lo mismo de arriba, pero es mejor que nada.
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
      try { await signInWithRedirect(auth, provider); return; } catch (e2) { /* sigue abajo */ }
    }
    document.getElementById('loginLoading').style.display = 'none';
    console.error('Error al iniciar sesión:', e);
    toast('Error al iniciar sesión: ' + (e.code || e.message));
  }
}

async function doSignOut() {
  const { auth, signOut } = window._fb;
  await signOut(auth);
  toggleUserMenu();
  document.getElementById('mainApp').style.display = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
}

function toggleUserMenu() {
  document.getElementById('userMenu').classList.toggle('open');
}
document.addEventListener('click', (e) => {
  const menu = document.getElementById('userMenu');
  if (menu && !menu.contains(e.target) && !document.getElementById('userAvatar')?.contains(e.target)) {
    menu.classList.remove('open');
  }
});

// ── WIZARD ──────────────────────────────────────────────────────
const _wizardPersons = [];

function wizardNext(step) {
  if (step === 1) {
    const name = document.getElementById('wDashName').value.trim();
    if (!name) { toast('Escribe un nombre para continuar'); return; }
    renderWizardPersons();
  }
  if (step === 2) {
    if (_wizardPersons.length === 0) { toast('Agrega al menos una persona'); return; }
  }
  document.getElementById(`wStep${step}`).classList.remove('active');
  document.getElementById(`wStep${step + 1}`).classList.add('active');
}

function wizardBack(step) {
  document.getElementById(`wStep${step}`).classList.remove('active');
  document.getElementById(`wStep${step - 1}`).classList.add('active');
}

function addWizardPerson() {
  const input = document.getElementById('wPersonInput');
  const name = input.value.trim().toUpperCase();
  if (!name) return;
  if (_wizardPersons.includes(name)) { toast('Ya existe'); return; }
  _wizardPersons.push(name);
  input.value = '';
  renderWizardPersons();
}

function removeWizardPerson(name) {
  const i = _wizardPersons.indexOf(name);
  if (i >= 0) _wizardPersons.splice(i, 1);
  renderWizardPersons();
}

function renderWizardPersons() {
  document.getElementById('wPersonsList').innerHTML = _wizardPersons.map(p =>
    `<div class="pchip">${p}<button onclick="removeWizardPerson('${p}')">×</button></div>`
  ).join('');
}

async function wizardFinish() {
  const wizardData = {
    dashName: document.getElementById('wDashName').value.trim(),
    persons: [..._wizardPersons],
    currency: document.getElementById('wCurrency').value
  };
  state = buildFreshState(wizardData);
  await saveState({ immediate: true });
  document.getElementById('wizardScreen').classList.remove('visible');
  startApp();
  if (_currentUser) { attachLiveSync(_currentUser.uid); attachRegistro(_currentUser.uid); }
}

// ── INICIALIZACIÓN ──────────────────────────────────────────────
function startApp() {
  markPreviewEnv();
  const name = state.dashName || 'Gastos·Personal';
  document.getElementById('headerTitle').innerHTML = name.replace('·', '<em>·</em>');
  document.title = name;
  document.getElementById('mainApp').style.display = 'block';
  document.getElementById('loginScreen').style.display = 'none';
  const savedTheme = state.theme || 'dark';
  setTheme(savedTheme);
  renderAll();
}

// Esperar a que Firebase esté listo
function onFbReady() {
  const { auth, onAuthStateChanged } = window._fb;
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      _currentUser = user;
      // Mostrar avatar
      const avatar = document.getElementById('userAvatar');
      if (avatar && user.photoURL) { avatar.src = user.photoURL; avatar.style.display = 'block'; }
      document.getElementById('userMenuName').textContent = user.displayName || 'Usuario';
      document.getElementById('userMenuEmail').textContent = user.email || '';

      // Cargar datos desde Firebase.
      // Distinguir "no hay datos" (usuario nuevo) de "falló la carga": ante un
      // error NO se puede ofrecer el asistente de bienvenida, porque completarlo
      // sobrescribiría datos que sí existen en el servidor.
      let loaded = null, loadError = null;
      try { loaded = await loadStateFromFirebase(user.uid); }
      catch (e) { loadError = e; console.error('Error cargando datos:', e); }

      if (loadError) {
        const l = document.getElementById('loginLoading');
        if (l) {
          l.style.display = 'block';
          l.innerHTML = '⚠ No se pudieron cargar tus datos.<br>Revisa tu conexión y recarga la página.<br>' +
            '<span style="opacity:.7; font-size:11px">Tus datos siguen guardados en el servidor.</span>';
        }
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('mainApp').style.display = 'none';
        return;
      }

      if (loaded) {
        // Usuario existente — normalizar y arrancar
        state = loaded;
        normalizeLoadedState();
        const _tv = state.taxVersion, _nTax = migrateTaxonomy(state);
        syncMetaBaseline();   // la normalización no debe disparar una escritura
        if (state.taxVersion !== _tv) _written.metaLocal = null;   // ...pero la migración sí
        document.getElementById('loginScreen').style.display = 'none';
        startApp();
        attachLiveSync(user.uid);
        attachRegistro(user.uid);
        if (state.taxVersion !== _tv) {
          saveState({ immediate: true });
          toast(`✓ Categorías ordenadas en 18 tipos · ${_nTax} movimientos`);
        }
        if (_migratedNow) {
          toast('✓ Datos reorganizados: ' + _migratedNow + ' mes(es) en documentos separados');
          _migratedNow = 0;
        }
      } else {
        // Usuario nuevo — mostrar wizard
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('wizardScreen').classList.add('visible');
      }
    } else {
      detachLiveSync();
      detachRegistro();
      _currentUser = null;
      _written = { meta: null, metaLocal: null, months: {} };
      document.getElementById('loginScreen').style.display = 'flex';
      document.getElementById('mainApp').style.display = 'none';
    }
  });
}

// Exponer globalmente para que el módulo Firebase lo llame directamente
window.onFbReady = onFbReady;

// Estado inicial vacío mientras se carga Firebase
let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
state.categories = JSON.parse(JSON.stringify(INITIAL_CATEGORIES));
state.rules = { ...INITIAL_RULES };

/* ============================================================
   PERÍODO: qué meses mira la pestaña Resumen
   ============================================================
   El Resumen trabaja sobre N meses arbitrarios; la pestaña
   Movimientos sigue siendo de a un mes, porque ahí se edita y
   cada fila necesita saber a qué mes pertenece.

   La selección vive en state.ui, así que viaja a Firestore con el
   resto de la configuración: queda igual al volver, y también en
   el otro dispositivo.
   ============================================================ */

// Primera vez: el año en curso. Si no hay nada de este año, el último mes cargado.
function defaultSelection(all) {
  const y = new Date().getFullYear();
  const delAnio = all.filter(m => m.year === y);
  return delAnio.length ? delAnio : all.slice(-1);
}

function selectedMonths() {
  ensureUiState();
  const all = sortedMonths();
  if (!all.length) return [];
  const set = new Set(state.ui.selectedMonths);
  const sel = all.filter(m => set.has(m.id));   // ignora meses borrados
  return sel.length ? sel : defaultSelection(all);
}

function setSelectedMonths(ids) {
  ensureUiState();
  state.ui.selectedMonths = ids.slice();
  saveState();
  renderResumen();
  // Movimientos muestra un mes a la vez: sigue al filtro cuando elegiste uno solo
  const ms = document.getElementById('monthSelect');
  if (ids.length === 1 && ms && state.months[ids[0]] && ms.value !== ids[0]) { ms.value = ids[0]; renderMonth(); renderUncategorized(); }
}

function toggleMonthChip(id) {
  const cur = selectedMonths().map(m => m.id);
  const i = cur.indexOf(id);
  if (i >= 0) {
    if (cur.length === 1) return;   // nunca dejar el período vacío
    cur.splice(i, 1);
  } else cur.push(id);
  setSelectedMonths(cur);
}

function selectYear(year) {
  const ids = sortedMonths().filter(m => String(m.year) === String(year)).map(m => m.id);
  if (ids.length) setSelectedMonths(ids);
}
function selectAllMonths() {
  const ids = sortedMonths().map(m => m.id);
  if (ids.length) setSelectedMonths(ids);
}
function selectLastMonth() {
  const all = sortedMonths();
  if (all.length) setSelectedMonths([all[all.length - 1].id]);
}

function shortMonthLabel(m) {
  const base = (m.monthNum != null && m.year)
    ? MONTH_NAMES[m.monthNum] + ' ' + String(m.year).slice(2)
    : (m.label || m.id);
  return m.bank === 'falabella' ? base + '·F' : base;
}

// Suma varios meses en un objeto con la misma forma que un mes, para poder
// reutilizar los mismos renderizadores sin tocarlos.
function buildPeriod(months) {
  const movements = [];
  let bill = 0;
  months.forEach(m => {
    movements.push.apply(movements, m.movements || []);
    bill += (m.billAmount || 0);
  });
  const uno = months.length === 1 ? months[0] : null;
  return {
    id: uno ? uno.id : '__periodo__',
    label: uno ? uno.label : months.length + ' meses',
    billAmount: bill,
    payDate: uno ? uno.payDate : null,
    year: uno ? uno.year : null,
    monthNum: uno ? uno.monthNum : null,
    income: uno ? uno.income : undefined,
    movements: movements,
    _months: months
  };
}

/* ── Filtro de período: un botón que se despliega, siempre fijo arriba ── */
let _pbVarios = false;
const nombreMes = m => (m.monthNum != null && m.year ? shortMonthLabel({ ...m, bank: '' }).charAt(0) + shortMonthLabel({ ...m, bank: '' }).slice(1, 3).toLowerCase() + ' ' + m.year : m.label || m.id) + (m.bank === 'falabella' ? ' · F' : '');
function etiquetaPeriodo() {
  const all = sortedMonths(), sel = selectedMonths();
  if (sel.length === 1) return nombreMes(sel[0]);
  if (sel.length === all.length) return 'Todo';
  const y = sel[0].year;
  return sel.every(m => m.year === y) && sel.length === all.filter(m => m.year === y).length ? String(y) : sel.length + ' meses';
}
function moverMes(d) {
  const all = sortedMonths(), sel = selectedMonths(), i = all.findIndex(m => m.id === sel[sel.length - 1].id) + (sel.length === 1 ? d : 0);
  if (all[i]) setSelectedMonths([all[i].id]);
}
function abrirPeriodo(si) {
  const p = document.getElementById('pbPanel');
  p.hidden = si === undefined ? !p.hidden : !si;
  document.getElementById('pbSel').setAttribute('aria-expanded', !p.hidden);
}
function elegirMes(id) { if (_pbVarios) toggleMonthChip(id); else { setSelectedMonths([id]); abrirPeriodo(false); } }
document.addEventListener('click', e => { const b = document.getElementById('periodBar'); if (b && !b.contains(e.target) && e.target.isConnected) abrirPeriodo(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.getElementById('pbPanel').hidden) abrirPeriodo(false); });

function renderPeriodBar() {
  const bar = document.getElementById('periodBar');
  if (!bar) return;
  const all = sortedMonths();
  if (!all.length) { bar.style.display = 'none'; return; }
  bar.style.display = 'block';
  const S = selectedMonths(), sel = new Set(S.map(m => m.id)), et = etiquetaPeriodo(), i = all.findIndex(m => m.id === S[0].id);
  document.getElementById('pbBack').hidden = !_pag;
  bar.classList.toggle('sin-mes', !!_pag && ['cobrar', 'repartos', 'devoluciones', 'cuotas', 'intl'].includes(_pag.t));   // esa página muestra todos los meses
  bar.classList.toggle('sin-vista', !!_pag && _pag.t === 'cuadrar');
  document.getElementById('pbL').textContent = et;
  document.getElementById('pbPrev').disabled = S.length !== 1 || i === 0;
  document.getElementById('pbNext').disabled = S.length !== 1 || i === all.length - 1;
  document.querySelectorAll('#r2Vista button').forEach(b => { const on = (b.dataset.v === 'mio') === soloMio(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const years = [...new Set(all.map(m => m.year).filter(Boolean))].sort((x, y) => y - x);
  const pre = (t, on, f) => `<button class="pb-p${on ? ' on' : ''}" onclick="${f};abrirPeriodo(false)">${t}</button>`;
  document.getElementById('pbPanel').innerHTML =
    `<div class="pb-ps">${pre('Último mes', S.length === 1 && i === all.length - 1, 'selectLastMonth()')}${years.map(y => pre(y, et === String(y), `selectYear('${y}')`)).join('')}${pre('Todo', et === 'Todo', 'selectAllMonths()')}</div>` +
    years.map(y => `<div class="pb-y">${y}</div><div class="pb-ms">${all.filter(m => m.year === y).map(m =>
      `<button class="pb-m${sel.has(m.id) ? ' on' : ''}" aria-pressed="${sel.has(m.id)}" onclick="elegirMes('${m.id}')">${escapeHtml(shortMonthLabel(m).replace(/ \d\d/, ''))}</button>`).join('')}</div>`).join('') +
    `<label class="cg-chk pb-v"><input type="checkbox" ${_pbVarios ? 'checked' : ''} onchange="_pbVarios=this.checked"> Elegir varios meses</label>`;
}

/* ── Chip de pendientes en la pestaña Movimientos ── */
let _uncatFilter = false;

function toggleUncatFilter() {
  _uncatFilter = !_uncatFilter;
  const g = document.getElementById('uncatGrouper');
  if (g) g.style.display = _uncatFilter ? 'block' : 'none';
  renderMonth();
}

function irAMes(id) { document.getElementById('monthSelect').value = id; renderMonth(); renderUncategorized(); }
function renderUncatBar(month) {
  const bar = document.getElementById('uncatBar');
  if (!bar) return;
  const n = (month.movements || []).filter(m => !m.category).length;
  bar.style.display = 'flex';
  document.getElementById('uncatChipN').textContent = n;
  const chip = document.getElementById('uncatChip');
  chip.classList.toggle('active', _uncatFilter);
  document.getElementById('uncatHint').textContent =
    n === 0 ? 'Todo clasificado en este mes' : (_uncatFilter ? 'Mostrando solo pendientes' : '');
  const q = porConfirmar(month).length, b = document.getElementById('confTodas');
  b.style.display = q ? '' : 'none';
  b.textContent = q === 1 ? 'Confirmar la que está en duda' : `Confirmar las ${q} en duda`;
  const R = sortedMonths().map(m => ({ m, n: Object.keys(rarosDe(m)).length })).filter(x => x.n).reverse(), aca = R.find(x => x.m.id === month.id), otros = R.filter(x => x !== aca).slice(0, 4);
  document.getElementById('rarasNota').innerHTML = !R.length ? '' : `${aca ? `<b>${aca.n} ${aca.n === 1 ? 'tipo se ve raro' : 'tipos se ven raros'} en este mes.</b> ` : ''}${otros.length ? `${aca ? 'También' : 'Hay tipos que se ven raros'} en ${lista(otros.map(x => `<button class="r2-link" onclick="irAMes('${x.m.id}')">${escapeHtml(nombreMes(x.m))} (${x.n})</button>`))}.` : ''}`;
}

/* ============================================================
   RESUMEN v2: qué gastaste, cuánto puedes mover y en qué tipo
   ============================================================
   Todo se calcula sobre el período elegido en la barra de meses
   (selectedMonths). Montos: se excluyen ajustes y movimientos
   marcados como excluidos; las reversas restan del total.
   ============================================================ */
const EJES = {
  disc: { n: 'Discrecional',    c: 'var(--accent)', d: 'Lo puedes cortar' },
  nec:  { n: 'Necesario',       c: 'var(--blue)',   d: 'Cuesta moverlo' },
  comp: { n: 'Comprometido',    c: 'var(--violet)', d: 'Ya está fijo este mes' },
  sd:   { n: 'Sin categorizar', c: 'var(--text-3)', d: 'No sabes en qué se fue' }
};

const fmtK = n => '$' + Math.round(n / 1000).toLocaleString('es-CL') + 'k';
const esGasto = m => !m.excluded && !isAdjustment(m.category) && !isReversa(m);
function totalGasto(movs) {
  return movs.filter(m => !m.excluded && !isAdjustment(m.category))
             .reduce((s, m) => s + (isReversa(m) ? reversaAmount(m) : m.amount), 0);
}
function porEje(movs) {
  const o = { comp: 0, nec: 0, disc: 0, sd: 0 };
  movs.filter(esGasto).forEach(m => { o[axisOf(m.category)] += m.amount; });
  return o;
}
// Nombre de comercio sin prefijos de pasarela ni comuna, para agrupar
function cleanMerchant(desc) {
  let s = String(desc || '').replace(/\s+/g, ' ').trim();
  s = s.replace(/^(MERPAGO\*|MERCADOPAGO\*|MP \*|PAYU \*|DP \*|FLOW \*)/i, '');
  s = s.replace(/\s+(SANTIAGO|LAS CONDES|PROVIDENCIA|MAIPU|E COMMERCE)$/i, '');
  return s.trim().toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
}
const tipoKey = m => m.category || '__sd__';
function tipoInfo(k) {
  if (k === '__sd__') return { nombre: 'Sin categorizar', grupo: 'Sin categorizar', color: 'var(--text-3)', eje: 'sd' };
  const p = parseCategory(k) || { group: '', sub: k };
  const g = GROUPS[p.group];
  return { nombre: p.sub, grupo: g ? g.label : p.group, color: g ? g.color : 'var(--text-3)', eje: axisOf(k) };
}

/* "Lo mío" o "Toda la tarjeta". En "Lo mío" cada movimiento entra solo por la parte
   de la primera persona (repartoDe: incluye lo que perdonaste). Todo el Resumen
   sale de r2Datos(), así los totales, ejes y tipos siempre cuadran entre sí. */
const soloMio = () => !(state.ui && state.ui.vista === 'todo');
function setVista(mio) {
  ensureUiState();
  state.ui.vista = mio ? 'mio' : 'todo';
  saveState(); renderResumen();
}
// Una devolución de algo que compraste (no de una prueba) se trata como esa compra
// en negativo: mismo tipo y mismo reparto entre personas.
function devReal(m) {
  if (!isReversa(m) || m.amount > 0) return m;
  const d = devoluciones().de[m.id];
  return d && d.x && !isReversa(d.x) ? { ...m, category: d.x.category || null, person: d.x.person, personSplit: d.x.personSplit, autoUncertain: false, dev: true } : m;
}
function miParte(m0) {
  const m = devReal(m0);
  if (isAdjustment(m.category) && !isReversa(m)) return m;
  const r = repartoDe(m), yo = (state.persons || [])[0];
  if (!Object.keys(r).length) return m;             // sin persona asignada: cuenta como tuyo
  const v = Math.round(r[yo] || 0);
  if (!v) return null;
  return v === m.amount ? m : { ...m, amount: v };
}
function r2Datos() {
  const all = sortedMonths().map(m => soloMio() ? { ...m, movements: (m.movements || []).map(miParte).filter(Boolean) } : { ...m, movements: (m.movements || []).map(devReal) });
  const ids = new Set(selectedMonths().map(m => m.id)), sel = all.filter(m => ids.has(m.id));
  return { all, sel, movs: buildPeriod(sel).movements };
}

function renderResumen() {
  renderPeriodBar();
  const D = r2Datos();
  if (!D.sel.length) return;
  document.getElementById('r2Home').hidden = !!_pag;
  document.getElementById('r2Pag').hidden = !_pag;
  renderFinancialAnalysis(!_pag && D.sel.length === 1 ? selectedMonths()[0] : null);
  if (_pag) { renderPagina(D); return; }
  renderHero(D);
  renderEnCurso();
  renderCobrar();
  renderMesAMes(D);
  renderTipos(D);
}

/* ── Lo que viene: cartolas que todavía no cargas ──
   Suma lo anotado en Registro después del último cierre y las cuotas que siguen
   corriendo. El día de cierre se estima con la mediana de tus cartolas. */
let _curAbierto = null;
// Compras en cuotas que siguen después de la última cartola. Las "futuras" son las
// que el banco ya informó pero empieza a cobrar el próximo mes (cuota 0/N).
function cuotasCorriendo() {
  const all = sortedMonths(), ult = all[all.length - 1];
  if (!ult) return [];
  return all.filter(m => m.year === ult.year && m.monthNum === ult.monthNum).flatMap(mes => (mes.movements || []).concat(mes.futuras || []).map(x => {
    const c = String(x.cuotas || '').match(/^(\d+)\/(\d+)$/);
    return c && +c[2] > 1 && +c[1] < +c[2] && !x.excluded && !isAdjustment(x.category) ? { mes, x, n: +c[1], de: +c[2] } : null;
  })).filter(Boolean);
}
// La compra que anotaste y que el banco ya informó, pero cobra desde el próximo mes
function futuraDe(e) {
  const ult = sortedMonths().filter(m => m.bank !== 'falabella').slice(-1)[0];
  return ult && (ult.futuras || []).find(x => x.date && diasEntre(x.date, e.fecha) <= 5 && calzaMonto(e, x));
}
const faltan = q => Math.min(q.de, q.de - q.n);   // cuotas por pagar; n negativo = parte más adelante
// Compras en cuotas de tu Registro que la cartola todavía no trae. No se sabe si la
// primera cuota cae en esta cartola o en la siguiente: se asume la más próxima.
function cuotasAnotadas() {
  const ult = sortedMonths().slice(-1)[0]; if (!ult || !ult.billDate) return [];
  const yo = (state.persons || [])[0], C = [];
  ciclosAbiertos(true).forEach((c, i) => c.nuevas.forEach(e => { if (e.cuotas > 1) C.push({ reg: e, n: -i, de: e.cuotas, x: { description: e.concepto, comment: e.concepto, amount: Math.round(e.monto / e.cuotas), person: yo, personSplit: e.split || null } }); }));
  return C;
}
function ciclosAbiertos(todos) {
  const all = sortedMonths(), ult = all[all.length - 1];
  if (!ult || !ult.billDate || ult.monthNum == null) return [];
  const dias = all.filter(m => m.billDate && m.bank !== 'falabella').map(m => +m.billDate.slice(8, 10)).sort((x, y) => x - y);
  const dia = dias.length ? dias[Math.floor(dias.length / 2)] : +ult.billDate.slice(8, 10);
  const enCuotas = cuotasCorriendo();
  const hoy = hoyISO(), out = [], vistas = [];
  let desde = ult.billDate;
  for (let k = 1; k <= 12; k++) {
    const y = ult.year + Math.floor((ult.monthNum + k) / 12), mn = (ult.monthNum + k) % 12;
    const cierre = `${y}-${String(mn + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`, d0 = desde;
    const nuevas = REG.filter(e => e.estado !== 'ok' && e.fecha > d0 && e.fecha <= cierre); nuevas.forEach(e => vistas.push({ e, k }));
    out.push({ nuevas,
      id: MONTH_NAMES[mn] + ' ' + String(y).slice(2), cierre, cerrado: cierre < hoy,
      reg: vistas.map(z => { const N = z.e.cuotas || 1, n = k - z.k + 1; return n > N ? null : { e: z.e, v: Math.round(z.e.monto / N), txt: N > 1 ? `${n}/${N}` : '' }; }).filter(Boolean),
      cuo: enCuotas.filter(q => q.n + k <= q.de).map(q => ({ x: q.x, txt: `${q.n + k}/${q.de}` })),
      usd: Object.values(state.intl || {}).filter(e => e.hasta > d0 && e.hasta <= cierre && e.tc).map(e => ({ usd: e.total, v: Math.round(e.total * e.tc), n: e.compras.length }))
    });
    desde = cierre;
    if (cierre >= hoy) break;
  }
  return todos ? out : out.slice(-3);
}
function renderEnCurso() {
  const el = document.getElementById('r2Curso'); if (!el) return;
  const C = ciclosAbiertos(), all = sortedMonths();
  el.style.display = C.some(x => x.reg.length || x.cuo.length || x.usd.length) || cuotasCorriendo().length || cuotasAnotadas().length ? '' : 'none';
  if (el.style.display) return;
  const normal = all.reduce((s, m) => s + totalGasto(m.movements || []), 0) / (all.length || 1) || 1;
  document.getElementById('r2CursoL').innerHTML = '<div class="cur-g">' + C.map(q => {
    const r = q.reg.reduce((s, z) => s + z.v, 0), u = q.cuo.reduce((s, z) => s + z.x.amount, 0), dl = q.usd.reduce((s, z) => s + z.v, 0), t = r + u + dl, on = _curAbierto === q.id;
    const pct = v => Math.min(100, v / Math.max(normal, t) * 100).toFixed(1);
    return `<div class="cur"><button class="cur-b" aria-expanded="${on}" onclick="_curAbierto=${on ? 'null' : `'${q.id}'`};renderEnCurso()">
      <span class="cur-t"><b>${q.id}</b><em class="${q.cerrado ? 'cur-f' : ''}">${q.cerrado ? 'falta cargar la cartola' : 'cierra cerca del ' + fmtDia(q.cierre).replace(/ \d{4}$/, '')}</em></span>
      <span class="cur-v">${fmtCLP(t)}</span>
      <span class="cur-bar"><i style="width:${pct(r)}%;background:var(--accent)"></i><i style="width:${pct(u)}%;background:var(--violet)"></i>${dl ? `<i style="width:${pct(dl)}%;background:var(--green)"></i>` : ''}</span>
      ${on ? `<span class="cur-l"><span><i style="background:var(--accent)"></i>Anotado ${fmtCLP(r)}</span><span><i style="background:var(--violet)"></i>Cuotas ${fmtCLP(u)}</span>${dl ? `<span><i style="background:var(--green)"></i>En dólares ${fmtCLP(dl)}</span>` : ''}
        <span class="cur-n">${(t / normal * 100).toFixed(0)}% de lo normal</span></span>` : ''}</button>` +
      (on ? `<div class="r2-in">${q.reg.map(({ e, v, txt }) => `<button class="r2-row" onclick="abrirRegDet('${e.id}')"><span><em>${txt || fmtDia(e.fecha)}</em>${escapeHtml(e.concepto)}</span><span class="r2-axa">${fmtCLP(v)}</span></button>`).join('')}
        ${q.cuo.map(z => `<div class="r2-row"><span><em>${z.txt}</em>${escapeHtml(cleanMerchant(z.x.description))}</span><span class="r2-axa">${fmtCLP(z.x.amount)}</span></div>`).join('')}
        ${q.usd.map(z => `<div class="r2-row"><span><em>${fmtUS(z.usd)}</em>${z.n} ${z.n === 1 ? 'compra' : 'compras'} en dólares, aprox.</span><span class="r2-axa">${fmtCLP(z.v)}</span></div>`).join('')}
        ${q.reg.length + q.cuo.length + q.usd.length ? '' : '<div class="r2-axd">Nada anotado todavía.</div>'}</div>` : '') + '</div>';
  }).join('') + '</div>' + (_curAbierto ? `<div class="r2-axd">Solo cuenta lo que anotas en Registro. Un mes normal pasa ${fmtCLP(normal)} por la tarjeta.</div>` : '') + enlaceCuotas();
}

function renderHero({ all, sel: months, movs }) {
  const n = months.length, tot = totalGasto(movs), crudo = selectedMonths();
  const prom = all.reduce((s, m) => s + totalGasto(m.movements || []), 0) / (all.length || 1);
  const pm = tot / n, d = prom ? (pm / prom - 1) * 100 : 0;
  document.getElementById('r2HeroK').textContent = (soloMio() ? 'Tu gasto' : 'Toda la tarjeta') + (n === 1 ? ' del mes' : ` en ${n} meses`);
  const tarjeta = totalGasto(buildPeriod(crudo).movements), ajeno = tarjeta - totalGasto(buildPeriod(crudo).movements.map(miParte).filter(Boolean));
  const nota = document.getElementById('r2Ajeno');
  nota.style.display = Math.round(ajeno) ? '' : 'none';
  nota.textContent = soloMio() ? `Por la tarjeta pasaron ${fmtCLP(tarjeta)}. ${fmtCLP(ajeno)} son de otros.` : `Incluye ${fmtCLP(ajeno)} que son de otros.`;
  document.getElementById('r2HeroV').innerHTML = `<i>$</i>${Math.round(tot).toLocaleString('es-CL')}`;
  document.getElementById('r2HeroD').innerHTML = n === all.length
    ? `<span>${fmtCLP(pm)} al mes, en promedio</span>`
    : `<span class="${d > 0 ? 'r2-up' : 'r2-down'}">${d > 0 ? '▲' : '▼'} <b>${Math.abs(d).toFixed(0)}%</b></span>` +
      `<span>${n === 1 ? '' : fmtCLP(pm) + ' al mes · '}${n === 1 ? 'vs tu promedio de' : 'promedio histórico'} ${fmtCLP(prom)}</span>`;

  // División del gasto: una barra y una fila por eje. Tocar una abre su página
  const e = porEje(movs), suma = Object.values(e).reduce((s, v) => s + Math.max(0, v), 0) || 1, K = ['disc', 'nec', 'comp', 'sd'].filter(k => e[k] > 0);
  const rev = movs.filter(m => !m.excluded && isReversa(m)).reduce((s, m) => s + reversaAmount(m), 0);
  document.getElementById('r2Ejes').innerHTML = `<div class="ej-bar">${K.map(k => `<i style="flex:${e[k]};background:${EJES[k].c}"></i>`).join('')}</div>` +
    K.map(k => `<button class="ej" onclick="irPagina({t:'eje',k:'${k}'})"><i class="r2-dot" style="background:${EJES[k].c}"></i>
      <span class="ej-n">${EJES[k].n}<small>${EJES[k].d}</small></span><span class="ej-p">${(e[k] / suma * 100).toFixed(0)}%</span><span class="ej-v">${fmtCLP(e[k])}</span>${FLECHA}</button>`).join('') +
    (rev ? `<div class="r2-note">Devoluciones: ${fmtCLP(rev)}, ya descontadas del total.</div>` : '');

  // La cuenta del banco. Es una sola: no cambia con "Lo mío"
  const Q = crudo.map(cuadratura).filter(r => r.dif !== null), okQ = Q.filter(r => r.ok).length, m1 = crudo[0];
  document.getElementById('r2Cartola').innerHTML = (n === 1
    ? `<span>Cartola ${fmtCLP(m1.billAmount || 0)}${m1.payDate ? `<small>Pagar hasta el ${fmtDia(m1.payDate)}</small>` : ''}</span>${chipCuadra(cuadratura(m1))}`
    : `<span>Cuadrar con la cartola</span><em class="cq-c ${okQ === Q.length ? 'ok' : 'no'}">${okQ} de ${Q.length} cuadran</em>`) + FLECHA;
}
const FLECHA = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

let _cobOpen = new Set();
function pickCobrar(b) {
  const p = b.dataset.p;
  _cobOpen.has(p) ? _cobOpen.delete(p) : _cobOpen.add(p);
  renderCobrar(buildPeriod(selectedMonths()).movements);
}

/* Pagos de Por cobrar. Se guardan en cada movimiento, por persona:
     mov.cobro = { MAMA: { pago, cond, fecha, lote } }
   pago = lo que te devolvió · cond = lo que le perdonaste, que pasa a ser gasto
   tuyo (ver repartoDe) · lote = agrupa los cargos marcados juntos, para deshacer. */
function parteDe(m0) {   // { persona: monto } según asignación o split, sin mirar pagos
  const m = devReal(m0);
  const amt = isReversa(m) ? reversaAmount(m) : m.amount;
  if (!m.personSplit) return m.person ? { [m.person]: amt } : {};
  return Object.fromEntries(Object.entries(m.personSplit).map(([p, pct]) => [p, amt * pct / 100]));
}
function repartoDe(m) {   // igual, pero lo perdonado se le suma a la primera persona (tú)
  const r = parteDe(m), yo = (state.persons || [])[0];
  Object.entries(m.cobro || {}).forEach(([p, c]) => {
    if (p === yo || r[p] === undefined || !c.cond) return;
    r[p] -= c.cond; r[yo] = (r[yo] || 0) + c.cond;
  });
  return r;
}
function deudasDe(months) {   // { persona: [{ mes, m, debe, pago, cond, pend, c }] }
  const yo = (state.persons || [])[0], o = {};
  months.forEach(mes => (mes.movements || []).forEach(m => {
    if (m.excluded || isAdjustment(m.category) || devReal(m).dev) return;
    // Lo que devolviste de una compra compartida baja lo que te deben por ella
    const q = m.amount > 0 && !isReversa(m) && devoluciones().vuelto[m.id] ? 1 - devoluciones().vuelto[m.id] / m.amount : 1;
    Object.entries(parteDe(m)).forEach(([p, v0]) => {
      const debe = Math.round(v0 * q), v = v0; if (p === yo || !Math.round(v) || (!debe && !(m.cobro || {})[p])) return;
      const c = (m.cobro || {})[p], pago = c ? c.pago : 0, cond = c ? c.cond : 0;
      (o[p] = o[p] || []).push({ mes, m, debe, pago, cond, pend: debe - pago - cond, c });
    });
  }));
  return o;
}
const ordenCargos = (x, y) => (y.mes.year - x.mes.year) || (y.mes.monthNum - x.mes.monthNum) || (y.m.date || '').localeCompare(x.m.date || '');
const sumar = (L, k) => L.reduce((s, x) => s + x[k], 0);
// Con varios meses a la vista se muestra el mes de la cartola: las cuotas de una
// misma compra comparten fecha y no se distinguirían
const fechaCargo = (m, mes, varios = selectedMonths().length > 1) => varios ? shortMonthLabel(mes) : fmtDate(m.date) + (m.date && +m.date.slice(0, 4) !== new Date().getFullYear() ? '/' + m.date.slice(2, 4) : '');

function renderCobrar() {
  const sel = selectedMonths(), o = deudasDe(sel);
  const L = Object.entries(o).map(([p, D]) => ({ p, D, pend: sumar(D, 'pend'), pago: sumar(D, 'pago'), cond: sumar(D, 'cond') }))
    .filter(x => x.pend || x.pago || x.cond).sort((x, y) => y.pend - x.pend);
  const viejos = mesesSinDefinir(sel), fuera = viejos.reduce((s, x) => s + x.v, 0);
  const card = document.getElementById('r2CobrarCard');
  const disp = repartosDisparejos().length;
  const DV = devoluciones(), nd = DV.sumas.length + DV.sueltas.length, sd = DV.abiertas.filter(c => !esPrueba(c.x)).length, vd = DV.abiertas.reduce((s, c) => s + DV.falta(c), 0);
  card.style.display = L.length || fuera || disp || vd || nd || (state.persons || []).length > 1 ? '' : 'none';
  document.getElementById('r2Cobrar').innerHTML = (fuera ? `<button class="alerta" onclick="irPagina({t:'cobrar'})"><span><b>${viejos.length === 1 ? escapeHtml(nombreMes(viejos[0].mes)) + ' está' : viejos.length + ' meses están'} sin definir</b>
      Son ${fmtCLP(fuera)} de otros. Marca si te pagaron.</span>${FLECHA}</button>` : '') +
    (nd || sd ? `<button class="alerta" onclick="irPagina({t:'devoluciones'})"><span><b>${nd ? (nd === 1 ? 'Hay una devolución' : `Hay ${nd} devoluciones`) + ' por revisar' : sd === 1 ? 'Una compra: ¿prueba o tuya?' : `${sd} compras: ¿pruebas o tuyas?`}</b>
      ${vd ? `Quedan ${fmtCLP(vd)} sin volver.` : 'Dime de qué compra es.'}</span>${FLECHA}</button>`
      : vd ? `<button class="r2-hl" onclick="irPagina({t:'devoluciones'})"><b>Devoluciones</b><span>esperando</span><i>${fmtCLP(vd)}</i>${FLECHA}</button>` : '') +
    (disp ? `<button class="alerta" onclick="irPagina({t:'repartos'})"><span><b>${disp === 1 ? 'Una compra está dividida' : disp + ' compras están divididas'} distinto según el mes</b>
      Revisa si las otras cuotas también se comparten.</span>${FLECHA}</button>` : '') + L.map(({ p, D, pend }) => {
    const debe = D.filter(d => d.pend).sort(ordenCargos), n = debe.length;
    const on = _cobOpen.has(p), P = escapeHtml(p);
    const lotes = {}; D.filter(d => d.c).forEach(d => (lotes[d.c.lote] = lotes[d.c.lote] || []).push(d));
    return `<button class="r2-hl${on ? ' on' : ''}" aria-expanded="${on}" data-p="${P}" onclick="pickCobrar(this)">
      <b>${P}</b><span>${n ? n + (n === 1 ? ' cargo' : ' cargos') : ''}</span>${n ? (pend < 0 ? `<i class="cob-ok">${fmtCLP(-pend)} a su favor</i>` : `<i>${fmtCLP(pend)}</i>`) : '<i class="cob-ok">✓ Pagado</i>'}${FLECHA}</button>` +
      (on ? `<div class="r2-in">${debe.slice(0, 12).map(({ m, mes, pend }) => `<button class="r2-row" onclick="openMovDetail('${mes.id}','${m.id}')">
        <span><em>${fechaCargo(m, mes)}</em>${escapeHtml(cleanMerchant(m.description))}</span><span class="r2-axa">${fmtCLP(pend)}</span></button>`).join('')}
        ${n > 12 ? `<div class="r2-axd">y ${n - 12} más</div>` : ''}
        ${n && pend > 0 ? `<button class="primary cob-btn" data-p="${P}" onclick="abrirCobro(this.dataset.p)">Marcar pagado</button>` : ''}
        ${Object.entries(lotes).map(([k, ds]) => { const cond = sumar(ds, 'cond');
          return `<div class="cob-lote"><span><b>✓ Te pagó ${fmtCLP(sumar(ds, 'pago'))}</b>${cond ? `<b class="cob-cond">Perdonaste ${fmtCLP(cond)}</b>` : ''}
            <small>${fmtDia(ds[0].c.fecha)} · ${ds.length === 1 ? escapeHtml(cleanMerchant(ds[0].m.description)) : ds.length + ' cargos'}</small></span>
            <button class="r2-link" onclick="deshacerCobro('${k}')">Deshacer</button></div>`; }).join('')}</div>` : '');
  }).join('') +
    (L.length ? `<div class="r2-tot"><span>${sumar(L, 'pend') > 0 ? 'Te deben' : sumar(L, 'pend') < 0 ? 'Tú debes' : 'Nada pendiente'}</span><i>${fmtCLP(Math.abs(sumar(L, 'pend')))}</i></div>` : '') +
    (sumar(L, 'pago') || sumar(L, 'cond') ? `<div class="r2-axd">Ya te pagaron ${fmtCLP(sumar(L, 'pago'))}${sumar(L, 'cond') ? ` y perdonaste ${fmtCLP(sumar(L, 'cond'))}` : ''}.</div>` : '') +
    (!L.length ? '<div class="r2-axd">En este período no hay cargos de otros.</div>' : '') +
    `<button class="ghost cob-btn" onclick="irPagina({t:'repartos'})">Analizar divisiones</button>`;
}

/* ── Ventana "Marcar pagado" ── */
let _cob = null;   // { p, D: cargos pendientes, on: Set de índices marcados }
function abrirCobro(p, ids) {
  const meses = ids ? sortedMonths().filter(m => ids.includes(m.id)) : selectedMonths();
  const D = (deudasDe(meses)[p] || []).filter(d => d.pend).sort(ordenCargos);
  if (!D.length) return;
  _cob = { p, D, on: new Set(D.map((_, i) => i)) };
  document.getElementById('cobTit').textContent = 'Pago de ' + p;
  document.getElementById('cobLista').innerHTML = D.length < 2 ? '' :
    `<div class="rg-lbl">Qué te pagó</div><div class="cob-list">` + D.map(({ m, mes, pend }, i) => `<label class="cob-it"><input type="checkbox" checked onchange="cobMarcar(${i},this.checked)">
      <span><em>${fechaCargo(m, mes, meses.length > 1)}</em>${escapeHtml(cleanMerchant(m.description))}</span><i>${fmtCLP(pend)}</i></label>`).join('') + '</div>';
  cobPonerTotal();
  document.getElementById('cobModal').classList.add('visible');
}
const cerrarCobro = () => { document.getElementById('cobModal').classList.remove('visible'); _cob = null; };
const cobDebe = () => _cob.D.reduce((s, d, i) => s + (_cob.on.has(i) ? d.pend : 0), 0);
function cobMarcar(i, si) { si ? _cob.on.add(i) : _cob.on.delete(i); cobPonerTotal(); }
function cobPonerTotal() { document.getElementById('cobMonto').value = Math.max(0, cobDebe()).toLocaleString('es-CL'); cobPintar(); }
function cobEscribe(el) { const n = el.value.replace(/\D/g, ''); el.value = n ? Number(n).toLocaleString('es-CL') : ''; cobPintar(); }
const cobMonto = () => { const t = document.getElementById('cobMonto').value.replace(/\D/g, ''); return t === '' ? null : Number(t); };
function cobPintar() {
  const S = cobDebe(), A = cobMonto(), nota = document.getElementById('cobNota'), yo = (state.persons || [])[0];
  let cls = '', txt, ok = true;
  if (!_cob.on.size || S <= 0) { txt = 'Marca al menos un cargo.'; ok = false; }
  else if (A === null) { txt = `Te debe ${fmtCLP(S)}. Escribe cuánto te pagó.`; ok = false; }
  else if (A > S) { cls = 'mal'; txt = `Es más de lo que debe (${fmtCLP(S)}).`; ok = false; }
  else if (A === S) { cls = 'ok'; txt = 'Paga todo lo marcado.'; }
  else { cls = 'cond'; txt = `Le perdonas <b>${fmtCLP(S - A)}</b>. Ese monto pasa a ser gasto de ${escapeHtml(yo)}.`; }
  nota.className = 'cob-nota ' + cls; nota.innerHTML = txt;
  document.getElementById('cobGuardar').disabled = !ok;
}
// Reparte el pago entre los cargos marcados. Lo perdonado sale de los más grandes.
function repartirCobro(pends, pagado) {
  let falta = pends.reduce((s, v) => s + v, 0) - pagado;
  const cond = pends.map(() => 0);
  pends.map((v, i) => [v, i]).sort((x, y) => y[0] - x[0]).forEach(([v, i]) => { const c = Math.min(Math.max(v, 0), falta); cond[i] = c; falta -= c; });
  return pends.map((v, i) => ({ pago: v - cond[i], cond: cond[i] }));
}
function guardarCobro() {
  const A = cobMonto(), S = cobDebe();
  if (A === null || A > S || !_cob.on.size) return;
  const { p } = _cob, D = _cob.D.filter((_, i) => _cob.on.has(i)), lote = 'c' + Date.now().toString(36), fecha = hoyISO();
  repartirCobro(D.map(d => d.pend), A).forEach((r, i) => {
    const m = D[i].m, antes = (m.cobro || {})[p];   // si el cargo ya tenía un pago, se suma
    m.cobro = { ...(m.cobro || {}), [p]: { pago: r.pago + (antes ? antes.pago : 0), cond: r.cond + (antes ? antes.cond : 0), fecha, lote } };
  });
  cerrarCobro(); saveState(); renderAll();
  toast(A === S ? `✓ ${p} pagó ${fmtCLP(A)}` : `✓ ${p} pagó ${fmtCLP(A)} · perdonaste ${fmtCLP(S - A)}`);
}
function deshacerCobro(lote) {
  if (!confirm('¿Deshacer este pago? Los cargos vuelven a quedar pendientes.')) return;
  Object.values(state.months).forEach(mes => (mes.movements || []).forEach(m => {
    if (!m.cobro) return;
    Object.keys(m.cobro).forEach(p => { if (m.cobro[p].lote === lote) delete m.cobro[p]; });
    if (!Object.keys(m.cobro).length) delete m.cobro;
  }));
  saveState(); renderAll();
}

function renderMesAMes({ all, sel }) {
  const sv = document.getElementById('r2Chart'), ids = new Set(sel.map(m => m.id));
  const W = sv.clientWidth || 640, H = sv.clientHeight || 170, pb = 20;
  const data = all.map(m => ({ m, e: porEje(m.movements || []) }));
  const mx = Math.max(1, ...data.map(d => d.e.comp + d.e.nec + d.e.disc + d.e.sd)) * 1.1;
  const bw = W / data.length, w = Math.min(bw * .6, 38), cada = bw < 30 ? 2 : 1;
  let s = '';
  data.forEach((d, i) => {
    const x = i * bw + (bw - w) / 2, on = ids.has(d.m.id); let y = H - pb;
    ['sd', 'disc', 'nec', 'comp'].forEach(k => {
      const h = Math.max(0, d.e[k]) / mx * (H - pb - 8); y -= h;
      if (h > 0) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${EJES[k].c}" opacity="${on ? 1 : .22}"/>`;
    });
    if ((data.length - 1 - i) % cada === 0)
      s += `<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle" font-size="9.5" style="font-family:var(--mono);fill:var(--text-3)">${
        escapeHtml(shortMonthLabel(d.m).split(' ')[0])}</text>`;
    s += `<rect class="r2-hit" x="${i * bw}" y="0" width="${bw}" height="${H}" fill="transparent" onclick="setSelectedMonths(['${d.m.id}'])"><title>${
      escapeHtml(shortMonthLabel(d.m))} · ${fmtCLP(totalGasto(d.m.movements || []))}</title></rect>`;
  });
  sv.setAttribute('viewBox', `0 0 ${W} ${H}`);
  sv.innerHTML = s;
  document.getElementById('r2ChartS').textContent = (ids.size === all.length ? 'Todo' : ids.size === 1 ? shortMonthLabel(sel[0]) : ids.size + ' meses') + ' · toca un mes';
}

/* ── Tipo de compra: lista de mayor a menor. Tocar uno abre su página ── */
let _tipoTodos = false;
function renderTipos(D) {
  const X = datosDe(D, () => true), L = tiposDe(X).filter(x => x.v > 0), corte = L.length > 9 && !_tipoTodos ? 8 : L.length;
  document.getElementById('r2TmS').innerHTML = X.otros.length ? '<i class="tc-tick"></i>tu promedio' : '';
  document.getElementById('r2Tm').innerHTML = `<div class="tc-cols">${filasTipos(L).split('</button>').slice(0, corte).map(b => b + '</button>').join('')}</div>` +
    (L.length > 9 ? `<button class="r2-link tc-mas" onclick="_tipoTodos=!_tipoTodos;renderResumen()">${_tipoTodos ? 'Ver menos' : `Ver ${L.length - 8} más, suman ${fmtCLP(L.slice(8).reduce((s, x) => s + x.pm, 0))}`}</button>` : '') +
    (X.n > 1 ? `<div class="r2-axd">Montos por mes, en promedio de los ${X.n} meses elegidos.</div>` : '');
}


let _r2rz;
window.addEventListener('resize', () => {
  clearTimeout(_r2rz);
  _r2rz = setTimeout(() => { if (document.getElementById('r2Tm') && state.months && Object.keys(state.months).length) renderResumen(); }, 150);
});

/* ============================================================
   CATEGORÍA: parseCategory("CASA > Supermercado") → {group, sub}
   ============================================================ */
function parseCategory(catStr) {
  if (!catStr) return null;
  const m = catStr.match(/^(\w+)\s*>\s*(.+)$/);
  if (!m) return null;
  return { group: m[1].toUpperCase(), sub: m[2].trim() };
}
function joinCategory(group, sub) {
  return `${group} > ${sub}`;
}

/* ============================================================
   PARSEO DE EXCEL
   ============================================================ */
const MONTH_NAMES = ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];

function parseDate(s) {
  if (!s) return null;
  if (s instanceof Date) return s;
  const str = String(s).trim();
  const m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return new Date(parseInt(m[3]), parseInt(m[2])-1, parseInt(m[1]));
  return null;
}

function parseAmount(v) {
  if (v == null || v === '') return 0;
  if (typeof v === 'number') return v;
  const s = String(v).replace(/[^\d\-.,]/g, '').replace(/\./g, '').replace(/,/g, '.');
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

/**
 * Limpia la descripción y extrae el comentario entre paréntesis al final.
 * "DP *FALABELLA.C TASA INT. 0,00% (ZAPATILLAS NAVIDAD)" →
 *   { clean: "DP *FALABELLA.C", note: "ZAPATILLAS NAVIDAD" }
 */
function extractDescParts(raw) {
  let s = String(raw || '').trim();
  let note = '';
  // Extraer paréntesis al final (puede haber espacios/coma antes)
  const parenMatch = s.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (parenMatch) {
    s = parenMatch[1].trim();
    note = parenMatch[2].trim();
  }
  // Limpiar "TASA INT. 0,00%" y similares
  s = s.replace(/\s*TASA\s+INT\.?\s*\d+[,.]?\d*%?/i, '').trim();
  // Limpiar location terms al final si está muy largo (mantener si es corto)
  // Lo hacemos suave: solo si la palabra es claramente una ciudad
  return { clean: s, note: note };
}

function parseExcelFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: 'array', cellDates: true });
        const sheetName = wb.SheetNames[0];
        const ws = wb.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null, raw: true });
        // Auto-detectar banco por estructura
        const bank = detectBank(rows);
        if (bank === 'falabella') {
          resolve(parseFalabellaRows(rows, file.name));
        } else {
          resolve(parseRows(rows, file.name));
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

function detectBank(rows) {
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const rowText = (rows[i] || []).map(x => x == null ? '' : String(x)).join('|').toUpperCase();
    if (rowText.includes('TITULAR/ADICIONAL') || rowText.includes('TITULAR') && rowText.includes('VALOR CUOTA')) return 'falabella';
    if (rowText.includes('CUOTAS PENDIENTES') && rowText.includes('VALOR CUOTA')) return 'falabella';
  }
  return 'bancochile';
}

function parseFalabellaRows(rows, fileName) {
  // Encontrar fila de header
  let headerIdx = -1;
  for (let i = 0; i < rows.length; i++) {
    const rowText = (rows[i] || []).map(x => x == null ? '' : String(x)).join('|').toUpperCase();
    if (rowText.includes('FECHA') && rowText.includes('DESCRIPCION') && rowText.includes('MONTO')) {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx === -1) throw new Error('No se encontró la tabla de movimientos Falabella.');

  // Mapear columnas dinámicamente por header
  const header = (rows[headerIdx] || []).map(x => x == null ? '' : String(x).toUpperCase().trim());
  const COL = {
    fecha: header.findIndex(h => h.includes('FECHA')),
    desc: header.findIndex(h => h.includes('DESCRIPCION') || h.includes('DESCRIPCIÓN')),
    titular: header.findIndex(h => h.includes('TITULAR')),
    monto: header.findIndex(h => h === 'MONTO'),
    cuotasPend: header.findIndex(h => h.includes('CUOTAS PENDIENTES')),
    valorCuota: header.findIndex(h => h.includes('VALOR CUOTA')),
  };

  const movements = [];
  let billAmount = 0;

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row) continue;

    const desc = row[COL.desc];
    const montoRaw = row[COL.monto];
    const valorCuotaRaw = row[COL.valorCuota];
    if (!desc || montoRaw == null) continue;

    const descStr = String(desc).trim();
    const monto = parseAmount(montoRaw);
    const valorCuota = parseAmount(valorCuotaRaw);
    const cuotasPend = COL.cuotasPend >= 0 ? parseAmount(row[COL.cuotasPend]) : 0;

    // PAGO TARJETA CMR = abono TC (monto negativo en valorCuota)
    const isPago = descStr.toUpperCase().includes('PAGO TARJETA CMR');
    // Para cuotas: usar valorCuota como monto cobrado este mes
    // Para contado (cuotasPend=0, monto=valorCuota): usar monto
    // Para pagos: valorCuota es negativo → abono
    let amountToUse = isPago ? Math.abs(valorCuota) * -1 : (valorCuota !== 0 ? Math.abs(valorCuota) : monto);

    // Saltar filas sin monto útil
    if (!amountToUse) continue;

    // Titular/Adicional → mapear a persona
    const titularRaw = COL.titular >= 0 ? String(row[COL.titular] || '').trim() : 'Titular';
    const isAdicional = titularRaw.toUpperCase().includes('ADICIONAL');
    // Persona: titular → primera persona del state, adicional → segunda
    const personDefault = isAdicional
      ? (state.persons[1] || state.persons[0])
      : (state.persons[0]);

    // Fecha
    const date = parseDate(row[COL.fecha]);

    // Cuotas: construir string tipo "1/3" si hay cuotas pendientes
    let cuotasStr = '';
    if (cuotasPend > 0 && monto > 0 && valorCuota > 0) {
      const totalCuotas = Math.round(monto / valorCuota);
      const cuotaActual = totalCuotas - cuotasPend;
      cuotasStr = `${cuotaActual}/${totalCuotas}`;
    }

    // Categoría automática: PAGO TARJETA → abono TC
    let category = null;
    if (isPago) category = 'AJUSTES > Abono TC';

    // Para el billAmount usar suma de montos cobrados (excluyendo pagos)
    if (!isPago) billAmount += amountToUse;

    const parts = extractDescParts(descStr);
    movements.push({
      id: 'mov_' + Math.random().toString(36).slice(2, 10),
      bankCategory: titularRaw,
      date: date ? date.toISOString().slice(0, 10) : null,
      descriptionRaw: descStr,
      description: parts.clean,
      userNote: parts.note,
      cuotas: cuotasStr,
      amount: amountToUse,
      category: category,
      person: personDefault,
      personSplit: null,
      comment: '',
      titular: titularRaw
    });
  }

  // Determinar mes desde nombre de archivo o primera fecha
  const firstDate = movements.find(m => m.date)?.date;
  let monthId, monthLabel, year = null, monthNum = null;
  const fn = fileName.toUpperCase();
  const re = /(ENE|FEB|MAR|ABR|MAY|JUN|JUL|AGO|SEP|OCT|NOV|DIC|ENERO|FEBRERO|MARZO|ABRIL|MAYO|JUNIO|JULIO|AGOSTO|SEPTIEMBRE|OCTUBRE|NOVIEMBRE|DICIEMBRE)\D*(\d{2,4})/i;
  const mMatch = fn.match(re);
  if (mMatch) {
    const mm = mMatch[1].slice(0, 3).toUpperCase();
    const yy = mMatch[2].length === 4 ? mMatch[2].slice(2) : mMatch[2];
    monthId = mm + yy;
    monthLabel = mm + ' 20' + yy;
    year = parseInt('20' + yy);
    monthNum = MONTH_NAMES.indexOf(mm);
  } else if (firstDate) {
    const d = parseISO(firstDate);
    monthNum = d.getMonth();
    year = d.getFullYear();
    monthId = MONTH_NAMES[monthNum] + String(year).slice(2);
    monthLabel = MONTH_NAMES[monthNum] + ' ' + year;
  } else {
    monthId = 'FAL_' + Date.now();
    monthLabel = 'Falabella sin fecha';
  }

  return {
    id: monthId,
    label: monthLabel + ' · Falabella',
    year,
    monthNum,
    billDate: firstDate || null,
    billAmount: Math.round(billAmount),
    payMin: 0,
    payDate: null,
    fileName,
    bank: 'falabella',
    importedAt: new Date().toISOString(),
    movements
  };
}

function parseRows(rows, fileName) {
  let headerIdx = -1, dataStartIdx = -1;
  let billDate = null, billAmount = 0, payMin = 0, payDate = null;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i] || [];
    const rowText = row.map(x => x == null ? '' : String(x)).join('|').toUpperCase();
    if (rowText.includes('MONTO FACTURADO') && rowText.includes('PAGO M')) {
      const next = rows[i+1] || [];
      const nums = next.filter(v => typeof v === 'number' || (v && !isNaN(parseAmount(v)) && parseAmount(v) > 0));
      const dates = [];
      next.forEach(v => {
        const d = parseDate(v);
        if (d) dates.push(d);
      });
      if (nums.length >= 1) billAmount = parseAmount(nums[0]);
      if (nums.length >= 2) payMin = parseAmount(nums[1]);
      if (dates.length >= 1) billDate = dates[0];
      if (dates.length >= 2) payDate = dates[1];
    }
    if (rowText.includes('CATEGOR') && rowText.includes('DESCRIPCI') && rowText.includes('CUOTAS') && rowText.includes('MONTO')) {
      headerIdx = i;
      dataStartIdx = i + 1;
      break;
    }
  }

  if (headerIdx === -1) {
    throw new Error('No se encontró la tabla de movimientos. ¿Es un archivo de facturación válido?');
  }

  const COL_CAT = 1, COL_DATE = 2, COL_DESC = 3, COL_CUOTAS = 6, COL_AMOUNT = 7;
  const movements = [], futuras = [];

  for (let i = dataStartIdx; i < rows.length; i++) {
    const row = rows[i];
    if (!row) continue;
    const cat = row[COL_CAT];
    const desc = row[COL_DESC];
    const amount = parseAmount(row[COL_AMOUNT]);
    if (!desc || !amount) continue;

    const catUpper = cat ? String(cat).toUpperCase() : '';
    const cuotasRaw = row[COL_CUOTAS] ? String(row[COL_CUOTAS]).trim() : '01/01';
    const cuotaMatch = cuotasRaw.match(/^0+\/(\d+)$/);
    // Compras en cuotas que todavía no se cobran (cuota 0/N): no son gasto de
    // este mes, pero se guardan aparte para "Lo que viene"
    if ((cuotaMatch && parseInt(cuotaMatch[1]) > 1) || (catUpper.includes('INFORMACI') && catUpper.includes('CUOTA'))) {
      const f = parseDate(row[COL_DATE]);
      if (cuotaMatch) futuras.push({ date: f ? f.toISOString().slice(0, 10) : null, description: extractDescParts(desc).clean, cuotas: cuotasRaw, amount });
      continue;
    }

    const date = parseDate(row[COL_DATE]);
    const parts = extractDescParts(desc);

    movements.push({
      id: 'mov_' + Math.random().toString(36).slice(2, 10),
      bankCategory: cat ? String(cat).trim() : '',
      date: date ? date.toISOString().slice(0,10) : null,
      descriptionRaw: String(desc).trim(),
      description: parts.clean,
      userNote: parts.note,
      cuotas: cuotasRaw,
      amount: amount,
      category: null,
      person: state.persons[0] || 'SEBA',
      personSplit: null,
      comment: ''
    });
  }

  // Determinar id del mes
  let monthId, monthLabel;
  if (billDate) {
    const m = billDate.getMonth(), y = billDate.getFullYear();
    monthId = MONTH_NAMES[m] + String(y).slice(2);
    monthLabel = MONTH_NAMES[m] + ' ' + y;
  } else {
    const fn = fileName.toUpperCase();
    const re = /(ENE|FEB|MAR|ABR|MAY|JUN|JUL|AGO|SEP|OCT|NOV|DIC|ENERO|FEBRERO|MARZO|ABRIL|MAYO|JUNIO|JULIO|AGOSTO|SEPTIEMBRE|OCTUBRE|NOVIEMBRE|DICIEMBRE)\D*(\d{2,4})/i;
    const m = fn.match(re);
    if (m) {
      const mm = m[1].slice(0,3).toUpperCase();
      const yy = m[2].length === 4 ? m[2].slice(2) : m[2];
      monthId = mm + yy;
      monthLabel = mm + ' 20' + yy;
    } else {
      monthId = 'M_' + Date.now();
      monthLabel = 'Mes sin fecha';
    }
  }

  return {
    id: monthId,
    label: monthLabel,
    year: billDate ? billDate.getFullYear() : null,
    monthNum: billDate ? billDate.getMonth() : null,
    billDate: billDate ? billDate.toISOString().slice(0,10) : null,
    billAmount: billAmount,
    payMin: payMin,
    payDate: payDate ? payDate.toISOString().slice(0,10) : null,
    fileName: fileName,
    importedAt: new Date().toISOString(),
    futuras: futuras,
    movements: movements
  };
}

/* ============================================================
   AUTO-CATEGORIZACIÓN
   ============================================================ */
function autoCategorize(desc) {
  const u = (desc || '').toUpperCase();
  let best = null, bestLen = 0;
  for (const [frag, cat] of Object.entries(state.rules)) {
    if (u.includes(frag.toUpperCase()) && frag.length > bestLen) {
      best = cat;
      bestLen = frag.length;
    }
  }
  return best;
}

// Devuelve { cat, confident } — confident=false si el match fue por un fragmento corto/ambiguo
/* ── Qué tan seguro es un tipo ──
   Manda tu historial: cómo clasificaste antes ESE comercio. Las reglas por texto
   solo se usan si nunca lo has tenido. (Antes se dudaba de todo nombre de menos
   de 6 letras, por eso ALBOS preguntaba siempre.) */
function indiceCats(sinMes) {   // comercio → tipos usados, del más antiguo al más nuevo, sin los que siguen en duda
  const o = {};
  sortedMonths().forEach(mes => { if (mes.id === sinMes) return; (mes.movements || []).slice().sort((p, q) => (p.date || '').localeCompare(q.date || '')).forEach(x => {
    if (!x.category || x.autoUncertain || isAdjustment(x.category)) return;
    const k = merchKey(x); if (k) (o[k] = o[k] || []).push(x.category);
  }); });
  return o;
}
function segunHistorial(key, idx) {   // { cat, n, seguro } o null
  const L = (idx || {})[key] || [], regla = (state.rules || {})[key];
  if (!L.length) return regla ? { cat: regla, n: 0, seguro: true } : null;
  const c = {}; L.forEach(x => { c[x] = (c[x] || 0) + 1; });
  const O = Object.entries(c).sort((p, q) => q[1] - p[1]), [top, n] = O[0];
  if (O.length === 1) return regla && regla !== top ? { cat: regla, n, seguro: false } : { cat: top, n, seguro: n >= 2 || regla === top };
  if (n >= 5 && n / L.length >= .8) return { cat: top, n, seguro: !regla || regla === top };
  // Comercio que has usado para cosas distintas: vale lo último que le enseñaste
  const cat = regla && c[regla] ? regla : top, u = L.slice(-3);
  return { cat, n: c[cat], seguro: u.length === 3 && u.every(x => x === cat) };
}
/* Tipos que se ven raros: la app los puso por una palabra suelta ("CASA MATRIZ"),
   pero contradicen lo que sabes de ese comercio, o las otras cuotas de la compra.
   No se tocan los que elegiste a mano (tipoOk) ni los que tienen comentario tuyo. */
let _raros = null;   // se vacía en cada render
function rarosDe(month) {
  if (!_raros) _raros = { cad: comprasSeguidas().filter(x => x.cuotas), m: {} };
  if (_raros.m[month.id]) return _raros.m[month.id];
  const idx = indiceCats(month.id), o = _raros.m[month.id] = {}, cadenas = _raros.cad;
  (month.movements || []).forEach(m => {
    if (!m.category || m.tipoOk || m.comment || m.userNote || m.autoUncertain || m.excluded || isAdjustment(m.category)) return;
    if (esCuotas(m)) {
      const x = cadenas.find(q => q.L.some(z => z.m === m)), r = x && x.L.filter(z => z.m !== m && z.m.category && z.m.category !== m.category && (z.m.comment || z.m.userNote || z.m.tipoOk)).pop();
      if (r) o[m.id] = { cat: r.m.category, por: 'Las otras cuotas son ' + catCorta(r.m.category) };
      return;
    }
    const k = merchKey(m), L = idx[k] || [], regla = (state.rules || {})[k], h = segunHistorial(k, idx); if (!L.length || !h) return;
    const veces = L.filter(c => c === h.cat).length;
    if (h.cat !== m.category && ((regla && !L.includes(m.category) && regla === h.cat) || (veces >= 5 && veces / L.length >= .8)))
      o[m.id] = { cat: h.cat, por: `Antes lo clasificaste como ${catCorta(h.cat)}` };
  });
  return o;
}
function esDudoso(m, idx) {
  if (!m.autoUncertain || !m.category) return false;
  const h = segunHistorial(merchKey(m), idx);
  return !(h && h.seguro && h.cat === m.category);
}
// Para un movimiento sin tipo: { cat, seguro, por }
function sugerenciaDe(m, idx, memo) {
  const k = merchKey(m); if (memo && k in memo) return memo[k];
  const h = segunHistorial(k, idx); let r = null;
  if (h) r = { cat: h.cat, seguro: h.seguro, por: h.n ? `Lo clasificaste así ${h.n} ${h.n === 1 ? 'vez' : 'veces'}` : 'Lo aprendió de ti' };
  else { const p = parecidoA(m); if (p) r = { cat: p.cat, seguro: false, por: `Se parece a ${p.com}` }; }
  if (memo) memo[k] = r;
  return r;
}

function autoCategorizeWithConfidence(desc, idx) {
  const h = idx && segunHistorial(extractMerchantKey(desc), idx);
  if (h) return { cat: h.cat, confident: h.seguro };
  const u = (desc || '').toUpperCase();
  let best = null, bestLen = 0, bestFrag = '';
  for (const [frag, cat] of Object.entries(state.rules)) {
    if (u.includes(frag.toUpperCase()) && frag.length > bestLen) {
      best = cat;
      bestLen = frag.length;
      bestFrag = frag;
    }
  }
  if (!best) return null;
  // Confianza: alta si el fragmento tiene ≥6 caracteres o ≥2 palabras
  const words = bestFrag.trim().split(/\s+/).length;
  // y si el nombre parte así: "CASA MATRIZ" no dice nada de "CASINO CASA MATRIZ"
  const parte = u.split('*').some(t => t.trim().startsWith(bestFrag.toUpperCase()));
  const confident = parte && (bestFrag.length >= 6 || words >= 2);
  return { cat: best, confident };
}

function autoAssignPerson(desc) {
  // Devuelve { person, split } o null si no hay regla
  if (!state.personRules) return null;
  const u = (desc || '').toUpperCase();
  let best = null, bestLen = 0;
  for (const [frag, rule] of Object.entries(state.personRules)) {
    if (u.includes(frag.toUpperCase()) && frag.length > bestLen) {
      best = rule;
      bestLen = frag.length;
    }
  }
  return best;
}

function applyAutoCategorize(movs) {
  let auto = 0, manual = 0, uncertain = 0;
  const idx = indiceCats();
  movs.forEach(m => {
    if (!m.category && esPagoTC(m)) m.category = 'AJUSTES > Abono TC';   // un pago nunca es gasto
    if (!m.category) {
      const result = autoCategorizeWithConfidence(m.descriptionRaw || m.description, idx);
      if (result) {
        m.category = result.cat;
        auto++;
        if (!result.confident) {
          m.autoUncertain = true; // marca * para revisar
          uncertain++;
        }
      } else {
        manual++;
      }
    }
    const pRule = autoAssignPerson(m.descriptionRaw || m.description);
    if (pRule) {
      if (pRule.split) {
        m.personSplit = {...pRule.split};
        m.person = Object.keys(pRule.split)[0];
      } else if (pRule.person) {
        m.person = pRule.person;
        m.personSplit = null;
      }
    }
  });
  return { auto, manual, uncertain };
}

/* ============================================================
   CARGA DE ARCHIVOS
   ============================================================ */
/* Volver a cargar un mes que ya existe NO lo reemplaza: se cruza cargo a cargo.
   Los que calzan se quedan tal como los tienes (categoría, persona, comentario,
   fecha corregida, pagos, boleta, registro, id). Los nuevos se agregan. Los que
   ya no vienen en el archivo se conservan, salvo que el usuario pida quitarlos. */
function fusionarMes(viejos, nuevos) {
  const txt = x => String(x.descriptionRaw || x.description || '').toUpperCase().replace(/\s+/g, ' ').trim();
  const fecha = x => x.dateOrig || x.date || '';
  const cuo = x => { const c = String(x.cuotas || '').match(/^(\d+)\/(\d+)$/); return c && +c[2] > 1 ? +c[1] + '/' + +c[2] : ''; };
  const par = new Map(), libres = new Set(viejos);
  const pasada = (clave, soloUnicos) => {
    const V = {}, N = {};
    libres.forEach(v => { (V[clave(v)] = V[clave(v)] || []).push(v); });
    nuevos.forEach(n => { if (!par.has(n)) (N[clave(n)] = N[clave(n)] || []).push(n); });
    Object.keys(N).forEach(k => {
      if (!V[k] || (soloUnicos && (V[k].length > 1 || N[k].length > 1))) return;
      N[k].forEach((n, i) => { const v = V[k][i]; if (v) { par.set(n, v); libres.delete(v); } });
    });
  };
  pasada(x => [fecha(x), txt(x), x.amount, cuo(x)].join('|'));          // idéntico
  pasada(x => [txt(x), x.amount, cuo(x)].join('|'));                    // el banco movió la fecha
  pasada(x => [fecha(x), x.amount, cuo(x)].join('|'), true);            // el banco cambió el nombre
  const agregados = [];
  const movements = nuevos.map(n => {
    const v = par.get(n);
    if (!v) { agregados.push(n); return n; }
    if (!v.category && n.category) { v.category = n.category; if (n.autoUncertain) v.autoUncertain = true; }
    return v;
  });
  return { movements, iguales: par.size, agregados, faltan: [...libres] };
}

let _cargaOk = null;
function preguntarCarga(mes, r) {
  const lista = L => `<div class="cg-list">${L.map(x => `<div><em>${x.date ? fmtDate(x.date) : '—'}</em><span>${escapeHtml(x.description)}</span><i>${fmtCLP(x.amount)}</i></div>`).join('')}</div>`;
  const pl = (n, uno, varios) => n === 1 ? uno : varios;
  document.getElementById('cargaTit').textContent = 'Actualizar ' + mes.label;
  document.getElementById('cargaBody').innerHTML =
    `<p class="cg-p">Ya tenías este mes. Se queda todo lo que hiciste: categorías, personas, comentarios, fechas, pagos y boletas.</p>
     ${r.iguales ? '' : '<p class="cg-p cg-mal">Ningún cargo de este archivo coincide con lo que tienes. Revisa que sea el archivo correcto.</p>'}
     <div class="cg-n"><b>${r.iguales}</b> ${pl(r.iguales, 'cargo sigue igual', 'cargos siguen igual')}</div>
     <div class="cg-n"><b>${r.agregados.length}</b> ${pl(r.agregados.length, 'cargo nuevo', 'cargos nuevos')}</div>${r.agregados.length ? lista(r.agregados) : ''}
     ${r.faltan.length ? `<div class="cg-n"><b>${r.faltan.length}</b> ${pl(r.faltan.length, 'que tienes no viene en este archivo', 'que tienes no vienen en este archivo')}</div>${lista(r.faltan)}
       <label class="cg-chk"><input type="checkbox" id="cargaQuitar"> ${pl(r.faltan.length, 'Quitarlo', 'Quitarlos')} del mes</label>` : ''}`;
  document.getElementById('cargaModal').classList.add('visible');
  return new Promise(ok => { _cargaOk = ok; });
}
function responderCarga(si) {
  const q = document.getElementById('cargaQuitar'), ok = _cargaOk; _cargaOk = null;
  document.getElementById('cargaModal').classList.remove('visible');
  if (ok) ok(si ? { quitar: !!(q && q.checked) } : null);
}

/* ============================================================
   COMPRAS EN DÓLARES: estado de cuenta internacional (PDF)
   ============================================================
   La cartola nacional trae todo lo internacional en una línea, "TRASPASO DEUDA
   INTERNACIONAL", fechada el día en que vencía el estado internacional. Con su PDF
   esa línea se cambia por sus compras, en pesos y sumando lo mismo:
     mes.abiertas[idLinea] = { mov: la línea original, est }   para volver atrás
     compra.intl = { de: idLinea, usd }
   Si el PDF llega antes que su cartola, espera en state.intl[fecha de cierre]. */
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const esTraspaso = x => /TRASPASO DEUDA INTERNAC/i.test(x.descriptionRaw || x.description || '') && x.amount > 0;
const fmtUS = v => 'US$ ' + Math.abs(v).toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
async function filasPdf(file) {   // [[{x, t}]] de arriba a abajo
  if (!window.pdfjsLib) {
    await new Promise((ok, mal) => { const s = document.createElement('script'); s.src = PDFJS + 'pdf.min.js'; s.onload = ok; s.onerror = () => mal(new Error('no pude abrir el lector de PDF. Revisa tu conexión.')); document.head.appendChild(s); });
    pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
  }
  let doc;
  try { doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise; }
  catch (e) { throw new Error(e && e.name === 'PasswordException' ? 'el PDF tiene clave. Guárdalo sin clave y vuelve a subirlo.' : 'no pude leer el PDF.'); }
  const out = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const T = (await (await doc.getPage(p)).getTextContent()).items.filter(i => i.str.trim()).map(i => ({ x: i.transform[4], y: i.transform[5], t: i.str.trim() })).sort((a, b) => b.y - a.y || a.x - b.x);
    let fila = null, y = null;
    T.forEach(i => { if (!fila || y - i.y > 3) { out.push(fila = []); y = i.y; } fila.push({ x: i.x, t: i.t }); });
  }
  return out.map(f => f.sort((a, b) => a.x - b.x));
}
function leerInternacional(filas) {
  const txt = filas.map(f => f.map(c => c.t).join(' ')), todo = txt.join('\n');
  if (!/ESTADO DE CUENTA\s+INTERNACIONAL/i.test(todo)) throw new Error(/ESTADO DE CUENTA/i.test(todo) ? 'este es el estado de cuenta nacional. Para ese mes carga el Excel. En PDF solo sirve el internacional.' : 'no parece un estado de cuenta internacional.');
  const num = s => /^-?[\d.]+,\d{2}$/.test(s) ? parseFloat(s.replace(/\./g, '').replace(',', '.')) : null, iso = s => { const [d, m, y] = s.split('/'); return `${y.length === 2 ? '20' + y : y}-${m}-${d}`; };
  const ult = re => { const f = filas.find((f, i) => re.test(txt[i])); if (!f) return null; const n = (f.map(c => c.t).join(' ').match(/-?[\d.]+,\d{2}/g) || []).map(num); return n.length ? n[n.length - 1] : null; };
  const fechas = (todo.match(/\b\d{2}\/\d{2}\/\d{4}\b/g) || []).map(iso).sort(), hasta = fechas[fechas.length - 1], cierre = (i => i < 0 ? null : iso(txt[i].match(/\d{2}\/\d{2}\/\d{4}/)[0]))(txt.findIndex(t => /FECHA ESTADO DE CUENTA.*\d{2}\/\d{2}\/\d{4}/i.test(t)));
  if (!hasta || !cierre) throw new Error('no encontré las fechas en el PDF.');
  const cab = filas.find(f => f.some(c => /^CIUDAD$/i.test(c.t))), xc = cab ? cab.find(c => /^CIUDAD$/i.test(c.t)).x : 377, compras = []; let traspaso = null, suma = 0, enCargos = false;
  filas.forEach((f, i) => {
    if (/COMISIONES, OTROS CARGOS/i.test(txt[i])) { enCargos = true; return; }
    const k = f.findIndex(c => /^\d{2}\/\d{2}\/\d{2}$/.test(c.t)), usd = f.length ? num(f[f.length - 1].t) : null; if (k < 0 || usd === null) return;
    const desc = f.slice(k + 1).filter(c => c.x < xc - 4 && num(c.t) === null).map(c => c.t).join(' ').replace(/\s+/g, ' ').trim(), fecha = iso(f[k].t);
    if (/TRASPASO/i.test(desc)) { traspaso = { fecha, usd: Math.abs(usd) }; return; }
    if (usd < 0 && /PAGO|ABONO|CANCELADO/i.test(desc)) return;
    if (!enCargos) suma += usd;
    compras.push({ fecha, desc: desc.replace(/\s+(?=[A-Z0-9]*\d)[A-Z0-9]{8,}$/, '').replace(/\s*\*$/, '') || 'Cargo internacional', usd });
  });
  const dice = ult(/TOTAL DE COMPRAS/i), total = ult(/DEUDA TOTAL/i);
  if (dice !== null && Math.abs(dice - suma) > .02) throw new Error(`no pude leer todas las compras: suman ${fmtUS(suma)} y el banco dice ${fmtUS(dice)}.`);
  return { cierre, hasta, total: total === null ? suma : total, compras, traspaso };
}
// La línea de la cartola que corresponde a un vencimiento
function lineaTraspaso(fecha, usd) {
  for (const mes of Object.values(state.months)) {
    if (mes.bank === 'falabella') continue;
    const L = (mes.movements || []).concat(Object.values(mes.abiertas || {}).map(q => q.mov));
    const x = L.find(x => esTraspaso(x) && x.date && diasEntre(x.date, fecha) <= 8 && x.amount / usd > 500 && x.amount / usd < 1800);
    if (x) return { mes, x };
  }
  return null;
}
const TIPO_INTL = [[/ANTHROPIC|CLAUDE|OPENAI|CHATGPT|SPOTIFY|APPLE\.COM|ICLOUD|GOOGLE|YOUTUBE|NETFLIX|DISNEY|\bHBO|MAX\.COM|PRIME|CANVA|ADOBE|MICROSOFT|GITHUB|CURSOR|NOTION|DROPBOX|PLAYSTATION|STEAM/i, 'FINANZAS > Seguros y suscripciones'],
  [/AIRBNB|BOOKING|HOTEL|HOSTEL|EXPEDIA|TICKET|AIRLINE|LATAM/i, 'SALIR > Salidas y eventos'], [/UBER|CABIFY|99APP|METRO/i, 'MOVILIDAD > Uber y transporte'], [/ALIEXPRESS|AMAZON|SHEIN|TEMU|EBAY/i, 'COMPRAS > Otras compras']];
function abrirTraspaso(mes, mov, est) {
  const tc = mov.amount / est.total, L = est.compras.slice(), resto = Math.round((est.total - L.reduce((s, c) => s + c.usd, 0)) * 100) / 100;
  if (Math.abs(resto) > .02) L.push({ fecha: mov.date, desc: resto > 0 ? 'Saldo internacional anterior' : 'Pago en dólares', usd: resto, cat: 'FINANZAS > Deuda internacional' });
  const H = L.map((c, i) => ({ id: `${mov.id}_${i}`, date: c.fecha, description: c.desc, descriptionRaw: c.desc, bankCategory: mov.bankCategory, cuotas: '01/01', amount: Math.round(c.usd * tc), category: c.cat || null,
    person: mov.person, personSplit: mov.personSplit ? { ...mov.personSplit } : null, comment: '', userNote: null, intl: { de: mov.id, usd: c.usd } }));
  // El redondeo va a la compra más grande: la suma tiene que ser la del banco
  H.slice().sort((p, q) => q.amount - p.amount)[0].amount += mov.amount - H.reduce((s, x) => s + x.amount, 0);
  applyAutoCategorize(H);
  H.forEach(x => { if (x.category) return; const r = TIPO_INTL.find(([re]) => re.test(x.description)); if (r) { x.category = r[1]; x.autoUncertain = true; } });
  mes.movements.splice(mes.movements.indexOf(mov), 1, ...H);
  mes.abiertas = { ...(mes.abiertas || {}), [mov.id]: { mov, est } };
}
// Abre lo que se pueda con los PDF guardados. Devuelve las líneas abiertas
function aplicarInternacional() {
  const out = [];
  Object.entries(state.intl || {}).forEach(([k, est]) => {
    if (!est.compras.length || !(est.total > 0)) return;
    const z = lineaTraspaso(est.hasta, est.total); if (!z) return;
    if (z.mes.movements.includes(z.x)) { if (z.x.cobro) return; abrirTraspaso(z.mes, z.x, est); out.push({ mes: z.mes.id, id: z.x.id }); }
    delete state.intl[k];
  });
  return out;
}
// Lo que vino en el Excel: las compras en dólares vuelven a ser una sola línea
function movsBanco(mes) {
  const A = mes.abiertas || {}, ya = new Set();
  return (mes.movements || []).map(x => { const d = x.intl && A[x.intl.de]; if (!d) return x; if (ya.has(x.intl.de)) return null; ya.add(x.intl.de); return d.mov; }).filter(Boolean);
}
// Al recargar el Excel se compara contra la línea original y se vuelve a abrir
function reabrir(mes, antes) {
  const A = antes.abiertas || {}, dentro = {};
  (antes.movements || []).forEach(x => { if (x.intl && A[x.intl.de]) (dentro[x.intl.de] = dentro[x.intl.de] || []).push(x); });
  mes.movements = mes.movements.flatMap(x => dentro[x.id] || [x]);
  const quedan = Object.fromEntries(Object.entries(A).filter(([id]) => mes.movements.some(x => x.intl && x.intl.de === id)));
  if (Object.keys(quedan).length) mes.abiertas = quedan; else delete mes.abiertas;
}
async function cargarInternacional(file) {
  const est = leerInternacional(await filasPdf(file)), lin = est.traspaso && lineaTraspaso(est.traspaso.fecha, est.traspaso.usd);
  if (!est.compras.length) return { est, vacio: true };
  const z = lineaTraspaso(est.hasta, est.total);
  if (z && !z.mes.movements.includes(z.x)) return { est, ya: { mes: z.mes.id, id: z.x.id } };
  if (lin) est.tc = lin.x.amount / est.traspaso.usd;
  state.intl = { ...(state.intl || {}), [est.cierre]: est };
  return { est };
}
function volverUnaLinea(mesId, id) {
  const mes = state.months[mesId], d = mes && mes.abiertas && mes.abiertas[id]; if (!d) return;
  if (!confirm('¿Volver a dejarlo en una sola línea? Se pierden los tipos y nombres que les pusiste a estas compras.')) return;
  mes.movements = movsBanco({ movements: mes.movements, abiertas: { [id]: d } }); delete mes.abiertas[id];
  if (!Object.keys(mes.abiertas).length) delete mes.abiertas;
  saveState(); irPortada(); renderAll(); toast('✓ Quedó en una sola línea');
}
function confirmarIntl(mesId, id) {
  const L = state.months[mesId].movements.filter(x => x.intl && x.intl.de === id && x.category && x.autoUncertain);
  aplicarTipos(L.map(m => ({ m, cat: m.category })), `${L.length} ${L.length === 1 ? 'tipo confirmado' : 'tipos confirmados'}`);
}
function paginaIntl() {
  const mes = state.months[_pag.k], d = mes && mes.abiertas && mes.abiertas[_pag.id];
  if (!d) return '<div class="pg-h"><h2>Compras en dólares</h2></div><div class="card r2-card"><div class="rg-vacio">Ya no está abierta.</div></div>';
  const L = mes.movements.filter(x => x.intl && x.intl.de === _pag.id).sort((p, q) => q.amount - p.amount), duda = L.filter(x => x.category && x.autoUncertain).length;
  return `<div class="pg-h"><h2>Compras en dólares</h2><p>Se cobraron en la cartola de ${escapeHtml(nombreMes(mes).toLowerCase())}. ${fmtUS(d.est.total)} a ${fmtCLP(d.mov.amount / d.est.total)} por dólar.</p><div class="pg-v">${fmtCLP(d.mov.amount)}</div></div>
    <div class="card r2-card">${duda ? `<button class="dv-todas" onclick="confirmarIntl('${mes.id}','${_pag.id}')">${duda === 1 ? 'El tipo está bien' : `Los ${duda} tipos están bien`}</button>` : ''}
      ${L.map(x => `<div class="in-f"><button class="in-n" onclick="openMovDetail('${mes.id}','${x.id}')"><span>${escapeHtml(x.comment || cleanMerchant(x.description))}<small>${fmtDia(x.date)} · ${x.intl.usd < 0 ? '−' : ''}${fmtUS(x.intl.usd)}</small></span><i>${fmtCLP(x.amount)}</i></button>
        <button class="in-t ${x.category && !x.autoUncertain ? '' : 'duda'}" onclick="openCatModal('${x.id}','${mes.id}')">${x.category ? escapeHtml(catCorta(x.category)) + (x.autoUncertain ? '?' : '') : 'Elegir tipo'}</button></div>`).join('')}</div>
    <button class="r2-link cq-z" onclick="volverUnaLinea('${mes.id}','${_pag.id}')">Volver a dejarlo en una sola línea</button>`;
}

async function handleFileLoad(event) {
  const files = Array.from(event.target.files);
  if (!files.length) return;
  let totalAuto = 0, totalManual = 0, totalUncertain = 0, monthsLoaded = [], actualizados = [], heredados = [], cancelados = 0;
  const pdfs = [];

  for (const file of files) {
    try {
      if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') { pdfs.push(await cargarInternacional(file)); continue; }
      const monthData = await parseExcelFile(file);
      const stats = applyAutoCategorize(monthData.movements);
      heredados.push(...heredarReparto(monthData));
      stats.manual = monthData.movements.filter(m => !m.category).length; stats.uncertain = monthData.movements.filter(m => m.autoUncertain).length;
      // Dos bancos pueden tener el mismo mes: cada uno va en su propio documento
      const otro = state.months[monthData.id];
      if (otro && (otro.bank || '') !== (monthData.bank || '')) monthData.id += monthData.bank === 'falabella' ? 'F' : 'B';
      const viejo = state.months[monthData.id];
      if (viejo) {
        // Se previsualiza sobre una copia: si cancelas, no cambia nada
        const resp = await preguntarCarga(monthData, fusionarMes(JSON.parse(JSON.stringify(movsBanco(viejo))), monthData.movements));
        if (!resp) { cancelados++; continue; }
        const mes = state.months[monthData.id] || viejo;   // pudo llegar un cambio del otro aparato
        const r = fusionarMes(movsBanco(mes), monthData.movements);
        const datos = Object.fromEntries(Object.entries(monthData).filter(([, v]) => v !== null && v !== undefined && v !== ''));
        state.months[monthData.id] = { ...mes, ...datos, movements: r.movements.concat(resp.quitar ? [] : r.faltan) };
        reabrir(state.months[monthData.id], mes);
        if (resp.quitar) await deleteReceiptsOfMonth({ movements: r.faltan });
        actualizados.push(`${monthData.label}: ${r.agregados.length} ${r.agregados.length === 1 ? 'nuevo' : 'nuevos'}, ${r.iguales} conservados${resp.quitar && r.faltan.length ? `, ${r.faltan.length} fuera` : ''}`);
        continue;
      }
      state.months[monthData.id] = monthData;
      totalAuto += stats.auto; totalManual += stats.manual; totalUncertain += stats.uncertain || 0;
      monthsLoaded.push(monthData.label);
    } catch (err) {
      toast(`Error en ${file.name}: ${err.message}`);
      console.error(err);
    }
  }

  event.target.value = '';
  const abiertas = aplicarInternacional();
  if (monthsLoaded.length || actualizados.length || pdfs.length) { saveState(); await revisarRegistro(); }
  else if (cancelados) toast('No se cambió nada');
  if (actualizados.length && !monthsLoaded.length) toast('✓ ' + actualizados.join(' · '));
  if (monthsLoaded.length) {
    let msg = `✓ ${monthsLoaded.length} mes(es) · ${totalAuto} auto-categorizado(s) · ${totalManual} pendientes`;
    if (totalUncertain > 0) msg += ` · ${totalUncertain} por confirmar`;
    toast(msg + (heredados.length ? ` · siguen divididas: ${lista([...new Set(heredados)])}` : ''));
  }
  renderAll();
  // Compras en dólares: si se abrió una línea, se muestra para revisar los tipos
  const ya = pdfs.map(p => p.ya).filter(Boolean)[0], ver = abiertas[abiertas.length - 1] || ya, esp = pdfs.filter(p => state.intl && state.intl[p.est.cierre])[0];
  if (ver) { irPagina({ t: 'intl', k: ver.mes, id: ver.id }); toast(abiertas.length ? '✓ La deuda internacional quedó abierta en sus compras' : 'Ese PDF ya estaba cargado'); }
  else if (esp) toast(`✓ Guardado. ${fmtUS(esp.est.total)} que se cobran el ${fmtDia(esp.est.hasta)}. Se abrirá al cargar esa cartola`);
  else if (pdfs.some(p => p.vacio)) toast('Ese PDF no trae compras en dólares');
}

/* ============================================================
   FORMATO Y COLOR
   ============================================================ */
function fmtCLP(n) {
  if (n == null || isNaN(n)) return '0';
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(Math.round(n));
  return sign + '$' + abs.toLocaleString('es-CL');
}
function fmtCLPshort(n) {
  if (n == null || isNaN(n)) return '0';
  const abs = Math.abs(n);
  if (abs >= 1000000) return (n/1000000).toFixed(1).replace('.0','') + 'M';
  if (abs >= 1000) return Math.round(n/1000) + 'k';
  return Math.round(n).toString();
}
// 'YYYY-MM-DD' se lee como fecha LOCAL. new Date('2026-12-07') es medianoche UTC,
// y en Chile (UTC-3/-4) eso todavía es el día 6: se mostraba todo un día antes.
function parseISO(iso) {
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(iso);
}
function fmtDate(iso) {
  if (!iso) return '—';
  const d = parseISO(iso);
  return d.getDate().toString().padStart(2,'0') + '/' + (d.getMonth()+1).toString().padStart(2,'0');
}
function formatCuotas(c) {
  if (!c) return '—';
  const m = c.match(/^(\d+)\/(\d+)$/);
  if (!m) return c;
  const act = parseInt(m[1]), tot = parseInt(m[2]);
  if (tot === 1) return '<span style="color:var(--text-3)">·</span>';
  const remaining = tot - act;
  const color = remaining > 6 ? 'var(--red)' : remaining > 2 ? 'var(--yellow)' : 'var(--text-2)';
  return `<span style="color:${color}" title="${remaining} cuota(s) restante(s)">${act}/${tot}</span>`;
}

function groupColor(group) {
  // Grupos custom guardan su color hex directamente
  if (state.customGroups && state.customGroups[group]) {
    return state.customGroups[group].color;
  }
  // Los grupos nuevos reusan colores con otro nombre (MOVILIDAD usa --g-auto)
  if (GROUPS[group] && GROUPS[group].color) return GROUPS[group].color;
  return `var(--g-${(group || 'default').toLowerCase()})`;
}
function groupOf(catStr) {
  const p = parseCategory(catStr);
  return p ? p.group : null;
}
function subOf(catStr) {
  const p = parseCategory(catStr);
  return p ? p.sub : null;
}
function isAdjustment(catStr) {
  // Las reversas NO se tratan como ajuste — se restan del total de la persona
  if (catStr === 'AJUSTES > Reversa') return false;
  return groupOf(catStr) === 'AJUSTES';
}

// Determina si un movimiento es una reversa y normaliza su monto a negativo
function isReversa(m) {
  return m.category === 'AJUSTES > Reversa';
}
/* Cuánto pesa en tu gasto algo marcado como "Reversa":
     prueba de compra (positivo)  → nada, la plata vuelve
     devolución de una prueba     → nada
     devolución de una compra tuya → descuenta lo que volvió
   Mientras no se sabe de qué compra es, no descuenta nada y se pregunta. */
function reversaAmount(m) {
  if (m.amount > 0) return 0;
  const D = devoluciones(), de = D.de[m.id];
  if (de === 'gasto') return m.amount;
  if (de) return isReversa(de.x) ? 0 : m.amount;
  return D.raices.has(raizCom(m)) ? 0 : m.amount;
}

/* ============================================================
   DEVOLUCIONES: qué devolución es de qué compra
   ============================================================
   Se guarda en los movimientos:
     devolución.devDe = id de la compra, o 'gasto' (se descuenta y ya)
     compra.prueba = true   la confirmaste como prueba (las de hasta $10.000 no hace falta)
     compra.devOk  = fecha  ya volvió por otro lado, no se espera más
     compra.devNo  = true   dijiste que NO a la suma de varias devoluciones
   Si hay una compra anterior del mismo comercio por el mismo monto exacto, se
   emparejan solas. Las demás se preguntan en la página "devoluciones". */
const raizCom = x => { const t = merchKey(x).split(' ').filter(Boolean); return (t.length > 1 && PASARELAS.has(t[0]) ? t[1] : t[0]) || ''; };
let _dv = null, _dvDe = null;
function devoluciones() {
  if (_dv && _dvDe === state.months) return _dv;
  const T = todosLosMovs().filter(({ x }) => !x.excluded && !isAdjustment(x.category) && x.date).map(({ m, x }) => ({ mes: m, x })), por = {};
  T.forEach(z => { por[z.x.id] = z; });
  const R = T.filter(z => z.x.amount < 0 && isReversa(z.x)).sort((p, q) => p.x.date.localeCompare(q.x.date));
  const C = T.filter(z => z.x.amount > 0), P = C.filter(z => isReversa(z.x));
  const de = {}, vuelto = {}, exacta = new Set();
  const unir = (r, c) => { de[r.x.id] = c; vuelto[c.x.id] = (vuelto[c.x.id] || 0) - r.x.amount; };
  const falta = c => (isReversa(c.x) ? c.x.amount : totalCompra(c.x)) - (vuelto[c.x.id] || 0);
  const sirve = (r, c) => c.x.date <= r.x.date && diasEntre(c.x.date, r.x.date) <= 200 && raizCom(c.x) === raizCom(r.x);
  R.forEach(r => { if (r.x.devDe === 'gasto') de[r.x.id] = 'gasto'; else if (r.x.devDe && por[r.x.devDe]) unir(r, por[r.x.devDe]); });
  R.filter(r => !de[r.x.id]).forEach(r => {
    const c = C.filter(c => sirve(r, c) && !vuelto[c.x.id] && !c.x.devOk && falta(c) === -r.x.amount)
      .sort((p, q) => isReversa(q.x) - isReversa(p.x) || q.x.date.localeCompare(p.x.date))[0];
    if (c) { unir(r, c); exacta.add(r.x.id); }
  });
  const abiertas = P.filter(c => !c.x.devOk && falta(c) > 0), solas = R.filter(r => !de[r.x.id]);
  // Una compra devuelta en partes: varias devoluciones que suman justo lo que falta
  const sumas = [], usadas = new Set();
  abiertas.forEach(c => {
    if (c.x.devNo) return;
    const L = R.filter(r => (!de[r.x.id] || exacta.has(r.x.id)) && !usadas.has(r.x.id) && sirve(r, c)).slice(-12), f = falta(c);
    let mejor = null;
    const busca = (i, S, s) => {
      if (S.length > 1 && s === f && S.some(r => !de[r.x.id])) { if (!mejor || S.length < mejor.length) mejor = S; return; }
      if (S.length === 4 || s >= f) return;
      for (let k = i; k < L.length; k++) busca(k + 1, S.concat(L[k]), s - L[k].x.amount);
    };
    busca(0, [], 0);
    if (mejor) { mejor.forEach(r => usadas.add(r.x.id)); sumas.push({ c, L: mejor }); }
  });
  _dvDe = state.months;
  return _dv = { de, vuelto, falta, exacta, abiertas, sumas, sueltas: solas.filter(r => !usadas.has(r.x.id)), raices: new Set(P.map(c => raizCom(c.x))),
    candidatas: r => sinRepetirCompra(C.filter(c => sirve(r, c) && !c.x.devOk && falta(c) >= -r.x.amount)).sort((p, q) => (falta(q) === -r.x.amount) - (falta(p) === -r.x.amount) || q.x.date.localeCompare(p.x.date)),
    de_: id => R.filter(r => de[r.x.id] && de[r.x.id].x && de[r.x.id].x.id === id) };
}
// De una compra en cuotas se muestra solo la primera cuota cargada
function sinRepetirCompra(L) {
  const o = {};
  L.forEach(z => { const c = esCuotas(z.x), k = c ? kCuota(z.x, c) + '|' + Math.round(z.x.amount / 10) : z.x.id; if (!o[k] || (c && c.n < esCuotas(o[k].x).n)) o[k] = z; });
  return Object.values(o);
}
// Cambia movimientos y deja el aviso con Deshacer
function cambiarDev(L, fn, msg) {
  const K = ['devDe', 'prueba', 'devOk', 'devNo'], antes = L.map(x => [x.id, K.map(k => x[k])]);
  L.forEach(fn); saveState(); renderAll();
  toast('✓ ' + msg, () => {
    const o = Object.fromEntries(antes);
    todosLosMovs().forEach(({ x }) => { if (o[x.id]) K.forEach((k, i) => { if (o[x.id][i] === undefined) delete x[k]; else x[k] = o[x.id][i]; }); });
    saveState(); renderAll();
  });
}
const movPorId = id => { const z = todosLosMovs().find(({ x }) => x.id === id); return z && z.x; };
function devSuma(i, si) {
  const s = devoluciones().sumas[i]; if (!s) return;
  if (si) cambiarDev(s.L.map(r => r.x), x => { x.devDe = s.c.x.id; }, `${s.L.length} devoluciones unidas a la compra del ${fmtDia(s.c.x.date)}`);
  else cambiarDev([s.c.x], x => { x.devNo = true; }, 'Van por separado');
}
function devUnir(rid, cid) {
  const r = movPorId(rid), c = movPorId(cid); if (!r) return;
  cambiarDev([r], x => { x.devDe = cid; }, c ? `Es de la compra del ${fmtDia(c.date)}` : 'Se descuenta de tu gasto');
}
function devPrueba(id) { cambiarDev([movPorId(id)], x => { x.prueba = true; }, 'Es una prueba. Queda esperando la devolución'); }
function devVolvio(ids) { const L = ids.map(movPorId).filter(Boolean); cambiarDev(L, x => { x.prueba = true; x.devOk = hoyISO(); }, L.length === 1 ? 'Ya volvió' : `${L.length} listas, ya volvieron`); }

let _devMas = null, _devListas = false;
// Regla de Seba: en su trabajo (FLOW B2B) prueba con artículos baratos. Hasta
// $10.000 se toma como prueba; sobre eso puede ser compra suya y se pregunta.
const TOPE_PRUEBA = 10000;
const esPrueba = x => !!x.prueba || (x.amount <= TOPE_PRUEBA && !esCuotas(x));
const esVieja = c => diasEntre(c.x.date, hoyISO()) > 180;
function paginaDevoluciones() {
  const D = devoluciones(), tot = D.abiertas.reduce((s, c) => s + D.falta(c), 0), n = D.sumas.length + D.sueltas.length;
  const nota = x => x.comment || x.userNote || '', fecha = fmtDia;
  const monto = c => fmtCLP(isReversa(c.x) ? c.x.amount : totalCompra(c.x)), ver = z => `onclick="openMovDetail('${z.mes.id}','${z.x.id}')"`;
  let h = `<div class="pg-h"><h2>Devoluciones</h2><p>Las pruebas quedan fuera de tu gasto. Si era una compra tuya, solo se descuenta lo que devolviste.</p>
    <div class="pg-v">${fmtCLP(tot)}<small>sin volver</small></div></div>`;
  const preguntas = D.sumas.map((s, i) => `<div class="dv"><div class="dv-q">¿Estas ${s.L.length} devoluciones son de la compra del ${fecha(s.c.x.date)}?</div>
      <div class="dv-r"><span>${escapeHtml(cleanMerchant(s.c.x.description))}</span><i>${monto(s.c)}</i></div>
      ${s.L.map(r => `<div class="dv-r dv-s"><span>Devuelto el ${fecha(r.x.date)}</span><i>${fmtCLP(r.x.amount)}</i></div>`).join('')}
      <div class="dv-ok">✓ Suman justo ${fmtCLP(s.L.reduce((q, r) => q - r.x.amount, 0))}</div>
      <div class="dv-a"><button class="primary" onclick="devSuma(${i},true)">Sí</button><button class="ghost" onclick="devSuma(${i},false)">No, van aparte</button></div></div>`)
    .concat(D.sueltas.slice().reverse().map(r => {
      const C = D.candidatas(r), on = _devMas === r.x.id, V = on ? C : C.slice(0, 3);
      return `<div class="dv"><div class="dv-q">¿De qué compra es esta devolución?</div>
        <div class="dv-r"><span>${escapeHtml(cleanMerchant(r.x.description))}, ${fecha(r.x.date)}${nota(r.x) ? `<small>${escapeHtml(nota(r.x))}</small>` : ''}</span><i>${fmtCLP(r.x.amount)}</i></div>
        ${V.map(c => `<button class="dv-c" onclick="devUnir('${r.x.id}','${c.x.id}')"><span>${fecha(c.x.date)}${nota(c.x) ? ' · ' + escapeHtml(nota(c.x)) : ''}<small>${D.falta(c) === -r.x.amount ? 'Completa' : `Una parte. Quedan ${fmtCLP(D.falta(c) + r.x.amount)}`}</small></span><i>${monto(c)}</i></button>`).join('')}
        ${C.length > V.length ? `<button class="r2-link dv-l" onclick="_devMas='${r.x.id}';renderResumen()">Ver ${C.length - V.length} más</button>` : ''}
        <button class="dv-c" onclick="devUnir('${r.x.id}','gasto')"><span>No está en la lista<small>Se descuenta de tu gasto de ${escapeHtml(nombreMes(r.mes))}</small></span></button></div>`;
    }));
  const fila = c => { const v = D.vuelto[c.x.id] || 0, z = c.x;
    return `<div class="dv"><button class="dv-r dv-t" ${ver(c)}><span>${escapeHtml(nota(z) || cleanMerchant(z.description))}<small>${fecha(z.date)}${esCuotas(z) ? ` · cuota ${esCuotas(z).n} de ${esCuotas(z).de}` : ''}${v ? ` · volvieron ${fmtCLP(v)}` : ''}</small></span><i>${fmtCLP(D.falta(c))}</i></button>
      <div class="dv-a">${esPrueba(z) ? `<button class="ghost" onclick="devVolvio(['${z.id}'])">Ya volvió</button>` : ''}<button class="ghost" onclick="abrirClasificar('${c.mes.id}','${z.id}')">${v ? 'Me quedé con el resto' : 'Compra mía'}</button>
        ${esPrueba(z) ? '' : `<button class="ghost" onclick="devPrueba('${z.id}')">Fue prueba</button>`}</div></div>`; };
  const enSuma = new Set(D.sumas.map(s => s.c.x.id));
  const A = D.abiertas.filter(c => !enSuma.has(c.x.id)).sort((p, q) => q.x.date.localeCompare(p.x.date)), def = A.filter(c => !esPrueba(c.x)), pru = A.filter(c => esPrueba(c.x)), esp = pru.filter(c => !esVieja(c)), vie = pru.filter(esVieja);
  const listas = todosLosMovs().map(({ m, x }) => ({ mes: m, x })).filter(({ x }) => x.amount > 0 && !x.excluded && ((isReversa(x) && (x.devOk || D.falta({ x }) <= 0)) || (!isReversa(x) && D.vuelto[x.id]))).sort((p, q) => q.x.date.localeCompare(p.x.date));
  const izq = (n ? tarjetaPg(`Llegaron devoluciones <span class="pg-n">${n}</span>`, preguntas.join('')) : '') +
    (def.length ? tarjetaPg(`¿Prueba o compra tuya? <span class="pg-n">${def.length}</span>`, `<p class="cg-p">No cuentan en tu gasto hasta que me digas. Las de menos de $10.000 ya las tomo como pruebas.</p>` + def.map(fila).join('')) : '');
  const der = (esp.length ? tarjetaPg(`Pruebas esperando <span class="pg-n">${esp.length}</span>`, esp.map(fila).join('')) : '') +
    (vie.length ? tarjetaPg(`De hace más de 6 meses <span class="pg-n">${vie.length}</span>`, (vie.length > 1 ? `<button class="dv-todas" onclick="devVolvio(${escapeHtml(JSON.stringify(vie.map(c => c.x.id)))})">Eran pruebas y ya volvieron todas</button>` : '') + vie.map(fila).join('')) : '') +
    (listas.length ? `<details class="card r2-card dv-d" ${_devListas ? 'open' : ''} ontoggle="_devListas=this.open"><summary>Ya resueltas <span class="pg-n">${listas.length}</span>${FLECHA}</summary>${listas.map(c => { const v = D.vuelto[c.x.id] || 0, t = isReversa(c.x) ? c.x.amount : totalCompra(c.x);
      return `<button class="dv-r dv-t" ${ver(c)}><span>${escapeHtml(nota(c.x) || cleanMerchant(c.x.description))}<small>${fecha(c.x.date)} · ${c.x.devOk ? 'volvió por otro lado' : v >= t ? 'volvió completa' : `volvieron ${fmtCLP(v)}, te quedaste con ${fmtCLP(t - v)}`}</small></span><i>${fmtCLP(t)}</i></button>`; }).join('')}</details>` : '');
  return h + (izq || der ? (izq && der ? `<div class="pg-g"><div>${izq}</div><div>${der}</div></div>` : izq + der) : '<div class="card r2-card"><div class="rg-vacio">No hay devoluciones pendientes.</div></div>');
}

/* ============================================================
   CUOTAS: cuánto viene cada mes, qué termina, y si llegó lo que tocaba
   ============================================================ */
const mesMas = (m, k) => { const t = m.year * 12 + m.monthNum + k; return { year: Math.floor(t / 12), monthNum: t % 12 }; };
const nombreMas = (m, k) => { const q = mesMas(m, k); return MONTH_NAMES[q.monthNum].charAt(0) + MONTH_NAMES[q.monthNum].slice(1).toLowerCase() + ' ' + q.year; };
// El nombre que le pusiste, en el movimiento o en tu Registro
function nombreCargo(x) {
  if (x.comment || x.userNote) return x.comment || x.userNote;
  const r = x.date && REG.find(e => e.estado !== 'ok' && e.concepto && e.concepto !== 'Sin concepto' && calzaMonto(e, x) && diasEntre(e.fecha, x.date) <= 5);
  return r ? r.concepto : cleanMerchant(x.description);
}
function enlaceCuotas() {
  const L = cuotasCorriendo().concat(cuotasAnotadas()); if (!L.length) return '';
  const R = revisarCuotas(), mal = R ? R.faltan.length : 0;
  return `<button class="cq-m cu-ir" onclick="irPagina({t:'cuotas'})"><span>Todas tus cuotas<small>${mal ? `<b class="cu-mal">${mal === 1 ? 'Una cuota no llegó' : mal + ' cuotas no llegaron'}</b>` : `${L.length} ${L.length === 1 ? 'compra' : 'compras'} por pagar`}</small></span><i class="cu-v">${fmtCLP(L.reduce((s, q) => s + q.x.amount * faltan(q), 0))}</i>${FLECHA}</button>`;
}
/* Compara la última cartola con la anterior: cada compra que seguía debía traer su
   cuota siguiente. Se busca por fecha, nombre y total de cuotas; si el banco cambió
   la fecha o el nombre, por total de cuotas y monto. */
function revisarCuotas() {
  const all = sortedMonths().filter(m => m.bank !== 'falabella'), ult = all[all.length - 1], ant = all[all.length - 2];
  if (!ult || !ant || ult.monthNum == null || ult.year * 12 + ult.monthNum !== ant.year * 12 + ant.monthNum + 1) return null;
  const libres = new Set((ult.movements || []).filter(esCuotas)), faltan = [], ok = [];
  const esperadas = (ant.movements || []).concat(ant.futuras || []).filter(x => { const c = esCuotas(x); return c && c.n < c.de && !x.excluded; });
  const toma = (x, f) => { const c = esCuotas(x), q = [...libres].find(y => { const d = esCuotas(y); return d.de === c.de && d.n === c.n + 1 && Math.abs(y.amount - x.amount) <= c.de && f(y); }); if (q) { libres.delete(q); ok.push(q); } return q; };
  const resto = esperadas.filter(x => !toma(x, y => kCuota(y, esCuotas(y)) === kCuota(x, esCuotas(x))));
  resto.forEach(x => { if (!toma(x, () => true)) faltan.push(x); });
  return { ult, ant, ok, faltan };
}
function paginaCuotas() {
  const L = cuotasCorriendo().concat(cuotasAnotadas()).sort((p, q) => faltan(q) * q.x.amount - faltan(p) * p.x.amount), all = sortedMonths(), ult = all[all.length - 1], yo = (state.persons || [])[0];
  if (!L.length) return '<div class="pg-h"><h2>Cuotas</h2></div><div class="card r2-card"><div class="rg-vacio">No tienes cuotas por pagar.</div></div>';
  const tot = L.reduce((s, q) => s + q.x.amount * faltan(q), 0), max = Math.max(...L.map(q => q.de - q.n)), R = revisarCuotas();
  const mia = q => { const f = !q.reg && !q.x.id && REG.find(e => e.split && e.estado !== 'ok' && futuraDe(e) === q.x); return f ? q.x.amount * (f.split[yo] || 0) / 100 : mia0(q); }, mia0 = q => q.x.personSplit || (q.x.person && q.x.person !== yo) ? (repartoDe(q.x)[yo] || 0) : q.x.amount, otros = tot - L.reduce((s, q) => s + mia(q) * faltan(q), 0);
  const M = Array.from({ length: max }, (_, i) => { const k = i + 1, V = L.filter(q => q.n + k >= 1 && q.n + k <= q.de); return { k, v: V.reduce((s, q) => s + q.x.amount, 0), fin: V.filter(q => q.n + k === q.de) }; }), mx = Math.max(...M.map(m => m.v));
  const meses = M.map(m => `<div class="cu-m"><div class="cu-h"><span>${nombreMas(ult, m.k)}</span><i>${fmtCLP(m.v)}</i></div><div class="cu-b"><i style="width:${(m.v / mx * 100).toFixed(1)}%"></i></div>
      ${m.fin.length ? `<small>Termina${m.fin.length > 1 ? 'n' : ''} ${lista(m.fin.map(q => escapeHtml(nombreCargo(q.x))))}</small>` : ''}</div>`).join('') +
    `<div class="cu-m cu-l"><div class="cu-h"><span>${nombreMas(ult, max + 1)}</span><i>${fmtCLP(0)}</i></div><small>Quedas libre, si no compras nada más en cuotas.</small></div>`;
  const compras = L.map(q => { const r = q.de - q.n, cuerpo = `<span>${escapeHtml(nombreCargo(q.x))}<small>${q.n > 0 ? `Vas en la ${q.n} de ${q.de}` : `${q.de} cuotas, parte en ${nombreMas(ult, 1 - q.n).toLowerCase()}${q.reg ? ' o el mes siguiente' : ''}`} · termina en ${nombreMas(ult, r).toLowerCase()}</small></span><i>${fmtCLP(q.x.amount)}<small>quedan ${fmtCLP(q.x.amount * faltan(q))}</small></i>`;
    return q.reg ? `<button class="dv-r dv-t cu-c" onclick="abrirRegDet('${q.reg.id}')">${cuerpo}</button>` : q.x.id ? `<button class="dv-r dv-t cu-c" onclick="openMovDetail('${q.mes.id}','${q.x.id}')">${cuerpo}</button>` : `<div class="dv-r dv-t cu-c">${cuerpo}</div>`; }).join('');
  const rev = !R ? '' : tarjetaPg(`Revisión de ${escapeHtml(nombreMes(R.ult).toLowerCase())}`, R.faltan.length
    ? `<p class="cg-p">${R.faltan.length === 1 ? 'Esta cuota tocaba y no llegó' : 'Estas cuotas tocaban y no llegaron'} en la cartola. Puede que la hayas pagado antes o que el banco la haya corrido.</p>` +
      R.faltan.map(x => { const c = esCuotas(x); return `<div class="dv-r"><span>${escapeHtml(nombreCargo(x))}<small>cuota ${c.n + 1} de ${c.de}</small></span><i>${fmtCLP(x.amount)}</i></div>`; }).join('')
    : `<div class="dv-ok">✓ ${R.ok.length === 0 ? 'No tocaba ninguna cuota' : R.ok.length === 1 ? 'Llegó la cuota que tocaba' : `Llegaron las ${R.ok.length} cuotas que tocaban`}</div>`);
  return `<div class="pg-h"><h2>Cuotas</h2><p>Lo que ya debes en cuotas después de la cartola de ${escapeHtml(nombreMes(ult).toLowerCase())}.</p><div class="pg-v">${fmtCLP(tot)}</div>
      ${Math.round(otros) > 0 ? `<div class="pg-s">${fmtCLP(otros)} son de otros</div>` : ''}</div>
    <div class="pg-g"><div>${tarjetaPg('Mes a mes', meses)}${rev}</div><div>${tarjetaPg(`Compras <span class="pg-n">${L.length}</span>`, compras)}</div></div>`;
}

/* ============================================================
   CUADRAR CON LA CARTOLA
   ============================================================
   La misma cuenta del banco: cartola anterior − pagos + todo lo del mes.
   No mira categorías, personas ni excluidos: solo lo que vino en el Excel. */
const esPagoTC = x => x.category === 'AJUSTES > Abono TC' || /MONTO CANCELADO|PAGO PESOS TEF|PAGO AUTOMATICO/i.test(x.descriptionRaw || x.description || '');
function cuadratura(mes) {
  const L = mes.movements || [], S = f => L.filter(f).reduce((s, x) => s + x.amount, 0), fal = mes.bank === 'falabella', cargoB = x => /cargos/i.test(x.bankCategory || '');
  const ant = sortedMonths().find(m => (m.bank || '') === (mes.bank || '') && m.year * 12 + m.monthNum === mes.year * 12 + mes.monthNum - 1);
  const r = { fal, ant, pagos: Math.abs(S(esPagoTC)), dev: S(x => !esPagoTC(x) && x.amount < 0), banco: S(x => !esPagoTC(x) && x.amount > 0 && cargoB(x)),
    cuotas: S(x => !esPagoTC(x) && x.amount > 0 && !cargoB(x) && esCuotas(x)), compras: S(x => !esPagoTC(x) && x.amount > 0 && !cargoB(x) && !esCuotas(x)), total: mes.billAmount || 0 };
  const mov = r.compras + r.cuotas + r.banco + r.dev;
  r.saldo = fal ? 0 : ant ? ant.billAmount || 0 : null;
  r.da = fal ? mov : r.saldo === null ? null : r.saldo - r.pagos + mov;
  r.dif = r.da === null ? null : Math.round(r.total - r.da);
  r.ok = r.dif !== null && Math.abs(r.dif) <= 5;
  return r;
}
function abrirCuadrar(monthId) { if (monthId) setSelectedMonths([monthId]); irPagina({ t: 'cuadrar' }); }
const chipCuadra = r => r.dif === null ? '<em class="cq-c">Sin comparar</em>' : r.ok ? '<em class="cq-c ok">✓ Cuadra</em>' : `<em class="cq-c no">${r.dif > 0 ? 'Faltan' : 'Sobran'} ${fmtCLP(Math.abs(r.dif))}</em>`;
let _cqVer = 'todos', _cqQ = '';
function paginaCuadrar() {
  const M = selectedMonths();
  if (M.length > 1) {
    const R = M.slice().reverse().map(m => ({ m, r: cuadratura(m) })), ok = R.filter(z => z.r.ok).length, con = R.filter(z => z.r.dif !== null).length;
    return `<div class="pg-h"><h2>Cuadrar con la cartola</h2><p>${ok === con ? `Los ${con} meses que pude comparar cuadran con el banco.` : `Cuadran ${ok} de ${con} meses.`} Toca uno para revisarlo.</p></div>
      <div class="card r2-card">${R.map(({ m, r }) => { const B = movsBanco(m), v = B.filter(x => x.visto).length;
        return `<button class="cq-m" onclick="setSelectedMonths(['${m.id}']);window.scrollTo(0,0)"><span>${escapeHtml(nombreMes(m))}<small>${fmtCLP(r.total)}${v ? ` · ${v} de ${B.length} revisados` : ''}</small></span>${chipCuadra(r)}${FLECHA}</button>`; }).join('')}</div>`;
  }
  const m = M[0], r = cuadratura(m), L = m.movements || [], fila = (k, v, c) => `<div class="cq-f ${c || ''}"><span>${k}</span><i>${v}</i></div>`, mas = v => (v < 0 ? '−' : '+') + fmtCLP(Math.abs(v));
  const igual = r.dif ? L.filter(x => Math.abs(x.amount) === Math.abs(r.dif) || (r.dif % 2 === 0 && Math.abs(x.amount) === Math.abs(r.dif / 2))) : [];
  const cuenta = (r.fal ? '' : fila(r.ant ? `Cartola de ${escapeHtml(nombreMes(r.ant).toLowerCase())}` : 'Cartola anterior', r.saldo === null ? 'No la tengo' : fmtCLP(r.saldo)) + fila('Lo que pagaste', mas(-r.pagos))) +
    fila('Compras', mas(r.compras)) + (r.cuotas ? fila('Cuotas del mes', mas(r.cuotas)) : '') + (r.banco ? fila('Cargos del banco', mas(r.banco)) : '') + (r.dev ? fila('Devoluciones', mas(r.dev)) : '') +
    (r.da === null ? '' : fila('Da', fmtCLP(r.da), 'cq-t')) + (r.fal ? '' : fila('El banco cobra', fmtCLP(r.total), r.da === null ? 'cq-t' : 'cq-b'));
  const aviso = r.dif === null ? '<p class="cq-n">Para comparar este mes necesito la cartola del mes anterior.</p>' : r.fal ? '<p class="cq-n">El Excel de Falabella no trae el total cobrado. Compáralo con tu estado de cuenta.</p>'
    : r.ok ? '' : `<p class="cq-n">${r.dif > 0 ? 'Falta un cargo, o hay un pago o una devolución de más.' : 'Hay un cargo de más, o falta un pago o una devolución.'} ${igual.length ? 'Estos tienen que ver con la diferencia:' : 'Si borraste o cambiaste algo, vuelve a cargar el Excel de este mes. No se pierde lo que hiciste.'}</p>` +
      igual.slice(0, 3).map(x => `<button class="dv-r dv-t" onclick="openMovDetail('${m.id}','${x.id}')"><span>${escapeHtml(x.description)}<small>${x.date ? fmtDia(x.date) : ''}</small></span><i>${fmtCLP(x.amount)}</i></button>`).join('');
  const datos = [m.payDate ? `Pagar hasta el ${fmtDia(m.payDate)}` : '', m.billDate ? `Cerró el ${fmtDia(m.billDate)}` : ''].filter(Boolean).join(' · ');
  return `<div class="pg-h"><h2>Cuadrar con la cartola</h2><p>${datos}</p></div>
    <div class="pg-g"><div><div class="card r2-card"><div class="card-h"><div class="card-title">La cuenta del banco</div>${r.fal ? '' : chipCuadra(r)}</div>${cuenta}${aviso}</div></div>
    <div><div class="card r2-card"><div class="card-h"><div class="card-title">Uno a uno</div><div class="card-sub" id="cqN"></div></div>
      <p class="cg-p">En el mismo orden del Excel. Toca los que ya revisaste.</p>
      <input type="search" id="cqQ" class="cq-q" placeholder="Busca un monto o un nombre" aria-label="Busca un monto o un nombre" value="${escapeHtml(_cqQ)}" oninput="_cqQ=this.value;pintarCuadrar()" autocomplete="off">
      <div class="seg cq-s"><button id="cqTodos" onclick="_cqVer='todos';pintarCuadrar()">Todos</button><button id="cqPor" onclick="_cqVer='por';pintarCuadrar()">Por revisar</button></div>
      <div id="cqL"></div></div></div></div>`;
}
function pintarCuadrar() {
  const el = document.getElementById('cqL'), m = selectedMonths()[0]; if (!el || !m) return;
  const T = movsBanco(m), q = sinTilde(_cqQ).trim(), num = q.replace(/[$.\s]/g, ''), esNum = /^-?\d+$/.test(num);
  const L = T.filter(x => (_cqVer === 'todos' || !x.visto) && (!q || (esNum && String(Math.abs(x.amount)).startsWith(num.replace('-', ''))) || sinTilde([x.descriptionRaw, x.description, x.comment].join(' ')).includes(q)));
  const v = T.filter(x => x.visto).length;
  document.getElementById('cqN').textContent = v === T.length ? '✓ Todo revisado' : `${v} de ${T.length} revisados`;
  document.getElementById('cqTodos').classList.toggle('on', _cqVer === 'todos'); document.getElementById('cqPor').classList.toggle('on', _cqVer === 'por');
  const ab = x => m.abiertas && m.abiertas[x.id];
  el.innerHTML = L.map(x => { const p = esPagoTC(x), a = p ? -Math.abs(x.amount) : x.amount, c = esCuotas(x);
    return `<div class="cq-r"><button class="cq-v" aria-pressed="${!!x.visto}" onclick="marcarVisto('${x.id}')"><i class="cq-o"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></i>
      <span>${escapeHtml(x.description)}<small>${[x.date ? fmtDate(x.date) : '', c ? `cuota ${c.n} de ${c.de}` : '', p ? 'pago' : '', ab(x) ? 'ver compras' : '', x.comment || ''].filter(Boolean).map(escapeHtml).join(' · ')}</small></span><b class="${a < 0 ? 'neg' : ''}">${a < 0 ? '−' : ''}${fmtCLP(Math.abs(a))}</b></button>
      <button class="cq-d" onclick="${ab(x) ? `irPagina({t:'intl',k:'${m.id}',id:'${x.id}'})` : `openMovDetail('${m.id}','${x.id}')`}" aria-label="Ver detalle de ${escapeHtml(x.description)}">${FLECHA}</button></div>`; }).join('') ||
    `<div class="rg-vacio">${q ? 'No hay ninguno así en este mes.' : 'Revisaste todos.'}</div>`;
  if (L.length && !q && T.some(x => !x.visto) && v) el.innerHTML += `<button class="r2-link cq-z" onclick="marcarTodos()">Marcar los ${T.length - v} que faltan</button>`;
}
function marcarVisto(id) {
  const m = selectedMonths()[0], x = m && movsBanco(m).find(q => q.id === id); if (!x) return;
  if (x.visto) delete x.visto; else x.visto = true;
  saveState(); pintarCuadrar();
}
function marcarTodos() {
  const m = selectedMonths()[0], L = movsBanco(m).filter(x => !x.visto); L.forEach(x => { x.visto = true; });
  saveState(); pintarCuadrar();
  const ids = new Set(L.map(x => x.id));
  toast(`✓ ${L.length} revisados`, () => { movsBanco(state.months[m.id] || m).forEach(x => { if (ids.has(x.id)) delete x.visto; }); saveState(); renderAll(); });
}

/* ============================================================
   RENDER PRINCIPAL
   ============================================================ */
let personChartInst, trendChartInst, trendCatChartInst, trendPersonChartInst;
let drilldownGroup = null;  // si está activo, filtra la tabla y charts

function renderAll() {
  _dv = null;
  // No renderizar si aún no hay usuario autenticado
  if (!_currentUser) return;
  const monthIds = Object.keys(state.months);
  const hasData = monthIds.length > 0;

  const show = (id, v) => { const e = document.getElementById(id); if (e) e.style.display = v; };
  show('emptyState', hasData ? 'none' : 'block');
  show('monthToolbar', hasData ? 'flex' : 'none');
  show('periodBar', hasData ? 'block' : 'none');
  show('uncatBar', hasData ? 'flex' : 'none');
  show('resumenV2', hasData ? 'block' : 'none');
  show('chartsRow', hasData ? 'grid' : 'none');
  show('chartsRow2', hasData ? 'grid' : 'none');
  show('tableSection', hasData ? 'block' : 'none');
  show('trendsContent', hasData ? 'block' : 'none');
  show('trendsEmpty', hasData ? 'none' : 'block');

  // El módulo de ahorro funciona sin gastos cargados
  renderSavings();
  renderPrestamos();

  if (!hasData) {
    document.getElementById('uncatBadge').style.display = 'none';
    return;
  }

  populateMonthSelect();
  populatePersonFilter();
  renderResumen();     // período: tendencias + agregados
  renderRegistro();
  renderMonth();       // mes elegido: tabla de detalle
  renderUncategorized();
}

function populateMonthSelect() {
  const sel = document.getElementById('monthSelect');
  const prev = sel.value;
  const months = sortedMonths();
  sel.innerHTML = months.map(m => {
    const bankTag = m.bank === 'falabella' ? ' 🏪' : '';
    return `<option value="${m.id}">${m.label}${bankTag}</option>`;
  }).join('');
  if (prev && state.months[prev]) sel.value = prev;
  else sel.value = months[months.length-1].id;
}
function populatePersonFilter() {
  const sel = document.getElementById('personFilter');
  const prev = sel.value;
  sel.innerHTML = '<option value="all">Todas</option>' +
    state.persons.map(p => `<option value="${p}">${p}</option>`).join('');
  if (prev) sel.value = prev;
}
function sortedMonths() {
  return Object.values(state.months).sort((a,b) => {
    if (a.year !== b.year) return (a.year||0) - (b.year||0);
    return (a.monthNum||0) - (b.monthNum||0);
  });
}
let _globalSearch = false;

function toggleGlobalSearch() {
  _globalSearch = !_globalSearch;
  const btn = document.getElementById('globalSearchToggle');
  btn.classList.toggle('active-toggle', _globalSearch);
  btn.style.background = _globalSearch ? 'var(--accent)' : '';
  btn.style.color = _globalSearch ? 'var(--bg)' : '';
  onSearchInput();
}

function onSearchInput() {
  const search = document.getElementById('searchInput').value.trim().toUpperCase();
  if (_globalSearch && search) {
    renderGlobalSearch(search);
  } else {
    // Ocultar resultados globales y volver a vista normal
    const gr = document.getElementById('globalSearchResults');
    if (gr) gr.style.display = 'none';
    document.getElementById('tableSection').style.display = '';
    document.getElementById('chartsRow').style.display = '';
    renderMonth();
  }
}

function renderGlobalSearch(search) {
  // Buscar en TODOS los meses
  const results = [];
  Object.values(state.months).forEach(month => {
    month.movements.forEach(m => {
      const hit = (m.description || '').toUpperCase().includes(search) ||
                  (m.userNote || '').toUpperCase().includes(search) ||
                  (m.category || '').toUpperCase().includes(search) ||
                  (m.comment || '').toUpperCase().includes(search);
      if (hit) results.push({ month, mov: m });
    });
  });

  // Ocultar tabla normal y charts
  document.getElementById('tableSection').style.display = 'none';
  document.getElementById('chartsRow').style.display = 'none';

  let gr = document.getElementById('globalSearchResults');
  if (!gr) {
    gr = document.createElement('div');
    gr.id = 'globalSearchResults';
    document.getElementById('tableSection').parentNode.insertBefore(gr, document.getElementById('tableSection'));
  }
  gr.style.display = 'block';

  const total = results.reduce((s, r) => s + r.mov.amount, 0);

  // Ordenar por fecha desc
  results.sort((a,b) => (b.mov.date||'').localeCompare(a.mov.date||''));

  gr.innerHTML = `
    <div class="card-h" style="margin: 20px 0 12px 0">
      <div class="card-title">Búsqueda global: "${escapeHtml(search)}"</div>
      <div class="card-sub">${results.length} resultado(s) · Total ${fmtCLP(total)}</div>
    </div>
    <div class="table-card">
      <div class="table-wrap">
        <table class="movs">
          <thead><tr><th class="date">Mes</th><th class="date">Fecha</th><th>Descripción</th><th>Categoría</th><th>Persona</th><th class="amount">Monto</th></tr></thead>
          <tbody>
            ${results.map(({month, mov}) => {
              const p = mov.category ? parseCategory(mov.category) : null;
              const grp = p ? p.group : null;
              const sub = p ? p.sub : 'Sin categorizar';
              const grpColor = grp ? groupColor(grp) : 'var(--yellow)';
              const grpEmoji = grp ? GROUPS[grp].emoji : '';
              const displayAmt = mov.amount;
              return `<tr>
                <td class="date" style="font-family:var(--mono); font-size:11px; color:var(--text-3)">${month.label}</td>
                <td class="date">${mov.date ? fmtDate(mov.date) : '—'}</td>
                <td class="desc"><div class="desc-main">${escapeHtml(mov.description)}</div>${mov.userNote ? `<div class="desc-note">${escapeHtml(mov.userNote)}</div>` : ''}</td>
                <td><span class="cat-pill" onclick="openCatModal('${mov.id}','${month.id}')" style="border-color:color-mix(in srgb, ${grpColor} 45%, transparent)">${grp ? `<span class="group-emoji-bg" style="background:${grpColor}">${grpEmoji}</span>` : ''}<span class="sub-name">${sub}</span></span></td>
                <td style="font-family:var(--mono); font-size:11px">${mov.personSplit ? Object.keys(mov.personSplit).join('/') : (mov.person || '—')}</td>
                <td class="amount ${displayAmt<0?'neg':''}">${fmtCLP(displayAmt)}</td>
              </tr>`;
            }).join('') || '<tr><td colspan="6" style="text-align:center; padding:40px; color:var(--text-3)">Sin resultados</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function getCurrentMonth() {
  const id = document.getElementById('monthSelect').value;
  return state.months[id];
}

/* ============================================================
   RENDER VISTA MENSUAL
   ============================================================ */
function renderMonth() {
  const month = getCurrentMonth();
  if (!month) return;

  const personFilter = document.getElementById('personFilter').value;
  const search = document.getElementById('searchInput').value.trim().toUpperCase();

  let movs = month.movements;
  if (personFilter !== 'all') {
    movs = movs.filter(m => {
      if (m.personSplit) return Object.keys(m.personSplit).includes(personFilter);
      return m.person === personFilter;
    });
  }
  if (search) {
    movs = movs.filter(m =>
      (m.description || '').toUpperCase().includes(search) ||
      (m.userNote || '').toUpperCase().includes(search) ||
      (m.category || '').toUpperCase().includes(search) ||
      (m.comment || '').toUpperCase().includes(search)
    );
  }

  // Los KPIs y los gráficos viven en la pestaña Resumen, que trabaja sobre
  // el período completo. Acá queda solo el detalle del mes elegido.
  if (_uncatFilter) movs = movs.filter(m => !m.category);
  _raros = null;
  renderUncatBar(month);
  renderMovsTable(movs, month);
}

// Un "mes" puede ser un período sumado de varios: los KPIs se rotulan distinto.
function _periodoEsUnMes(month) {
  return !month._months || month._months.length === 1;
}
function _periodoSub(month) {
  if (_periodoEsUnMes(month)) return 'lo que cobra el banco';
  return `suma de ${month._months.length} meses`;
}

function renderKPIs(month, movs) {
  const gastos = movs.filter(m => !m.excluded && !isAdjustment(m.category)).reduce((s,m) => {
    return s + (isReversa(m) ? reversaAmount(m) : m.amount);
  }, 0);
  const abonos = movs.filter(m => !m.excluded && m.category === 'AJUSTES > Abono TC').reduce((s,m) => s + m.amount, 0);
  const reversas = movs.filter(m => !m.excluded && m.category === 'AJUSTES > Reversa').reduce((s,m) => s + m.amount, 0);

  const gastosCount = movs.filter(m => !m.excluded && !isAdjustment(m.category)).length;
  const abonosCount = movs.filter(m => !m.excluded && m.category === 'AJUSTES > Abono TC').length;
  const uncat = movs.filter(m => !m.excluded && !m.category).length;

  let cuotasFuturas = 0, cuotasFuturasCount = 0;
  movs.forEach(m => {
    if (m.excluded || isAdjustment(m.category)) return;
    const cm = (m.cuotas || '').match(/^(\d+)\/(\d+)$/);
    if (!cm) return;
    const act = parseInt(cm[1]), tot = parseInt(cm[2]);
    if (tot > 1 && act < tot) {
      cuotasFuturas += m.amount * (tot - act);
      cuotasFuturasCount++;
    }
  });

  const byPerson = {};
  state.persons.forEach(p => byPerson[p] = 0);
  movs.forEach(m => {
    if (m.excluded || isAdjustment(m.category)) return;
    Object.entries(repartoDe(m)).forEach(([p, v]) => { if (byPerson[p] !== undefined) byPerson[p] += v; });
  });

  const kpis = [
    { label: 'Monto facturado', value: month.billAmount, featured: true, sub: _periodoSub(month), isCurrency: true },
    { label: _periodoEsUnMes(month) ? 'Gastos del mes' : 'Gastos del período', value: gastos, sub: `${gastosCount} compras`, isCurrency: true },
    { label: 'Abonos hechos', value: abonos, sub: `${abonosCount} pagos en periodo`, isCurrency: true, neg: true },
    { label: 'Pagar hasta', value: month.payDate, isDate: true, sub: 'fecha límite', hide: !_periodoEsUnMes(month) },
    { label: 'Cuotas a futuro', value: cuotasFuturas, isCurrency: true, sub: cuotasFuturasCount > 0 ? `${cuotasFuturasCount} compras en curso` : 'sin compromisos' },
    { label: 'Sin categorizar', value: uncat, isCount: true, warn: uncat > 0, sub: uncat > 0 ? 'requieren input' : 'todo listo' }
  ];

  document.getElementById('kpis').innerHTML = kpis.filter(k => !k.hide).map(k => {
    let val;
    if (k.isCount) val = k.value;
    else if (k.isDate) val = k.value ? fmtDate(k.value) : '—';
    else if (k.isCurrency) val = `<span class="currency">$</span>${Math.round(k.value).toLocaleString('es-CL')}`;
    else val = k.value;
    let valColor = '';
    if (k.warn) valColor = 'color:var(--yellow)';
    else if (k.neg && k.value > 0) valColor = 'color:var(--green)';
    return `<div class="kpi ${k.featured ? 'featured' : ''}">
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value" style="${valColor}">${val}</div>
      ${k.sub ? `<div class="kpi-delta">${k.sub}</div>` : ''}
    </div>`;
  }).join('');
}

function getMonthIncome(month) {
  // Ingreso del mes: override específico o sueldo base
  if (month.income != null) return month.income;
  return state.baseSalary || 0;
}

function renderFinancialAnalysis(month) {
  // Solo tiene sentido sobre un mes: con varios seleccionados se oculta.
  if (!month) {
    const el = document.getElementById('financialAnalysis');
    if (el) el.style.display = 'none';
    return;
  }
  const container = document.getElementById('financialAnalysis');
  const income = getMonthIncome(month);

  if (!state.baseSalary && month.income == null) {
    container.style.display = 'none';
    return;
  }
  container.style.display = 'block';

  const gastos = month.movements
    .filter(m => !m.excluded && !isAdjustment(m.category))
    .reduce((s,m) => s + (isReversa(m) ? reversaAmount(m) : m.amount), 0);

  const ahorro = income - gastos;
  const tasaAhorro = income > 0 ? (ahorro / income * 100) : 0;
  const pesoGasto = income > 0 ? (gastos / income * 100) : 0;

  // Comparación con mes anterior
  const months = sortedMonths();
  const idx = months.findIndex(m => m.id === month.id);
  const prevMonth = idx > 0 ? months[idx - 1] : null;
  let varHtml = '';
  if (prevMonth) {
    const prevGastos = prevMonth.movements
      .filter(m => !m.excluded && !isAdjustment(m.category))
      .reduce((s,m) => s + (isReversa(m) ? reversaAmount(m) : m.amount), 0);
    if (prevGastos > 0) {
      const varPct = ((gastos - prevGastos) / prevGastos * 100);
      const up = varPct > 0;
      const color = up ? 'var(--red)' : 'var(--green)';
      const arrow = up ? '▲' : '▼';
      varHtml = `<span style="color:${color}; font-family:var(--mono); font-size:12px">${arrow} ${Math.abs(varPct).toFixed(1)}% vs ${prevMonth.label}</span>`;
    }
  }

  // Proyección a fin de año (promedio de gasto mensual × meses restantes + acumulado)
  const year = month.year || new Date().getFullYear();
  const yearMonths = months.filter(m => (m.year || 0) === year);
  const totalYearGastos = yearMonths.reduce((s, m) =>
    s + m.movements.filter(mv => !mv.excluded && !isAdjustment(mv.category))
      .reduce((ss,mv) => ss + (isReversa(mv) ? reversaAmount(mv) : mv.amount), 0), 0);
  const avgMonthly = yearMonths.length > 0 ? totalYearGastos / yearMonths.length : gastos;
  const projectedYear = avgMonthly * 12;
  const totalYearIncome = yearMonths.reduce((s, m) => s + getMonthIncome(m), 0);
  const avgIncome = yearMonths.length > 0 ? totalYearIncome / yearMonths.length : income;
  const projectedYearIncome = avgIncome * 12;
  const projectedSavings = projectedYearIncome - projectedYear;

  const savingsColor = tasaAhorro >= 20 ? 'var(--green)' : tasaAhorro >= 0 ? 'var(--yellow)' : 'var(--red)';
  const barW = Math.max(0, Math.min(100, pesoGasto));
  const barColor = pesoGasto <= 70 ? 'var(--green)' : pesoGasto <= 100 ? 'var(--yellow)' : 'var(--red)';

  container.innerHTML = `
    <div class="card" style="margin-bottom:20px">
      <div class="card-h">
        <div class="card-title">Análisis financiero</div>
        <div class="card-sub">
          <button class="ghost" style="padding:3px 10px; font-size:11px" onclick="editMonthIncome('${month.id}')">
            Ingreso: $${income.toLocaleString('es-CL')} ✎
          </button>
        </div>
      </div>

      <!-- Barra ingreso vs gasto -->
      <div style="margin:8px 0 16px">
        <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:6px">
          <span style="color:var(--text-2)">Gastaste <strong style="color:var(--text)">${fmtCLP(gastos)}</strong> de $${income.toLocaleString('es-CL')}</span>
          <span style="font-family:var(--mono); color:${barColor}; font-weight:600">${pesoGasto.toFixed(0)}%</span>
        </div>
        <div style="height:10px; background:var(--bg-4); border-radius:5px; overflow:hidden">
          <div style="width:${barW}%; height:100%; background:${barColor}; border-radius:5px; transition:width 0.4s"></div>
        </div>
      </div>

      <!-- Métricas -->
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(140px, 1fr)); gap:12px">
        <div style="background:var(--bg-3); border-radius:10px; padding:12px 14px">
          <div style="font-family:var(--mono); font-size:10px; color:var(--text-3); text-transform:uppercase; letter-spacing:0.1em; margin-bottom:4px">Ahorro del mes</div>
          <div style="font-family:var(--serif); font-size:20px; font-weight:600; color:${ahorro >= 0 ? 'var(--green)' : 'var(--red)'}">${fmtCLP(ahorro)}</div>
        </div>
        <div style="background:var(--bg-3); border-radius:10px; padding:12px 14px">
          <div style="font-family:var(--mono); font-size:10px; color:var(--text-3); text-transform:uppercase; letter-spacing:0.1em; margin-bottom:4px">Tasa de ahorro</div>
          <div style="font-family:var(--serif); font-size:20px; font-weight:600; color:${savingsColor}">${tasaAhorro.toFixed(1)}%</div>
        </div>
        <div style="background:var(--bg-3); border-radius:10px; padding:12px 14px">
          <div style="font-family:var(--mono); font-size:10px; color:var(--text-3); text-transform:uppercase; letter-spacing:0.1em; margin-bottom:4px">vs Mes anterior</div>
          <div style="font-size:14px; padding-top:4px">${varHtml || '<span style="color:var(--text-3); font-size:12px">Sin comparación</span>'}</div>
        </div>
        <div style="background:var(--bg-3); border-radius:10px; padding:12px 14px">
          <div style="font-family:var(--mono); font-size:10px; color:var(--text-3); text-transform:uppercase; letter-spacing:0.1em; margin-bottom:4px">Proyección ahorro ${year}</div>
          <div style="font-family:var(--serif); font-size:20px; font-weight:600; color:${projectedSavings >= 0 ? 'var(--green)' : 'var(--red)'}">${fmtCLP(projectedSavings)}</div>
        </div>
      </div>
      ${generateInsight(tasaAhorro, pesoGasto, ahorro, varHtml, month, prevMonth)}
    </div>
  `;
}

function generateInsight(tasaAhorro, pesoGasto, ahorro, varHtml, month, prevMonth) {
  const insights = [];
  if (tasaAhorro >= 30) insights.push('🎯 Excelente tasa de ahorro. Estás muy por encima del 20% recomendado.');
  else if (tasaAhorro >= 20) insights.push('✅ Buena tasa de ahorro, por encima del 20% recomendado.');
  else if (tasaAhorro >= 0) insights.push('⚠️ Tu tasa de ahorro está bajo el 20% recomendado. Revisa dónde puedes recortar.');
  else insights.push('🔴 Gastaste más de lo que ingresaste este mes. Ojo con las cuotas.');

  if (pesoGasto > 100) insights.push('Estás gastando más que tu ingreso — probablemente financiando con cuotas o ahorros.');

  if (!insights.length) return '';
  return `<div style="margin-top:14px; padding:12px 14px; background:var(--bg-3); border-radius:10px; border-left:3px solid var(--accent); font-size:13px; line-height:1.5; color:var(--text-2)">
    ${insights.join(' ')}
  </div>`;
}

function editMonthIncome(monthId) {
  const month = state.months[monthId];
  if (!month) return;
  const current = month.income != null ? month.income : (state.baseSalary || '');
  const v = prompt(`Ingreso para ${month.label}:\n(Deja vacío para usar el sueldo base de $${(state.baseSalary||0).toLocaleString('es-CL')})`, current);
  if (v === null) return;
  const num = parseInt(v);
  month.income = (v.trim() === '' || isNaN(num)) ? null : num;
  saveState();
  renderMonth();
}

function renderGroups(movs) {
  // Sumar por grupo (excluyendo ajustes)
  const groupTotals = {};
  GROUP_KEYS.forEach(g => groupTotals[g] = 0);
  let uncatTotal = 0, uncatCount = 0;

  movs.forEach(m => {
    if (!m.category) {
      uncatTotal += m.amount;
      uncatCount++;
      return;
    }
    if (isAdjustment(m.category)) return;
    const g = groupOf(m.category);
    if (g) groupTotals[g] = (groupTotals[g] || 0) + m.amount;
  });

  const total = Object.values(groupTotals).reduce((s,v) => s + v, 0);
  const max = Math.max(...Object.values(groupTotals), 1);

  // Lista de grupos a mostrar (los que tienen valor + Sin categorizar si hay)
  const items = GROUP_KEYS
    .filter(g => g !== 'AJUSTES' && groupTotals[g] > 0)
    .map(g => ({ key: g, total: groupTotals[g], color: groupColor(g), emoji: GROUPS[g].emoji, label: GROUPS[g].label }));

  if (uncatCount > 0) {
    // No mostrar en la grilla — ya tiene su propio tab
  }

  // Ordenar por total descendente
  items.sort((a,b) => b.total - a.total);

  document.getElementById('groupsGrid').innerHTML = items.map(it => {
    const pct = total > 0 ? (it.total/total*100) : 0;
    const widthPct = (it.total/max*100);
    const isActive = drilldownGroup === it.key;
    return `<div class="group-card ${isActive ? 'active' : ''}" style="--g-default:${it.color}" onclick="toggleDrilldown('${it.key}')">
      <div class="group-card-emoji">${it.emoji}</div>
      <div class="group-card-name">${it.label}</div>
      <div class="group-card-amount">${fmtCLP(it.total)}</div>
      <div class="group-card-pct">${pct.toFixed(1)}%</div>
      <div class="group-card-bar"><div class="group-card-bar-inner" style="width:${widthPct}%; background:${it.color}"></div></div>
    </div>`;
  }).join('') || '<div style="color:var(--text-3); padding:20px; text-align:center; grid-column:1/-1">Sin datos para mostrar</div>';

  document.getElementById('groupsSub').textContent = drilldownGroup
    ? 'Drilldown activo · click para volver'
    : 'Click en un grupo para hacer drilldown';
}

function toggleDrilldown(key) {
  if (drilldownGroup === key) {
    drilldownGroup = null;
  } else {
    drilldownGroup = key;
  }
  renderMonth();
}

function renderDrilldownBanner(movs) {
  const banner = document.getElementById('drilldownBanner');
  if (!drilldownGroup) {
    banner.style.display = 'none';
    return;
  }
  banner.style.display = 'block';
  let emoji, label, color, total, count;
  if (drilldownGroup === '__UNCAT__') {
    emoji = '❓'; label = 'Sin categorizar'; color = 'var(--yellow)';
    const filtered = movs.filter(m => !m.category);
    total = filtered.reduce((s,m) => s + m.amount, 0);
    count = filtered.length;
  } else {
    emoji = GROUPS[drilldownGroup].emoji;
    label = GROUPS[drilldownGroup].label;
    color = groupColor(drilldownGroup);
    const filtered = movs.filter(m => groupOf(m.category) === drilldownGroup);
    total = filtered.reduce((s,m) => s + m.amount, 0);
    count = filtered.length;
  }
  banner.innerHTML = `<div class="drilldown-header" style="border-left-color:${color}">
    <div class="emoji-large">${emoji}</div>
    <div class="title">${label} <span style="color:var(--text-3); font-size:13px; font-weight:400">· ${count} movimientos</span></div>
    <div class="amount">${fmtCLP(total)}</div>
    <button class="ghost icon-btn" onclick="toggleDrilldown('${drilldownGroup}')" title="Cerrar">
      <svg class="icon" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
    </button>
  </div>`;
}

const _collapsedGroups = new Set();

function toggleGroupCollapse(grp) {
  if (_collapsedGroups.has(grp)) _collapsedGroups.delete(grp);
  else _collapsedGroups.add(grp);
  const movs = getCurrentFilteredMovs();
  if (movs) renderCatChart(movs);
}

function getCurrentFilteredMovs() {
  const month = getCurrentMonth();
  if (!month) return null;
  const personFilter = document.getElementById('personFilter')?.value || 'all';
  const search = document.getElementById('searchInput')?.value.trim().toUpperCase() || '';
  let movs = month.movements;
  if (personFilter !== 'all') movs = movs.filter(m => m.personSplit ? Object.keys(m.personSplit).includes(personFilter) : m.person === personFilter);
  if (search) movs = movs.filter(m => (m.description||'').toUpperCase().includes(search)||(m.category||'').toUpperCase().includes(search));
  return movs;
}

function renderCatChart(movs) {
  const agg = {};
  movs.forEach(m => {
    if (!m.category || isAdjustment(m.category)) return;
    const amt = isReversa(m) ? reversaAmount(m) : m.amount;
    agg[m.category] = (agg[m.category] || 0) + amt;
  });
  const data = Object.entries(agg).sort((a,b) => b[1]-a[1]);
  const total = data.reduce((s, [_, v]) => s + v, 0);

  document.getElementById('catChartTitle').textContent = 'Detalle por subcategoría';
  document.getElementById('catChartSub').textContent = fmtCLP(total);

  const wrap = document.getElementById('catTableWrap');
  if (data.length === 0) {
    wrap.innerHTML = '<div style="color:var(--text-3); padding:20px; text-align:center">Sin datos</div>';
    return;
  }

  const byGroup = {};
  data.forEach(([cat, val]) => {
    const p = parseCategory(cat);
    const grp = p ? p.group : '__NONE__';
    if (!byGroup[grp]) byGroup[grp] = [];
    byGroup[grp].push({ cat, val, sub: p ? p.sub : cat });
  });

  const maxVal = data[0][1];

  const rowsHtml = Object.entries(byGroup).map(([grp, items]) => {
    const grpTotal = items.reduce((s, r) => s + r.val, 0);
    const grpPct = total > 0 ? (grpTotal / total * 100) : 0;
    const grpInfo = GROUPS[grp] || { emoji: '—', label: grp };
    const grpColor = grp !== '__NONE__' ? groupColor(grp) : 'var(--text-3)';
    const isCollapsed = _collapsedGroups.has(grp);

    const subRows = isCollapsed ? '' : items.map(({ val, sub }) => {
      const pct = total > 0 ? (val / total * 100) : 0;
      const barW = maxVal > 0 ? (val / maxVal * 100) : 0;
      return `<tr style="border-bottom:1px solid var(--line)">
        <td style="padding:9px 14px; font-size:12px; padding-left:36px; color:var(--text-2)">${sub}</td>
        <td style="padding:9px 14px; width:40%">
          <div style="flex:1; height:6px; background:var(--bg-4); border-radius:3px; overflow:hidden">
            <div style="width:${barW.toFixed(1)}%; height:100%; background:${grpColor}; border-radius:3px; opacity:0.7"></div>
          </div>
        </td>
        <td style="padding:9px 14px; text-align:right; font-family:var(--mono); font-size:12px; white-space:nowrap; font-weight:500">${fmtCLP(Math.round(val))}</td>
        <td style="padding:9px 14px; text-align:right; font-family:var(--mono); font-size:11px; color:var(--text-3); white-space:nowrap; width:50px">${pct.toFixed(1)}%</td>
      </tr>`;
    }).join('');

    return `
      <tr style="background:var(--bg-3); border-bottom:1px solid var(--line); cursor:pointer; user-select:none"
          onclick="toggleGroupCollapse('${grp}')" title="${isCollapsed ? 'Expandir' : 'Colapsar'}">
        <td style="padding:10px 14px; font-weight:600; font-size:12px; font-family:var(--mono); text-transform:uppercase; letter-spacing:0.08em; color:${grpColor}; display:flex; align-items:center; gap:8px">
          <span style="display:inline-block; width:14px; font-size:10px; opacity:0.6; flex-shrink:0">${isCollapsed ? '▶' : '▼'}</span>
          <span>${grpInfo.emoji}</span>
          <span>${grpInfo.label}</span>
        </td>
        <td style="padding:10px 14px">
          <div style="height:4px; background:var(--bg-4); border-radius:2px; overflow:hidden">
            <div style="width:${grpPct.toFixed(1)}%; height:100%; background:${grpColor}; border-radius:2px"></div>
          </div>
        </td>
        <td style="padding:10px 14px; text-align:right; font-family:var(--serif); font-size:15px; font-weight:500; white-space:nowrap">${fmtCLP(Math.round(grpTotal))}</td>
        <td style="padding:10px 14px; text-align:right; font-family:var(--mono); font-size:11px; color:var(--accent); font-weight:600; white-space:nowrap">${grpPct.toFixed(1)}%</td>
      </tr>
      ${subRows}`;
  }).join('');

  wrap.innerHTML = `
    <table style="width:100%; border-collapse:collapse; font-size:13px;">
      <thead>
        <tr style="border-bottom:2px solid var(--line)">
          <th style="padding:8px 14px; text-align:left; font-family:var(--mono); font-size:10px; color:var(--text-3); text-transform:uppercase; letter-spacing:0.12em; font-weight:500">Categoría</th>
          <th style="padding:8px 14px; width:40%"></th>
          <th style="padding:8px 14px; text-align:right; font-family:var(--mono); font-size:10px; color:var(--text-3); text-transform:uppercase; letter-spacing:0.12em; font-weight:500">Monto</th>
          <th style="padding:8px 14px; text-align:right; font-family:var(--mono); font-size:10px; color:var(--text-3); text-transform:uppercase; letter-spacing:0.12em; font-weight:500; width:50px">%</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
      <tfoot>
        <tr style="border-top:2px solid var(--line)">
          <td style="padding:10px 14px; font-family:var(--mono); font-size:10px; color:var(--text-3); text-transform:uppercase; letter-spacing:0.1em">Total</td>
          <td></td>
          <td style="padding:10px 14px; text-align:right; font-family:var(--serif); font-size:17px; font-weight:500">${fmtCLP(Math.round(total))}</td>
          <td style="padding:10px 14px; text-align:right; font-family:var(--mono); font-size:11px; color:var(--text-3)">100%</td>
        </tr>
      </tfoot>
    </table>`;
}

/**
 * Genera variaciones de tono dentro del color del grupo, para que las subcategorías de un mismo grupo
 * compartan familia visual pero se distingan.
 */
function subColorVariant(catStr) {
  const p = parseCategory(catStr);
  if (!p) return 'var(--text-3)';
  // Hash del sub para elegir luminosidad/saturación variada dentro del color del grupo
  let h = 0;
  for (let i = 0; i < p.sub.length; i++) h = ((h<<5)-h) + p.sub.charCodeAt(i);
  // Resolver el color del grupo a HEX
  const baseVar = `--g-${p.group.toLowerCase()}`;
  const hex = getComputedStyle(document.body).getPropertyValue(baseVar).trim() || '#888';
  // Convertir hex a HSL y rotar levemente el tono
  const { h: bh, s: bs, l: bl } = hexToHsl(hex);
  const offset = (Math.abs(h) % 30) - 15;  // ±15deg
  const lOffset = ((Math.abs(h>>3) % 20) - 10);  // ±10%
  return hslString(bh + offset, Math.max(20, Math.min(80, bs)), Math.max(35, Math.min(75, bl + lOffset)));
}
function hexToHsl(hex) {
  hex = hex.replace('#','');
  const r = parseInt(hex.slice(0,2),16)/255;
  const g = parseInt(hex.slice(2,4),16)/255;
  const b = parseInt(hex.slice(4,6),16)/255;
  const max = Math.max(r,g,b), min = Math.min(r,g,b);
  let h, s, l = (max+min)/2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d/(2-max-min) : d/(max+min);
    switch(max) {
      case r: h = (g-b)/d + (g<b ? 6:0); break;
      case g: h = (b-r)/d + 2; break;
      case b: h = (r-g)/d + 4; break;
    }
    h *= 60;
  }
  return { h, s: s*100, l: l*100 };
}
function hslString(h, s, l) {
  return `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`;
}

function renderPersonChart(movs) {
  const byPerson = {};
  state.persons.forEach(p => byPerson[p] = 0);
  movs.forEach(m => {
    if (isAdjustment(m.category)) return;
    Object.entries(repartoDe(m)).forEach(([p, v]) => { if (byPerson[p] !== undefined) byPerson[p] += v; });
  });
  const ctx = document.getElementById('personChart');
  if (personChartInst) personChartInst.destroy();
  const labels = Object.keys(byPerson);
  const values = Object.values(byPerson);
  const colors = ['#d4a574','#7b9dd4','#6ec79a','#b08bd4','#e87766','#7ac4be'];
  const textColor = getComputedStyle(document.body).getPropertyValue('--text-2').trim();
  const lineColor = getComputedStyle(document.body).getPropertyValue('--line').trim();
  const labelColor = getComputedStyle(document.body).getPropertyValue('--text').trim();
  personChartInst = new Chart(ctx, {
    type: 'bar',
    data: { labels, datasets: [{ data: values, backgroundColor: labels.map((_, i) => colors[i % colors.length]), borderRadius: 6, barThickness: 28 }] },
    options: {
      responsive: true, maintainAspectRatio: false, indexAxis: 'y',
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => fmtCLP(ctx.parsed.x) } } },
      scales: {
        x: { ticks: { color: textColor, callback: v => fmtCLPshort(v) }, grid: { color: lineColor } },
        y: { ticks: { color: labelColor, font: { family: 'JetBrains Mono', size: 11 } }, grid: { display: false } }
      }
    }
  });
}

function renderMerchants(movs) {
  const agg = {};
  movs.forEach(m => {
    if (isAdjustment(m.category)) return;
    const name = (m.description || '').replace(/\s+SANTIAGO|\s+LAS CONDES|\s+MAIPU|\s+PROVIDENCIA|\s+VITACURA|\s+LAMPA/gi, '').trim();
    agg[name] = (agg[name] || 0) + m.amount;
  });
  const top = Object.entries(agg).sort((a,b) => b[1]-a[1]).slice(0, 8);
  document.getElementById('merchantsList').innerHTML = top.map(([name, val]) => `
    <div class="merchant-row">
      <div class="merchant-name">${name}</div>
      <div class="merchant-amount">${fmtCLP(val)}</div>
    </div>
  `).join('') || '<div style="color:var(--text-3); padding:20px; text-align:center">Sin movimientos</div>';
}

function toggleExcluded(monthId, movId) {
  const mov = state.months[monthId].movements.find(m => m.id === movId);
  if (!mov) return;
  mov.excluded = !mov.excluded;
  saveState();
  // Re-render parcial: actualizar clase de la fila + barra de totales
  const tr = document.querySelector(`tr[data-id="${movId}"]`);
  if (tr) tr.classList.toggle('excluded-row', !!mov.excluded);
  renderMovsTotalsBar(state.months[monthId]);
}

function renderMovsTotalsBar(month) {
  const bar = document.getElementById('movsTotalsRow');
  if (!bar) return;

  // Calcular totales por persona excluyendo ajustes y excluidos
  const byPerson = {};
  state.persons.forEach(p => byPerson[p] = 0);

  const activeFilter = document.getElementById('personFilter').value;

  // Para análisis: necesitamos TODOS los movimientos del mes (sin filtro de persona/búsqueda)
  month.movements.forEach(m => {
    if (m.excluded || isAdjustment(m.category)) return;
    Object.entries(repartoDe(m)).forEach(([p, v]) => { if (byPerson[p] !== undefined) byPerson[p] += v; });
  });

  // --- Chips de persona (clickeables como filtro) ---
  const personChips = state.persons
    .filter(p => byPerson[p] > 0)
    .map(p => {
      const isActive = activeFilter === p;
      return `<div class="tot-chip ${isActive ? 'active' : ''}" onclick="filterByPerson('${p}')" title="Filtrar por ${p}">
        <span class="name">${p}</span>
        <span class="val">${fmtCLP(Math.round(byPerson[p]))}</span>
      </div>`;
    }).join('');

  bar.innerHTML = `
    <span class="tot-label">Suma por persona</span>
    ${personChips}
    <div class="tot-bill">
      <span class="tot-label">Facturado</span>
      <span class="bill-val">${fmtCLP(month.billAmount || 0)}</span>
      <button class="cq-ir" onclick="abrirCuadrar('${month.id}')">${chipCuadra(cuadratura(month))}${FLECHA}</button>
    </div>
  `;
}

function filterByPerson(person) {
  const sel = document.getElementById('personFilter');
  if (sel.value === person) {
    sel.value = 'all'; // toggle: click en el mismo = desactivar filtro
  } else {
    sel.value = person;
  }
  renderMonth();
}

/* Tipo de un movimiento. Si la app no está segura, lo pregunta ahí mismo:
   "¿Botillería?" y un botón Sí. Tocar el nombre abre la lista para elegir otro. */
function celdaTipo(m, month, idx, memo) {
  const raro = rarosDe(month)[m.id], duda = esDudoso(m, idx), sug = raro || (m.category ? null : sugerenciaDe(m, idx, memo)), cat = sug ? sug.cat : m.category, pregunta = duda || !!sug;
  const abrir = `onclick="openCatModal('${m.id}','${month.id}')"`;
  if (!cat) return `<span class="cat-pill uncategorized" ${abrir}><span class="sub-name">Sin categorizar</span></span>`;
  const p = parseCategory(cat), col = groupColor(p.group);
  return `<span class="tipo"><span class="cat-pill${pregunta ? ' duda' : ''}" ${abrir} ${pregunta ? `title="${escapeHtml(sug ? sug.por : 'La app lo adivinó')}. Toca para elegir otro"` : ''} style="border-color:color-mix(in srgb, ${col} 45%, transparent)">
      <span class="group-emoji-bg" style="background:${col}">${GROUPS[p.group].emoji}</span><span class="sub-name">${pregunta ? '¿' : ''}${escapeHtml(cat === 'AJUSTES > Reversa' ? (m.amount < 0 ? 'Devolución' : 'Prueba') : p.sub)}${pregunta ? '?' : ''}</span></span>${
    pregunta ? `<button class="si" onclick="confirmarTipo('${month.id}','${m.id}')" title="Confirmar ${escapeHtml(p.sub)}">Sí</button>` : ''}${raro ? `<button class="si no" onclick="dejarTipo('${month.id}','${m.id}')" title="Dejar ${escapeHtml(catCorta(m.category))}">No</button>` : ''}</span>${
    raro ? `<small class="ahora">Ahora: ${escapeHtml(catCorta(m.category))}. ${escapeHtml(raro.por)}.</small>` : ''}`;
}
// Confirma este y los demás del mismo comercio que esperan la misma respuesta en el mes
function confirmarTipo(monthId, movId) {
  const month = state.months[monthId], m = month.movements.find(x => x.id === movId); if (!m) return;
  _raros = null;
  const raro = rarosDe(month)[movId];
  if (raro) {   // en cuotas se corrige la compra entera; si no, los iguales del mes
    const x = esCuotas(m) && _raros.cad.find(q => q.L.some(z => z.m === m));
    const L = x ? x.L.filter(z => rarosDe(z.mes)[z.m.id]).map(z => z.m) : month.movements.filter(y => { const r = rarosDe(month)[y.id]; return r && r.cat === raro.cat && merchKey(y) === merchKey(m); });
    return aplicarTipos(L.map(y => ({ m: y, cat: raro.cat })), `${cleanMerchant(m.description)} en ${catCorta(raro.cat)}${L.length > 1 ? ` (${L.length}${x ? ' cuotas' : ''})` : ''}`, !!x);
  }
  const idx = indiceCats(), memo = {}, k = merchKey(m), cat = m.category || (sugerenciaDe(m, idx, memo) || {}).cat; if (!cat) return;
  const L = month.movements.filter(x => x === m || (k && merchKey(x) === k && (x.category ? x.category === cat && esDudoso(x, idx) : !x.excluded)));
  aplicarTipos(L.map(x => ({ m: x, cat })), `${cleanMerchant(m.description)} en ${catCorta(cat)}${L.length > 1 ? ` (${L.length})` : ''}`);
}
function dejarTipo(monthId, movId) {
  const month = state.months[monthId], m = month.movements.find(x => x.id === movId); if (!m) return;
  _raros = null; const R = rarosDe(month), c = esCuotas(m) && _raros.cad.find(q => q.L.some(z => z.m === m));
  const L = c ? c.L.filter(z => rarosDe(z.mes)[z.m.id]).map(z => z.m) : month.movements.filter(x => R[x.id] && merchKey(x) === merchKey(m) && x.category === m.category);
  aplicarTipos(L.map(x => ({ m: x, cat: x.category })), `${cleanMerchant(m.description)} se queda en ${catCorta(m.category)}`, true);
}
function porConfirmar(month) {   // las que se pueden confirmar todas juntas: dudas y sugerencias de tu historial
  const idx = indiceCats(), memo = {};
  return month.movements.filter(m => !m.excluded).map(m => {
    if (esDudoso(m, idx)) return { m, cat: m.category };
    const s = !m.category && sugerenciaDe(m, idx, memo);
    return s && s.seguro ? { m, cat: s.cat } : null;
  }).filter(Boolean);
}
function confirmarTodas() {
  const month = getCurrentMonth(), L = month ? porConfirmar(month) : [];
  if (L.length) aplicarTipos(L, `${L.length} ${L.length === 1 ? 'confirmada' : 'confirmadas'}`);
}
function aplicarTipos(L, msg, sinRegla) {
  if (!state.rules) state.rules = {};
  const antes = L.map(({ m }) => ({ id: m.id, category: m.category, duda: m.autoUncertain, ok: m.tipoOk })), reglas = {};
  L.forEach(({ m, cat }) => {
    const k = merchKey(m); m.category = cat; delete m.autoUncertain; m.tipoOk = true;
    if (k && !sinRegla) { if (!(k in reglas)) reglas[k] = state.rules[k]; state.rules[k] = cat; }
  });
  saveState(); renderAll();
  toast('✓ ' + msg, () => {
    const por = Object.fromEntries(antes.map(x => [x.id, x]));
    Object.values(state.months).forEach(mes => (mes.movements || []).forEach(m => { const x = por[m.id]; if (!x) return; m.category = x.category; if (x.duda) m.autoUncertain = true; else delete m.autoUncertain; if (!x.ok) delete m.tipoOk; }));
    Object.entries(reglas).forEach(([k, v]) => { if (v === undefined) delete state.rules[k]; else state.rules[k] = v; });
    saveState(); renderAll();
  });
}

function renderMovsTable(movs, month) {
  const sorted = [...movs].sort((a,b) => {
    if (!a.date) return 1; if (!b.date) return -1;
    return b.date.localeCompare(a.date);
  });
  document.getElementById('movsCount').textContent = `${sorted.length} movs`;
  const _hIdx = merchantIndex();   // para "N× antes"
  const _cIdx = indiceCats(), _memo = {};

  const tbody = document.getElementById('movsBody');
  tbody.innerHTML = sorted.map(m => {
    const isUncat = !m.category;
    const displayAmt = m.amount;
    const isNeg = displayAmt < 0;
    const isExcl = !!m.excluded;
    const p = m.category ? parseCategory(m.category) : null;
    const grp = p ? p.group : null;
    const grpEmoji = grp ? GROUPS[grp].emoji : '';
    const sub = p ? p.sub : 'Sin categorizar';
    const grpColor = grp ? groupColor(grp) : 'var(--yellow)';

    // Combinar las dos notas con el mismo estilo (cursiva dorada)
    const notes = [];
    if (m.userNote) notes.push(m.userNote);
    if (m.comment) notes.push(m.comment);
    const noteHtml = notes.length
      ? `<div class="desc-note" title="${escapeHtml(notes.join(' · '))}">${escapeHtml(notes.join(' · '))}</div>`
      : '';

    return `
      <tr class="${isUncat ? 'uncategorized' : ''} ${isExcl ? 'excluded-row' : ''}" data-id="${m.id}">
        <td class="excl-cell">
          <input type="checkbox" class="excl-cb" ${isExcl ? 'checked' : ''}
            title="${isExcl ? 'Incluir en suma' : 'Excluir de suma'}"
            onchange="toggleExcluded('${month.id}','${m.id}')">
        </td>
        <td class="date">${m.date ? fmtDate(m.date) : '—'}</td>
        <td class="desc">
          <div class="desc-main md-open" title="Ver historial · ${escapeHtml(m.descriptionRaw || m.description)}" onclick="openMovDetail('${month.id}','${m.id}')">${escapeHtml(m.description)}</div>
          ${noteHtml}
        </td>
        <td>
          ${celdaTipo(m, month, _cIdx, _memo)}
        </td>
        <td class="cuotas">${formatCuotas(m.cuotas)}</td>
        <td>
          <div class="person-chips">
            ${state.persons.map(pn => {
              const splitPct = m.personSplit ? m.personSplit[pn] : null;
              const isActive = m.personSplit ? !!splitPct : (m.person === pn);
              const cls = m.personSplit ? (splitPct ? 'split' : '') : (isActive ? 'active' : '');
              const label = (m.personSplit && splitPct) ? `${pn} <span style="opacity:.7">${splitPct}%</span>` : pn;
              return `<span class="person-chip ${cls}"
                    onclick="setPerson('${month.id}','${m.id}','${pn}', event)" title="Click: asignar a ${pn} · Shift+Click: dividir 50/50">${label}</span>`;
            }).join('')}
            <button class="ghost icon-btn" style="width:24px; height:22px; padding:0; font-size:14px; margin-left:4px" title="Dividir gasto por porcentaje" onclick="openSplitModal('${month.id}','${m.id}')">÷</button>
          </div>
        </td>
        <td class="amount ${isNeg ? 'neg' : ''}">${fmtCLP(displayAmt)}</td>
        <td style="white-space:nowrap">
          <button class="ghost icon-btn" title="Editar comentario" onclick="editComment('${month.id}','${m.id}')">${m.comment ? '📝' : '✎'}</button>
          ${receiptButton(month.id, m, 'table')}
        </td>
      </tr>
    `;
  }).join('') || `<tr><td colspan="8" style="text-align:center; color:var(--text-3); padding:40px">Sin movimientos con esos filtros</td></tr>`;

  // ── Vista tarjetas (mobile) ──
  const cardsWrap = document.getElementById('movsCards');
  if (cardsWrap) {
    cardsWrap.innerHTML = sorted.map(m => {
      const isUncat = !m.category;
      const displayAmt = m.amount;
      const isNeg = displayAmt < 0;
      const isExcl = !!m.excluded;
      const p = m.category ? parseCategory(m.category) : null;
      const grp = p ? p.group : null;
      const grpEmoji = grp ? GROUPS[grp].emoji : '';
      const sub = p ? p.sub : 'Sin categorizar';
      const grpColor = grp ? groupColor(grp) : 'var(--yellow)';
      const notes = [];
      if (m.userNote) notes.push(m.userNote);
      if (m.comment) notes.push(m.comment);
      const noteHtml = notes.length ? `<div class="mov-card-note">${escapeHtml(notes.join(' · '))}</div>` : '';
      const cuotasFmt = formatCuotas(m.cuotas);

      return `
        <div class="mov-card ${isUncat ? 'uncategorized' : ''} ${isExcl ? 'excluded' : ''}" data-id="${m.id}">
          <div class="mov-card-top md-open" onclick="openMovDetail('${month.id}','${m.id}')">
            <div class="mov-card-desc">
              <div class="mov-card-date">${m.date ? fmtDate(m.date) : '—'}</div>
              ${escapeHtml(m.description)}
              ${noteHtml}
            </div>
            <div class="mov-card-amount ${isNeg ? 'neg' : ''}">${fmtCLP(displayAmt)}</div>
          </div>
          <div class="mov-card-catrow">
            ${celdaTipo(m, month, _cIdx, _memo)}
            ${+String(m.cuotas || '').split('/')[1] > 1 ? `<span class="mov-card-cuotas">${cuotasFmt} cuotas</span>` : ''}
            ${(_hIdx[merchKey(m)] || 1) > 1 ? `<span class="mov-card-cuotas md-open" onclick="openMovDetail('${month.id}','${m.id}')" title="Ver historial">${_hIdx[merchKey(m)] - 1}× antes</span>` : ''}
            <div style="margin-left:auto; display:flex; gap:4px">
              <button class="ghost icon-btn" style="width:30px;height:30px" title="Comentario" onclick="editComment('${month.id}','${m.id}')">${m.comment ? '📝' : '✎'}</button>
              ${receiptButton(month.id, m, 'card')}
              <label class="ghost icon-btn" style="width:30px;height:30px; display:flex; align-items:center; justify-content:center" title="Excluir">
                <input type="checkbox" class="excl-cb" ${isExcl ? 'checked' : ''} onchange="toggleExcluded('${month.id}','${m.id}')" style="margin:0">
              </label>
            </div>
          </div>
          <div class="mov-card-persons">
            ${state.persons.map(pn => {
              const splitPct = m.personSplit ? m.personSplit[pn] : null;
              const isActive = m.personSplit ? !!splitPct : (m.person === pn);
              const cls = m.personSplit ? (splitPct ? 'split' : '') : (isActive ? 'active' : '');
              const label = (m.personSplit && splitPct) ? `${pn} ${splitPct}%` : pn;
              return `<span class="person-chip ${cls}" onclick="setPerson('${month.id}','${m.id}','${pn}', event)">${label}</span>`;
            }).join('')}
            <button class="ghost icon-btn split-btn" title="Dividir" onclick="openSplitModal('${month.id}','${m.id}')">÷</button>
          </div>
        </div>
      `;
    }).join('') || `<div style="text-align:center; color:var(--text-3); padding:40px">Sin movimientos con esos filtros</div>`;
  }

  // Renderizar barra de totales por persona
  renderMovsTotalsBar(month);
}

function escapeHtml(s) {
  if (!s) return '';
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

/* ============================================================
   ACCIONES
   ============================================================ */
function setPerson(monthId, movId, person, event) {
  event.stopPropagation();
  const mov = state.months[monthId].movements.find(m => m.id === movId);
  if (!mov) return;
  if (event.shiftKey) {
    if (!mov.personSplit) mov.personSplit = { [mov.person]: 50 };
    if (mov.personSplit[person]) {
      delete mov.personSplit[person];
      if (Object.keys(mov.personSplit).length === 1) {
        mov.person = Object.keys(mov.personSplit)[0];
        mov.personSplit = null;
      }
    } else {
      const n = Object.keys(mov.personSplit).length + 1;
      const pct = Math.round(100/n);
      Object.keys(mov.personSplit).forEach(k => mov.personSplit[k] = pct);
      mov.personSplit[person] = 100 - pct*(n-1);
    }
  } else {
    mov.person = person;
    mov.personSplit = null;
  }
  saveState();
  renderAll();
  if (!event.shiftKey) preguntarReparto(movId);
}

/* ============================================================
   SPLIT MODAL
   ============================================================ */
let _splitContext = null;  // { monthId, movId, mode, draft: {persona: pct} }

function openSplitModal(monthId, movId) {
  const mov = state.months[monthId].movements.find(m => m.id === movId);
  if (!mov) return;
  // Inicializar draft desde el split actual o desde "person"
  // null = persona NO está en el split. número (incluido 0) = está activa con ese %.
  const draft = {};
  state.persons.forEach(p => draft[p] = null);
  if (mov.personSplit) {
    Object.entries(mov.personSplit).forEach(([p, v]) => {
      if (draft[p] !== undefined) draft[p] = v;
    });
  } else if (mov.person && draft[mov.person] !== undefined) {
    draft[mov.person] = 100;
  } else if (state.persons.length > 0) {
    draft[state.persons[0]] = 100;
  }
  _splitContext = { monthId, movId, mode: 'pct', draft, amount: mov.amount };

  document.getElementById('splitModalDesc').innerHTML =
    `<strong>${escapeHtml(mov.description)}</strong>` +
    (mov.userNote ? ` <em style="color:var(--accent)">— ${escapeHtml(mov.userNote)}</em>` : '');
  document.getElementById('splitTotalAmount').textContent = fmtCLP(mov.amount);
  document.getElementById('learnPersonRule').checked = false;
  setSplitMode('pct');
  renderSplitRows();
  document.getElementById('splitModal').classList.add('visible');
}

function setSplitMode(mode) {
  if (!_splitContext) return;
  _splitContext.mode = mode;
  document.querySelectorAll('.split-mode-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  renderSplitRows();
}

function renderSplitRows() {
  if (!_splitContext) return;
  const { draft, mode, amount } = _splitContext;
  const container = document.getElementById('splitRows');
  container.innerHTML = state.persons.map(p => {
    const enabled = draft[p] !== null && draft[p] !== undefined;
    const pct = enabled ? draft[p] : 0;
    const amt = amount * (pct/100);

    if (mode === 'pct') {
      return `<div class="split-row ${enabled ? '' : 'disabled'}">
        <div class="person-name">
          <input type="checkbox" ${enabled ? 'checked' : ''} onchange="toggleSplitPerson('${p}', this.checked)">
          <span>${p}</span>
        </div>
        <div class="pct-input">
          <input type="number" step="1" min="0" max="100" value="${pct}" ${enabled ? '' : 'disabled'} oninput="updateSplitPct('${p}', this.value)" onfocus="this.select()">
        </div>
        <div class="amount-result">${fmtCLP(amt)}</div>
      </div>`;
    } else {
      return `<div class="split-row ${enabled ? '' : 'disabled'}">
        <div class="person-name">
          <input type="checkbox" ${enabled ? 'checked' : ''} onchange="toggleSplitPerson('${p}', this.checked)">
          <span>${p}</span>
        </div>
        <div class="pct-input" style="--curr:'$'">
          <input type="number" step="100" min="0" value="${Math.round(amt)}" ${enabled ? '' : 'disabled'} oninput="updateSplitAmount('${p}', this.value)" onfocus="this.select()" style="padding-right:10px">
        </div>
        <div class="amount-result">${pct.toFixed(1)}%</div>
      </div>`;
    }
  }).join('');

  updateSplitSummary();
}

function toggleSplitPerson(p, enabled) {
  if (!_splitContext) return;
  if (enabled) {
    // Activar persona. Si tenía un valor previo lo conservamos (no debería, pero por si acaso); si no, intentar autorrellenar.
    if (_splitContext.draft[p] === null || _splitContext.draft[p] === undefined) {
      // Autorrellenar: si la suma actual es < 100, asignarle el restante; si no, 0.
      const currentSum = Object.values(_splitContext.draft).reduce((s,v) => s + (v || 0), 0);
      const remaining = 100 - currentSum;
      _splitContext.draft[p] = remaining > 0 ? remaining : 0;
    }
  } else {
    _splitContext.draft[p] = null;
  }
  renderSplitRows();
}

function updateSplitPct(p, val) {
  if (!_splitContext) return;
  const v = parseFloat(val);
  _splitContext.draft[p] = isNaN(v) ? 0 : Math.max(0, Math.min(100, v));
  updateSplitSummary();
}

function updateSplitAmount(p, val) {
  if (!_splitContext) return;
  const amt = parseFloat(val);
  if (isNaN(amt) || _splitContext.amount <= 0) return;
  const pct = (amt / _splitContext.amount) * 100;
  _splitContext.draft[p] = Math.max(0, Math.min(100, pct));
  updateSplitSummary();
}

function updateSplitSummary() {
  if (!_splitContext) return;
  const { draft, amount, mode } = _splitContext;
  // Suma ignorando los null (inactivas)
  const sum = Object.values(draft).reduce((s,v) => s + (v || 0), 0);
  const summary = document.getElementById('splitSummary');
  const total = document.getElementById('splitSummaryTotal');
  const diff = Math.abs(sum - 100);
  if (diff < 0.5) {
    summary.className = 'split-summary ok';
    total.textContent = '✓ 100%';
  } else {
    summary.className = 'split-summary error';
    total.textContent = sum.toFixed(1) + '% · ' + (sum > 100 ? `excede ${(sum-100).toFixed(1)}%` : `falta ${(100-sum).toFixed(1)}%`);
  }
  // Actualizar valores mostrados (amount o pct) en cada fila sin re-render completo (mantiene foco)
  const rows = document.querySelectorAll('#splitRows .split-row');
  rows.forEach((row, i) => {
    const p = state.persons[i];
    const enabled = draft[p] !== null && draft[p] !== undefined;
    const pct = enabled ? draft[p] : 0;
    const amt = amount * (pct/100);
    const result = row.querySelector('.amount-result');
    if (mode === 'pct') {
      result.textContent = fmtCLP(amt);
    } else {
      result.textContent = pct.toFixed(1) + '%';
    }
  });
}

function splitPreset(preset) {
  if (!_splitContext) return;
  const persons = state.persons;
  const { draft } = _splitContext;
  // Reset todos a inactivo
  Object.keys(draft).forEach(p => draft[p] = null);
  if (preset === 'equal') {
    const n = persons.length;
    const base = Math.floor(100/n);
    persons.forEach((p, i) => draft[p] = base);
    draft[persons[0]] += 100 - base*n;
  } else if (preset === '5050') {
    if (persons.length >= 2) { draft[persons[0]] = 50; draft[persons[1]] = 50; }
  } else if (preset === '6040') {
    if (persons.length >= 2) { draft[persons[0]] = 60; draft[persons[1]] = 40; }
  } else if (preset === '7030') {
    if (persons.length >= 2) { draft[persons[0]] = 70; draft[persons[1]] = 30; }
  } else if (preset === 'full1') {
    if (persons.length >= 1) draft[persons[0]] = 100;
  }
  renderSplitRows();
}

function applySplit() {
  if (!_splitContext) return;
  const { monthId, movId, draft } = _splitContext;
  const mov = state.months[monthId].movements.find(m => m.id === movId);
  if (!mov) return;

  // Construir personSplit limpio: solo personas activas con > 0
  const split = {};
  Object.entries(draft).forEach(([p, v]) => {
    if (v !== null && v !== undefined && v > 0.05) split[p] = Math.round(v * 10) / 10;
  });
  const sum = Object.values(split).reduce((s,v) => s + v, 0);

  if (Object.keys(split).length === 0) {
    toast('Ningún porcentaje asignado');
    return;
  }

  if (Object.keys(split).length === 1 && Math.abs(sum - 100) < 0.5) {
    mov.person = Object.keys(split)[0];
    mov.personSplit = null;
  } else {
    mov.personSplit = split;
    mov.person = Object.keys(split)[0];
  }

  if (document.getElementById('learnPersonRule').checked) {
    const frag = extractMerchantKey(mov.descriptionRaw || mov.description);
    if (frag) {
      if (!state.personRules) state.personRules = {};
      state.personRules[frag] = mov.personSplit ? { split: {...mov.personSplit} } : { person: mov.person };
      let applied = 0;
      Object.values(state.months).forEach(m => {
        m.movements.forEach(mv => {
          if (mv.id === mov.id) return;
          const desc = (mv.descriptionRaw || mv.description || '').toUpperCase();
          if (!desc.includes(frag)) return;
          if (mov.personSplit) { mv.personSplit = {...mov.personSplit}; mv.person = mov.person; }
          else { mv.person = mov.person; mv.personSplit = null; }
          applied++;
        });
      });
      if (applied > 0) toast(`✓ Split aplicado a ${applied} movimiento(s) más`);
    }
  }

  saveState();
  closeModal('splitModal');
  renderAll();
  preguntarReparto(movId);
}

function clearSplit() {
  if (!_splitContext) return;
  const { monthId, movId } = _splitContext;
  const mov = state.months[monthId].movements.find(m => m.id === movId);
  if (!mov) return;
  mov.personSplit = null;
  // Mantener la primera persona como fallback
  if (!mov.person) mov.person = state.persons[0];
  saveState();
  closeModal('splitModal');
  renderAll();
  preguntarReparto(movId);
}

let _modalContext = null;
function openCatModal(movId, monthId) {
  const mov = state.months[monthId].movements.find(m => m.id === movId);
  if (!mov) return;
  _modalContext = { monthId, movId };

  const fullDesc = mov.descriptionRaw || mov.description;
  const noteSuffix = mov.userNote ? ` <em style="color:var(--accent)">(${escapeHtml(mov.userNote)})</em>` : '';
  document.getElementById('catModalDesc').innerHTML = escapeHtml(fullDesc) + noteSuffix;

  // Historial de este comercio
  const key = extractMerchantKey(fullDesc);
  const history = key ? getCommerceHistory(key) : [];
  const histContainer = document.getElementById('catHistorySection');
  if (history.length) {
    histContainer.style.display = 'block';
    document.getElementById('catHistoryList').innerHTML = history.map(h => {
      const p = parseCategory(h.cat);
      const grp = p ? GROUPS[p.group] : null;
      const safe = h.cat.replace(/'/g,"\\'");
      return `<button class="cat-option suggested" onclick="assignCat('${safe}')" style="display:inline-flex; align-items:center; gap:6px">
        ${grp ? grp.emoji : ''}
        <span>${p ? p.sub : h.cat}</span>
        <span style="opacity:0.5; font-size:10px; font-family:var(--mono)">${h.count}x</span>
      </button>`;
    }).join('');
  } else {
    histContainer.style.display = 'none';
  }

  // Sugerencias por tokens
  const sug = computeSuggestions(mov.descriptionRaw || mov.description, mov.userNote);
  const sugContainer = document.getElementById('suggestedCats');
  const sugTitle = document.getElementById('suggestedTitle');
  if (sug.length) {
    sugTitle.style.display = 'block';
    sugContainer.innerHTML = sug.map(c => renderCatOption(c, true)).join('');
  } else {
    sugTitle.style.display = 'none';
    sugContainer.innerHTML = '';
  }

  // Todas agrupadas
  document.getElementById('allCatsByGroup').innerHTML = GROUP_KEYS.map(g => {
    const subs = state.categories[g] || [];
    if (!subs.length) return '';
    return `<div class="cat-group-section">
      <div class="cat-group-header">
        <span class="emoji">${GROUPS[g].emoji}</span>
        <span class="name">${GROUPS[g].label}</span>
      </div>
      <div class="cat-options">
        ${subs.map(sub => renderCatOption(joinCategory(g, sub), false)).join('')}
      </div>
    </div>`;
  }).join('');

  document.getElementById('newCatGroup').innerHTML = GROUP_KEYS.map(g =>
    `<option value="${g}">${GROUPS[g].emoji} ${GROUPS[g].label}</option>`
  ).join('');

  document.getElementById('newCatInput').value = '';
  document.getElementById('learnRule').checked = true;
  document.getElementById('catModal').classList.add('visible');
}
function renderCatOption(catStr, isSuggested) {
  const p = parseCategory(catStr);
  if (!p) return '';
  const safe = catStr.replace(/'/g, "\\'");
  return `<div class="cat-option ${isSuggested ? 'suggested' : ''}" onclick="assignCat('${safe}')">
    <span style="margin-right:4px">${GROUPS[p.group].emoji}</span>${p.sub}
  </div>`;
}
function closeCatModal() {
  document.getElementById('catModal').classList.remove('visible');
  _modalContext = null;
}

function computeSuggestions(desc, userNote) {
  const u = (desc || '').toUpperCase() + ' ' + (userNote || '').toUpperCase();
  const tokens = u.split(/[\s\-*\/.,()]+/).filter(t => t.length >= 4 && !/^\d+$/.test(t));
  const score = {};
  Object.values(state.months).forEach(m => {
    m.movements.forEach(mv => {
      if (!mv.category || isAdjustment(mv.category)) return;
      const mu = (mv.descriptionRaw || mv.description || '').toUpperCase() + ' ' + (mv.userNote || '').toUpperCase();
      let hit = 0;
      tokens.forEach(t => { if (mu.includes(t)) hit++; });
      if (hit > 0) {
        score[mv.category] = (score[mv.category] || 0) + hit;
      }
    });
  });
  return Object.entries(score).sort((a,b) => b[1]-a[1]).slice(0, 4).map(([c]) => c);
}

function assignCat(cat) {
  if (!_modalContext) return;
  if (_modalContext.grupo) { const { donde, i } = _modalContext.grupo; closeCatModal(); return aplicarGrupo(donde, i, cat); }
  const { monthId, movId } = _modalContext;
  const mov = state.months[monthId].movements.find(m => m.id === movId);
  if (!mov) return;
  mov.category = cat; mov.tipoOk = true;
  delete mov.autoUncertain;
  if (document.getElementById('learnRule').checked) {
    const frag = extractMerchantKey(mov.descriptionRaw || mov.description);
    if (frag) {
      state.rules[frag] = cat;
      let applied = 0;
      Object.values(state.months).forEach(m => {
        m.movements.forEach(mv => {
          if (!mv.category && merchKey(mv) === frag) {
            mv.category = cat;
            applied++;
          }
        });
      });
      if (applied > 1) toast(`✓ Regla aplicada a ${applied} movimientos`);
    }
  }
  saveState();
  closeCatModal();
  renderAll();
}

function extractMerchantKey(desc) {
  const u = (desc || '').toUpperCase().trim();
  if (u.includes('PAGO PESOS TEF')) return 'PAGO PESOS TEF';
  if (u.includes('TASA INT')) {
    const before = u.split(/\s+TASA INT/i)[0];
    const tokens = before.split(/[\s\-*\/.,()]+/).filter(Boolean);
    return tokens.slice(0, 3).join(' ');
  }
  let cleaned = u.replace(/\s+(SANTIAGO|LAS CONDES|MAIPU|PROVIDENCIA|VITACURA|LAMPA|COYHAIQUE|11001SANTIAG)\b.*$/, '').trim();
  cleaned = cleaned.replace(/\s+\(.*\)$/, '').trim();
  const tokens = cleaned.split(/[\s\-*\/.,()]+/).filter(Boolean);
  if (tokens.length >= 2) return tokens.slice(0, 2).join(' ');
  return tokens[0] || '';
}

function createNewGroup() {
  const emoji = document.getElementById('newGroupEmoji').value.trim() || '🏷️';
  const name = document.getElementById('newGroupName').value.trim();
  if (!name) { toast('Ingresa un nombre para el grupo'); return; }

  // Key = nombre en mayúsculas sin espacios ni tildes
  const key = name.toUpperCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9]/g, '_');

  if (BASE_GROUPS[key] || (state.customGroups && state.customGroups[key])) {
    toast('Ya existe un grupo con ese nombre');
    return;
  }

  if (!state.customGroups) state.customGroups = {};
  // Asignar color de la paleta según cuántos custom hay
  const idx = Object.keys(state.customGroups).length % CUSTOM_GROUP_COLORS.length;
  state.customGroups[key] = {
    emoji,
    color: CUSTOM_GROUP_COLORS[idx],
    label: name
  };
  if (!state.categories[key]) state.categories[key] = [];

  saveState();

  // Refrescar el select de grupos y limpiar inputs
  document.getElementById('newCatGroup').innerHTML = getGroupKeys().map(g =>
    `<option value="${g}">${GROUPS[g].emoji} ${GROUPS[g].label}</option>`
  ).join('');
  document.getElementById('newCatGroup').value = key;
  document.getElementById('newGroupEmoji').value = '';
  document.getElementById('newGroupName').value = '';
  document.getElementById('newCatInput').focus();
  toast(`✓ Grupo "${name}" creado — ahora agrega una subcategoría`);
}

function createCatAndAssign() {
  const group = document.getElementById('newCatGroup').value;
  const sub = document.getElementById('newCatInput').value.trim();
  if (!sub) { toast('Ingresa un nombre'); return; }
  if (!state.categories[group]) state.categories[group] = [];
  if (!state.categories[group].includes(sub)) {
    state.categories[group].push(sub);
    state.categories[group].sort();
  }
  assignCat(joinCategory(group, sub));
}

function editComment(monthId, movId) {
  const mov = state.months[monthId].movements.find(m => m.id === movId);
  if (!mov) return;
  const v = prompt('Comentario para "' + mov.description + '":', mov.comment || '');
  if (v === null) return;
  mov.comment = v;
  saveState();
  renderMonth();
}

/* ============================================================
   SIN CATEGORIZAR
   ============================================================ */
function renderUncategorized() {
  const all = [];
  Object.values(state.months).forEach(m => {
    m.movements.filter(mv => !mv.category).forEach(mv => all.push({ month: m, mov: mv }));
  });
  const badge = document.getElementById('uncatBadge');
  if (all.length > 0) {
    badge.style.display = 'inline-flex';
    badge.textContent = all.length;
  } else {
    badge.style.display = 'none';
  }
  const mes = getCurrentMonth(); if (!mes) return;
  const n = mes.movements.filter(m => !m.category && !m.excluded).length, otros = all.filter(x => x.month.id !== mes.id && !x.mov.excluded).length;
  document.getElementById('uncatCount').textContent = nombreMes(mes);
  document.getElementById('uncatNota').innerHTML = (n ? 'Toca el tipo y se aplica a todos los del mismo comercio en este mes. ' : '') +
    (otros ? `Hay ${otros} en otros meses. <button class="r2-link" onclick="selectAllMonths();irAClasificar()">Ver todos</button>` : '');
  document.getElementById('uncatList').innerHTML = gruposHTML('movs', [mes]);
}

function getCommerceHistory(key) {
  // Buscar en movimientos categorizados cuántas veces se usó cada categoría para este comercio
  const tally = {};
  Object.values(state.months).forEach(m => {
    m.movements.forEach(mv => {
      if (!mv.category || isAdjustment(mv.category)) return;
      const k = extractMerchantKey(mv.descriptionRaw || mv.description);
      if (k === key) {
        tally[mv.category] = (tally[mv.category] || 0) + 1;
      }
    });
  });
  return Object.entries(tally).sort((a,b) => b[1]-a[1]).slice(0,3).map(([cat,count]) => ({ cat, count }));
}


function editIndivNote(monthId, movId) {
  // Reutilizar el modal de comentario existente
  editComment(monthId, movId);
}

/* ============================================================
   TENDENCIAS
   ============================================================ */
function renderTrends(monthsArg) {
  const months = monthsArg && monthsArg.length ? monthsArg : sortedMonths();
  if (!months.length) return;

  const totals = months.map(m => ({
    label: m.label,
    total: m.movements.filter(mv => !isAdjustment(mv.category)).reduce((s,mv) => s + mv.amount, 0),
    bill: m.billAmount
  }));

  const textColor = getComputedStyle(document.body).getPropertyValue('--text-2').trim();
  const lineColor = getComputedStyle(document.body).getPropertyValue('--line').trim();
  const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim();
  const blue = getComputedStyle(document.body).getPropertyValue('--blue').trim();

  const ctx = document.getElementById('trendChart');
  if (trendChartInst) trendChartInst.destroy();
  trendChartInst = new Chart(ctx, {
    type: 'line',
    data: {
      labels: totals.map(t => t.label),
      datasets: [
        { label: 'Total gastos', data: totals.map(t => t.total), borderColor: accent, backgroundColor: accent+'22', fill: true, tension: 0.35, pointRadius: 5, pointBackgroundColor: accent, borderWidth: 2.5 },
        { label: 'Monto facturado (banco)', data: totals.map(t => t.bill), borderColor: blue, borderDash: [4,4], fill: false, tension: 0.35, pointRadius: 3, borderWidth: 1.5 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: textColor, font: { size: 11 } } },
        tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtCLP(ctx.parsed.y)}` } }
      },
      scales: {
        x: { ticks: { color: textColor }, grid: { color: lineColor } },
        y: { ticks: { color: textColor, callback: v => fmtCLPshort(v) }, grid: { color: lineColor } }
      }
    }
  });

  // Stacked por GRUPO
  const datasetsCat = GROUP_KEYS.filter(g => g !== 'AJUSTES').map(g => ({
    label: GROUPS[g].emoji + ' ' + GROUPS[g].label,
    data: months.map(m => m.movements.filter(mv => groupOf(mv.category) === g).reduce((s,mv) => s + mv.amount, 0)),
    backgroundColor: getComputedStyle(document.body).getPropertyValue('--g-' + g.toLowerCase()).trim(),
    borderWidth: 0
  })).filter(d => d.data.some(v => v > 0));

  const ctx2 = document.getElementById('trendCatChart');
  if (trendCatChartInst) trendCatChartInst.destroy();
  trendCatChartInst = new Chart(ctx2, {
    type: 'bar',
    data: { labels: months.map(m => m.label), datasets: datasetsCat },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: textColor, font: { size: 10 }, boxWidth: 10, boxHeight: 10 } },
        tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtCLP(ctx.parsed.y)}` } }
      },
      scales: {
        x: { stacked: true, ticks: { color: textColor }, grid: { display: false } },
        y: { stacked: true, ticks: { color: textColor, callback: v => fmtCLPshort(v) }, grid: { color: lineColor } }
      }
    }
  });

  // Por persona
  const personColors = ['#d4a574','#7b9dd4','#6ec79a','#b08bd4','#e87766','#7ac4be'];
  const datasetsPerson = state.persons.map((p, i) => ({
    label: p,
    data: months.map(m => {
      let s = 0;
      m.movements.forEach(mv => {
        if (isAdjustment(mv.category)) return;
        s += repartoDe(mv)[p] || 0;
      });
      return s;
    }),
    backgroundColor: personColors[i % personColors.length]
  }));

  const ctx3 = document.getElementById('trendPersonChart');
  if (trendPersonChartInst) trendPersonChartInst.destroy();
  trendPersonChartInst = new Chart(ctx3, {
    type: 'bar',
    data: { labels: months.map(m => m.label), datasets: datasetsPerson },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: textColor, font: { size: 10 } } },
        tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtCLP(ctx.parsed.y)}` } }
      },
      scales: {
        x: { stacked: true, ticks: { color: textColor }, grid: { display: false } },
        y: { stacked: true, ticks: { color: textColor, callback: v => fmtCLPshort(v) }, grid: { color: lineColor } }
      }
    }
  });

  renderCompareTable(months);
}

function renderCompareTable(months) {
  const thead = document.querySelector('#compareTable thead');
  const tbody = document.querySelector('#compareTable tbody');
  thead.innerHTML = `<tr>
    <th>Grupo</th>
    ${months.map(m => `<th class="amount">${m.label}</th>`).join('')}
    <th class="amount">Total</th>
    <th class="amount">Promedio</th>
  </tr>`;

  const totalsRow = months.map(m => m.movements.filter(mv => !isAdjustment(mv.category)).reduce((s,mv)=>s+mv.amount,0));
  const grandTotal = totalsRow.reduce((s,v)=>s+v,0);

  const groupsList = GROUP_KEYS.filter(g => g !== 'AJUSTES');
  // Ordenar grupos por total acumulado
  const groupTotals = groupsList.map(g => ({
    g,
    total: months.reduce((s,m) => s + m.movements.filter(mv => groupOf(mv.category) === g).reduce((s,mv)=>s+mv.amount,0), 0)
  })).sort((a,b) => b.total - a.total).map(x => x.g);

  const rows = groupTotals.map(g => {
    const monthVals = months.map(m => m.movements.filter(mv => groupOf(mv.category) === g).reduce((s,mv)=>s+mv.amount,0));
    const total = monthVals.reduce((s,v)=>s+v,0);
    if (total === 0) return null;
    const avg = total / months.length;
    return `<tr>
      <td><span class="cat-pill" style="border-color:color-mix(in srgb, ${groupColor(g)} 45%, transparent)">
        <span class="group-emoji-bg" style="background:${groupColor(g)}">${GROUPS[g].emoji}</span>
        <span class="sub-name">${GROUPS[g].label}</span>
      </span></td>
      ${monthVals.map(v => `<td class="amount" style="color:${v > avg*1.5 ? 'var(--red)' : v < avg*0.5 ? 'var(--green)' : 'var(--text)'}">${v > 0 ? fmtCLP(v) : '—'}</td>`).join('')}
      <td class="amount" style="font-weight:600">${fmtCLP(total)}</td>
      <td class="amount" style="color:var(--text-2)">${fmtCLP(avg)}</td>
    </tr>`;
  }).filter(Boolean);

  const totalAvg = grandTotal / months.length;
  rows.push(`<tr style="border-top:2px solid var(--accent); background:var(--bg-3)">
    <td style="font-weight:600; font-family:var(--serif); font-size:14px">TOTAL</td>
    ${totalsRow.map(v => `<td class="amount" style="font-weight:600">${fmtCLP(v)}</td>`).join('')}
    <td class="amount" style="font-weight:700; color:var(--accent)">${fmtCLP(grandTotal)}</td>
    <td class="amount" style="font-weight:600; color:var(--accent)">${fmtCLP(totalAvg)}</td>
  </tr>`);

  tbody.innerHTML = rows.join('');
}

/* ============================================================
   AHORRO
   ============================================================ */
let savingsTypeChartInst, savingsProjectionChartInst;

function renderSavings() {
  const s = state.savings || { plan: {}, goals: [] };

  // Toolbar — año del plan (simplificado)
  const planYear = s.plan.year || new Date().getFullYear();
  document.getElementById('savPlanYear').value = planYear;
  document.getElementById('savUsdRate').value = s.plan.usdRate || '';

  const goals = s.goals || [];
  const activeGoals = goals.filter(g => g.active);
  document.getElementById('tab-savings').classList.toggle('sin-metas', !goals.length);
  const totalCurrent = goals.reduce((s, g) => s + goalEffectiveCurrent(g), 0);
  const totalMonthly = activeGoals.reduce((s, g) => s + (g.monthly || 0), 0);
  const totalTarget = goals.reduce((s, g) => s + (g.target || 0), 0);
  const totalPending = activeGoals.reduce((s, g) => s + Math.max(0, (g.target || 0) - goalEffectiveCurrent(g)), 0);
  const overallPct = totalTarget > 0 ? (totalCurrent / totalTarget * 100) : 0;
  const monthsToComplete = totalMonthly > 0 ? Math.ceil(totalPending / totalMonthly) : null;

  const kpis = [
    { label: 'Total ahorrado', value: totalCurrent, sub: `${activeGoals.length} metas activas`, isCurrency: true, featured: true },
    { label: 'Aporte mensual', value: totalMonthly, sub: 'programado', isCurrency: true },
    { label: 'Meta total', value: totalTarget, sub: 'objetivo', isCurrency: true },
    { label: 'Avance', value: overallPct.toFixed(1) + '%', sub: 'del objetivo', isText: true, accent: true },
    { label: 'Falta', value: totalPending, sub: 'por reunir', isCurrency: true, warn: totalPending > 0 },
    { label: 'Meses para llegar', value: monthsToComplete !== null ? monthsToComplete : '—', sub: monthsToComplete ? 'manteniendo aporte' : 'sin aporte mensual', isText: true }
  ];
  if (s.plan.usdRate) {
    kpis.push({ label: 'En USD', value: 'US$' + Math.round(totalCurrent / s.plan.usdRate).toLocaleString('es-CL'), sub: `tasa ${s.plan.usdRate}`, isText: true });
  }

  document.getElementById('savingsKpis').innerHTML = kpis.map(k => {
    let val;
    if (k.isText) val = k.value;
    else if (k.isCurrency) val = `<span class="currency">$</span>${Math.round(k.value).toLocaleString('es-CL')}`;
    else val = k.value;
    let valColor = '';
    if (k.warn && (typeof k.value === 'number' ? k.value > 0 : true)) valColor = 'color:var(--yellow)';
    else if (k.accent) valColor = 'color:var(--accent)';
    return `<div class="kpi ${k.featured ? 'featured' : ''}">
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value" style="${valColor}">${val}</div>
      ${k.sub ? `<div class="kpi-delta">${k.sub}</div>` : ''}
    </div>`;
  }).join('');

  const completed = goals.filter(g => (g.current || 0) >= (g.target || 0) && (g.target || 0) > 0).length;
  document.getElementById('savingsGoalsSub').textContent = `${activeGoals.length} activas · ${completed} completadas`;

  renderSavingsGoalsList(goals);
  renderPaymentCalendar(goals, planYear);
  renderSavingsProjection(goals, s.plan);
}

function renderSavingsGoalsList(goals) {
  const container = document.getElementById('savingsGoalsList');
  if (!goals.length) {
    container.innerHTML = '<div class="empty-state" style="padding:50px 30px; grid-column:1/-1"><p>Sin metas todavía. Crea tu primera meta para empezar a planificar.</p><button class="primary" onclick="openSavingsGoalModal()">Crear meta</button></div>';
    return;
  }
  const sorted = [...goals].sort((a, b) => {
    if (a.active !== b.active) return a.active ? -1 : 1;
    const pa = (a.target > 0) ? (a.current/a.target) : 0;
    const pb = (b.target > 0) ? (b.current/b.target) : 0;
    return pb - pa;
  });

  container.innerHTML = sorted.map(g => {
    const current = goalEffectiveCurrent(g);
    const base = g.current || 0;
    const paid = current - base;
    const target = g.target || 0;
    const monthly = g.monthly || 0;
    const pct = target > 0 ? Math.min(100, (current / target * 100)) : 0;
    const isComplete = target > 0 && current >= target;
    const remaining = Math.max(0, target - current);
    const monthsLeft = monthly > 0 ? Math.ceil(remaining / monthly) : null;
    const instColor = `var(--inst-${g.instrument || 'OTROS'})`;
    let cls = 'goal-mini';
    if (isComplete) cls += ' completed';
    if (!g.active) cls += ' inactive';

    const paidBadge = paid > 0
      ? `<span style="font-size:9px; color:var(--green); margin-left:4px">+${fmtCLPshort(paid)}</span>`
      : '';

    return `<div class="${cls}" style="--inst-color:${instColor}" onclick="openSavingsGoalModal('${g.id}')" title="Editar">
      <div class="goal-mini-header">
        <div class="goal-mini-name">${escapeHtml(g.name)}</div>
        <div class="goal-mini-pct" style="color:${isComplete ? 'var(--green)' : instColor}">${isComplete ? '✓' : pct.toFixed(0) + '%'}</div>
      </div>
      <div class="goal-mini-amounts">
        <div class="goal-mini-current"><span style="font-size:11px; color:var(--text-3)">$</span>${Math.round(current).toLocaleString('es-CL')}${paidBadge}</div>
        <div class="goal-mini-target">meta $${Math.round(target).toLocaleString('es-CL')}</div>
      </div>
      <div class="goal-mini-bar">
        <div class="goal-mini-bar-inner" style="width:${pct}%; background:${isComplete ? 'var(--green)' : instColor}"></div>
      </div>
      <div class="goal-mini-footer">
        <span>${INSTRUMENT_LABELS[g.instrument] || g.instrument || 'Otros'} · ${escapeHtml(g.owner || 'SEBA')}</span>
        <span>${remaining > 0 ? `falta $${Math.round(remaining).toLocaleString('es-CL')}` : ''}</span>
      </div>
    </div>`;
  }).join('');
}

/* ============================================================
   CALENDARIO DE PAGOS MENSUALES
   ============================================================ */
function renderPaymentCalendar(goals, year) {
  const table = document.getElementById('payCalendarTable');
  const sub = document.getElementById('payCalendarSub');
  if (!table) return;

  // Solo metas con aporte mensual > 0 y activas
  const payGoals = goals.filter(g => g.active && (g.monthly || 0) > 0);
  if (!payGoals.length) {
    table.innerHTML = '<tr><td style="padding:20px; color:var(--text-3); text-align:center">Sin metas con aporte mensual activo</td></tr>';
    return;
  }

  if (!state.savings.payments) state.savings.payments = {};

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-based

  const totalPaidMonths = payGoals.reduce((s, g) => {
    const gPayments = state.savings.payments[g.id] || {};
    return s + Object.values(gPayments).filter(v => v === 'paid').length;
  }, 0);
  const totalExpected = payGoals.reduce((s, g) => {
    const gPayments = state.savings.payments[g.id] || {};
    let exp = 0;
    for (let m = 0; m < 12; m++) {
      const key = `${year}-${String(m+1).padStart(2,'0')}`;
      if (year < currentYear || (year === currentYear && m <= currentMonth)) exp++;
    }
    return s + exp;
  }, 0);
  sub.textContent = `${year} · ${totalPaidMonths} de ${totalExpected} aportes pagados`;

  // Encabezado meses
  const monthLabels = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  const thead = `<thead><tr>
    <th class="goal-name-col">Meta</th>
    ${monthLabels.map(m => `<th>${m}</th>`).join('')}
    <th style="text-align:right; padding-right:10px">Pagado</th>
  </tr></thead>`;

  // Filas por meta
  const rows = payGoals.map(g => {
    const instColor = `var(--inst-${g.instrument || 'OTROS'})`;
    const gPayments = state.savings.payments[g.id] || {};
    let paidTotal = 0;
    const cells = monthLabels.map((_, mi) => {
      const key = `${year}-${String(mi+1).padStart(2,'0')}`;
      const isFuture = year > currentYear || (year === currentYear && mi > currentMonth);
      const status = gPayments[key] || (isFuture ? 'future' : 'pending');
      if (status === 'paid') paidTotal += g.monthly || 0;
      const icons = { paid: '✓', pending: '○', skipped: '—', future: '·' };
      const label = icons[status] || '○';
      const clickable = !isFuture;
      return `<td><div class="pay-cell ${status}" ${clickable ? `onclick="cyclePayment('${g.id}','${key}')"` : ''} title="${isFuture ? 'Mes futuro' : key}">${label}</div></td>`;
    }).join('');
    return `<tr>
      <td class="goal-name-col" style="color:${instColor}">${escapeHtml(g.name)}</td>
      ${cells}
      <td class="pay-goal-sum" style="text-align:right; padding-right:10px">${paidTotal > 0 ? fmtCLP(paidTotal) : '—'}</td>
    </tr>`;
  }).join('');

  // Fila de totales por mes
  const totalRow = `<tr style="border-top:2px solid var(--line)">
    <td class="goal-name-col" style="color:var(--text-3); font-size:9.5px">TOTAL MES</td>
    ${monthLabels.map((_, mi) => {
      const key = `${year}-${String(mi+1).padStart(2,'0')}`;
      const isFuture = year > currentYear || (year === currentYear && mi > currentMonth);
      const monthTotal = payGoals.reduce((s, g) => {
        const status = (state.savings.payments[g.id] || {})[key];
        return s + (status === 'paid' ? (g.monthly || 0) : 0);
      }, 0);
      return `<td class="pay-month-sum" style="color:${isFuture ? 'var(--text-3)' : monthTotal > 0 ? 'var(--green)' : 'var(--text-3)'}">${monthTotal > 0 ? fmtCLPshort(monthTotal) : '·'}</td>`;
    }).join('')}
    <td></td>
  </tr>`;

  table.innerHTML = thead + `<tbody>${rows}${totalRow}</tbody>`;
}

function cyclePayment(goalId, monthKey) {
  if (!state.savings.payments) state.savings.payments = {};
  if (!state.savings.payments[goalId]) state.savings.payments[goalId] = {};
  const current = state.savings.payments[goalId][monthKey] || 'pending';
  // ciclo: pending → paid → skipped → pending
  const next = { pending: 'paid', paid: 'skipped', skipped: 'pending' };
  state.savings.payments[goalId][monthKey] = next[current] || 'paid';
  saveState();
  // Re-render completo para que las cards reflejen el nuevo acumulado
  renderSavings();
}

/**
 * Calcula el saldo efectivo de una meta = saldo base + aportes pagados en el calendario.
 * NO modifica g.current — ese es el saldo anterior inmutable.
 */
function goalEffectiveCurrent(g) {
  const base = g.current || 0;
  const payments = (state.savings.payments || {})[g.id] || {};
  const paid = Object.values(payments).filter(v => v === 'paid').length;
  return base + paid * (g.monthly || 0);
}

function updatePlanYear() {
  const y = parseInt(document.getElementById('savPlanYear').value);
  if (!y || isNaN(y)) return;
  if (!state.savings.plan) state.savings.plan = {};
  state.savings.plan.year = y;
  saveState();
  renderPaymentCalendar(state.savings.goals || [], y);
  document.getElementById('payCalendarSub').textContent = `${y} · ...`;
}

function renderSavingsTypeChart(goals) {
  // Agregar por instrumento (saldo actual)
  const agg = {};
  goals.forEach(g => {
    const inst = g.instrument || 'OTROS';
    agg[inst] = (agg[inst] || 0) + (g.current || 0);
  });
  const data = Object.entries(agg).filter(([_, v]) => v > 0).sort((a,b) => b[1]-a[1]);
  const total = data.reduce((s, [_, v]) => s + v, 0);

  const ctx = document.getElementById('savingsTypeChart');
  if (savingsTypeChartInst) savingsTypeChartInst.destroy();

  if (!data.length) {
    ctx.getContext('2d').clearRect(0,0,ctx.width,ctx.height);
    document.getElementById('savingsTypeLegend').innerHTML = '<div style="color:var(--text-3); padding:20px; text-align:center">Sin datos</div>';
    return;
  }

  const colors = data.map(([inst]) => getComputedStyle(document.body).getPropertyValue('--inst-' + inst).trim() || '#888');

  savingsTypeChartInst = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: data.map(([inst]) => INSTRUMENT_LABELS[inst] || inst),
      datasets: [{
        data: data.map(([_, v]) => v),
        backgroundColor: colors,
        borderColor: getComputedStyle(document.body).getPropertyValue('--bg-2').trim(),
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => `${fmtCLP(ctx.parsed)} (${(ctx.parsed/total*100).toFixed(1)}%)`
          }
        }
      }
    }
  });

  const legend = document.getElementById('savingsTypeLegend');
  legend.innerHTML = data.map(([inst, val], i) => `
    <div class="legend-item">
      <div class="legend-item-left">
        <div class="dot" style="background:${colors[i]}"></div>
        <div class="legend-item-name">${INSTRUMENT_LABELS[inst] || inst}</div>
      </div>
      <div class="legend-item-amount">${fmtCLP(val)} <span style="color:var(--text-3)">${(val/total*100).toFixed(0)}%</span></div>
    </div>
  `).join('');
}

function renderSavingsProjection(goals, plan) {
  const ctx = document.getElementById('savingsProjectionChart');
  if (savingsProjectionChartInst) savingsProjectionChartInst.destroy();

  // Determinar rango temporal: desde startDate hasta endDate, o si no hay, 12 meses desde hoy
  const today = new Date();
  let start, end;
  if (plan.startDate) start = parseISO(plan.startDate);
  else { start = new Date(today.getFullYear(), today.getMonth(), 1); }
  if (plan.endDate) end = parseISO(plan.endDate);
  else { end = new Date(start.getFullYear(), start.getMonth() + 12, 1); }

  // Construir labels mes a mes
  const labels = [];
  const months = [];
  let cur = new Date(start.getFullYear(), start.getMonth(), 1);
  while (cur <= end) {
    labels.push(MONTH_NAMES[cur.getMonth()] + ' ' + String(cur.getFullYear()).slice(2));
    months.push(new Date(cur));
    cur.setMonth(cur.getMonth() + 1);
    if (months.length > 60) break; // safety
  }

  // Datos: para cada meta activa, calcular saldo proyectado mes a mes
  const activeGoals = goals.filter(g => g.active);
  const datasets = [];

  // Acumulado (todas las metas sumadas)
  const totalCurrent = goals.reduce((s, g) => s + (g.current || 0), 0);
  const totalMonthly = activeGoals.reduce((s, g) => s + (g.monthly || 0), 0);
  const totalTarget = goals.reduce((s, g) => s + (g.target || 0), 0);

  const accumulated = months.map((_, i) => {
    // En el mes i, el saldo proyectado es totalCurrent + totalMonthly * i
    // pero capeado al target
    const projected = totalCurrent + totalMonthly * i;
    return Math.min(projected, totalTarget);
  });

  const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim();
  const green = getComputedStyle(document.body).getPropertyValue('--green').trim();
  const blue = getComputedStyle(document.body).getPropertyValue('--blue').trim();
  const textColor = getComputedStyle(document.body).getPropertyValue('--text-2').trim();
  const lineColor = getComputedStyle(document.body).getPropertyValue('--line').trim();

  datasets.push({
    label: 'Saldo proyectado',
    data: accumulated,
    borderColor: accent,
    backgroundColor: accent + '22',
    fill: true,
    tension: 0.25,
    pointRadius: 3,
    pointHoverRadius: 6,
    borderWidth: 2.5
  });

  // Línea horizontal: meta total
  datasets.push({
    label: 'Meta total',
    data: months.map(() => totalTarget),
    borderColor: green,
    borderDash: [6, 4],
    fill: false,
    pointRadius: 0,
    borderWidth: 1.5
  });

  // Línea horizontal: saldo actual
  datasets.push({
    label: 'Saldo actual',
    data: months.map(() => totalCurrent),
    borderColor: blue,
    borderDash: [2, 4],
    fill: false,
    pointRadius: 0,
    borderWidth: 1
  });

  savingsProjectionChartInst = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { labels: { color: textColor, font: { size: 11 } } },
        tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtCLP(ctx.parsed.y)}` } }
      },
      scales: {
        x: { ticks: { color: textColor, font: { family: 'JetBrains Mono', size: 10 } }, grid: { color: lineColor } },
        y: { ticks: { color: textColor, callback: v => fmtCLPshort(v) }, grid: { color: lineColor } }
      }
    }
  });

  // Subtítulo: cuándo llegamos a la meta
  let subText = '';
  if (totalMonthly > 0 && totalCurrent < totalTarget) {
    const monthsLeft = Math.ceil((totalTarget - totalCurrent) / totalMonthly);
    if (monthsLeft <= months.length) {
      const target = new Date(start.getFullYear(), start.getMonth() + monthsLeft, 1);
      subText = `Meta alcanzable en ${monthsLeft} mes${monthsLeft !== 1 ? 'es' : ''} (${MONTH_NAMES[target.getMonth()]} ${target.getFullYear()})`;
    } else {
      subText = `Faltan ${monthsLeft} meses al ritmo actual`;
    }
  } else if (totalCurrent >= totalTarget && totalTarget > 0) {
    subText = '✓ Meta alcanzada';
  } else {
    subText = 'Saldo acumulado mes a mes';
  }
  document.getElementById('savingsProjectionSub').textContent = subText;
}

function updatePlanDates() { /* deprecated — replaced by updatePlanYear */ }
function updateUsdRate() {
  if (!state.savings) state.savings = { plan: {}, goals: [] };
  const v = parseFloat(document.getElementById('savUsdRate').value);
  state.savings.plan.usdRate = isNaN(v) ? null : v;
  saveState();
  renderSavings();
}

/* Goal modal */
let _editingGoalId = null;
function openSavingsGoalModal(goalId) {
  _editingGoalId = goalId || null;
  // Llenar select de owner con personas actuales + opcion FAMILIA
  const ownerSel = document.getElementById('goalOwner');
  ownerSel.innerHTML = state.persons.map(p => `<option value="${p}">${p}</option>`).join('') +
    '<option value="FAMILIA">FAMILIA</option>';

  if (goalId) {
    const g = (state.savings.goals || []).find(x => x.id === goalId);
    if (!g) return;
    document.getElementById('savingsGoalModalTitle').textContent = 'Editar meta';
    document.getElementById('goalName').value = g.name || '';
    document.getElementById('goalOwner').value = g.owner || 'SEBA';
    document.getElementById('goalInstrument').value = g.instrument || 'LIQUIDO';
    document.getElementById('goalCurrent').value = g.current || 0;
    document.getElementById('goalMonthly').value = g.monthly || 0;
    document.getElementById('goalTarget').value = g.target || 0;
    document.getElementById('goalActive').checked = g.active !== false;
    document.getElementById('goalDeleteBtn').style.display = 'inline-flex';
  } else {
    document.getElementById('savingsGoalModalTitle').textContent = 'Nueva meta de ahorro';
    document.getElementById('goalName').value = '';
    document.getElementById('goalOwner').value = state.persons[0] || 'SEBA';
    document.getElementById('goalInstrument').value = 'LIQUIDO';
    document.getElementById('goalCurrent').value = '';
    document.getElementById('goalMonthly').value = '';
    document.getElementById('goalTarget').value = '';
    document.getElementById('goalActive').checked = true;
    document.getElementById('goalDeleteBtn').style.display = 'none';
  }
  document.getElementById('savingsGoalModal').classList.add('visible');
}

function saveSavingsGoal() {
  const name = document.getElementById('goalName').value.trim();
  if (!name) { toast('Falta el nombre'); return; }
  const goal = {
    name,
    owner: document.getElementById('goalOwner').value,
    instrument: document.getElementById('goalInstrument').value,
    current: parseFloat(document.getElementById('goalCurrent').value) || 0,
    monthly: parseFloat(document.getElementById('goalMonthly').value) || 0,
    target: parseFloat(document.getElementById('goalTarget').value) || 0,
    active: document.getElementById('goalActive').checked
  };

  if (!state.savings) state.savings = { plan: {}, goals: [] };
  if (!state.savings.goals) state.savings.goals = [];

  if (_editingGoalId) {
    const idx = state.savings.goals.findIndex(g => g.id === _editingGoalId);
    if (idx !== -1) {
      state.savings.goals[idx] = { ...state.savings.goals[idx], ...goal };
    }
  } else {
    goal.id = 'g_' + Math.random().toString(36).slice(2, 10);
    goal.createdAt = new Date().toISOString();
    state.savings.goals.push(goal);
  }
  saveState();
  closeModal('savingsGoalModal');
  renderSavings();
  _editingGoalId = null;
}

function deleteSavingsGoal() {
  if (!_editingGoalId) return;
  if (!confirm('¿Eliminar esta meta?')) return;
  state.savings.goals = (state.savings.goals || []).filter(g => g.id !== _editingGoalId);
  saveState();
  closeModal('savingsGoalModal');
  renderSavings();
  _editingGoalId = null;
}

/* ============================================================
   SETTINGS
   ============================================================ */
function openSettings() {
  document.getElementById('settingsModal').classList.add('visible');
  renderPersonsEditor();
  const pCount = state.personRules ? Object.keys(state.personRules).length : 0;
  document.getElementById('rulesCount').textContent = `${Object.keys(state.rules).length} reglas de categoría · ${pCount} reglas de split`;
  const totalSubs = Object.values(state.categories).reduce((s,arr) => s + arr.length, 0);
  document.getElementById('catsCount').textContent = `${GROUP_KEYS.length} grupos · ${totalSubs} subcategorías`;
  document.getElementById('baseSalaryInput').value = state.baseSalary || '';
}
function saveBaseSalary() {
  const v = parseInt(document.getElementById('baseSalaryInput').value);
  state.baseSalary = isNaN(v) ? null : v;
  saveState();
  renderMonth();
}
function closeSettings() {
  document.getElementById('settingsModal').classList.remove('visible');
  populatePersonFilter();
  renderAll();
}
function closeModal(id) { document.getElementById(id).classList.remove('visible'); }

function renderPersonsEditor() {
  const ed = document.getElementById('personsEditor');
  ed.innerHTML = state.persons.map((p, i) => `
    <div class="person-row">
      <input type="text" value="${p}" data-idx="${i}" onchange="renamePerson(${i}, this.value)">
      ${state.persons.length > 1 ? `<button class="ghost icon-btn" style="padding:0; width:auto; height:auto; border:none; color:var(--red)" onclick="removePerson(${i})">×</button>` : ''}
    </div>
  `).join('');
}
function addPerson() {
  state.persons.push('NUEVA');
  saveState();
  renderPersonsEditor();
}
function renamePerson(idx, newName) {
  newName = newName.trim().toUpperCase().slice(0, 12);
  if (!newName) return;
  const old = state.persons[idx];
  if (old === newName) return;
  state.persons[idx] = newName;
  Object.values(state.months).forEach(m => m.movements.forEach(mv => {
    if (mv.person === old) mv.person = newName;
    if (mv.personSplit && mv.personSplit[old] !== undefined) {
      mv.personSplit[newName] = mv.personSplit[old];
      delete mv.personSplit[old];
    }
    if (mv.cobro && mv.cobro[old]) { mv.cobro[newName] = mv.cobro[old]; delete mv.cobro[old]; }
  }));
  saveState();
  renderPersonsEditor();
}
function removePerson(idx) {
  if (state.persons.length <= 1) { toast('Debe quedar al menos una'); return; }
  if (!confirm('¿Eliminar persona? Los movimientos asignados pasarán a la primera.')) return;
  const removed = state.persons.splice(idx, 1)[0];
  const fallback = state.persons[0];
  Object.values(state.months).forEach(m => m.movements.forEach(mv => {
    if (mv.person === removed) mv.person = fallback;
    if (mv.cobro) delete mv.cobro[removed];
    if (mv.personSplit && mv.personSplit[removed]) {
      delete mv.personSplit[removed];
      if (!Object.keys(mv.personSplit).length) mv.personSplit = null;
    }
  }));
  saveState();
  renderPersonsEditor();
}

function viewRules() {
  const list = document.getElementById('rulesList');
  const entries = Object.entries(state.rules).sort();
  list.innerHTML = entries.length ? entries.map(([frag, cat]) => {
    const p = parseCategory(cat);
    return `<div style="display:flex; gap:8px; align-items:center; padding:8px 10px; border-bottom:1px solid var(--line); font-size:12px">
      <code style="background:var(--bg-3); padding:3px 8px; border-radius:5px; font-family:var(--mono); flex:1; overflow:hidden; text-overflow:ellipsis">${escapeHtml(frag)}</code>
      <span style="color:var(--text-3)">→</span>
      ${p ? `<span class="cat-pill" style="border-color:color-mix(in srgb, ${groupColor(p.group)} 45%, transparent)">
        <span class="group-emoji-bg" style="background:${groupColor(p.group)}">${GROUPS[p.group].emoji}</span>
        <span class="sub-name">${p.sub}</span>
      </span>` : `<span>${escapeHtml(cat)}</span>`}
      <button class="ghost icon-btn" style="border:none; color:var(--red)" onclick="deleteRule('${frag.replace(/'/g,"\\'")}')">×</button>
    </div>`;
  }).join('') : '<div style="color:var(--text-3); padding:20px; text-align:center">Sin reglas aún</div>';
  document.getElementById('rulesModal').querySelector('h3').textContent = 'Reglas de categoría';
  document.getElementById('rulesModal').querySelector('.modal-desc').textContent = 'Cada vez que categorizas un comercio, la app recuerda la regla.';
  document.getElementById('rulesModal').classList.add('visible');
}
function deleteRule(frag) {
  delete state.rules[frag];
  saveState();
  viewRules();
}
function resetRules() {
  if (!confirm('¿Borrar TODAS las reglas (categoría y split)?')) return;
  state.rules = {};
  state.personRules = {};
  saveState();
  toast('Reglas borradas');
  closeSettings();
}

function viewPersonRules() {
  const list = document.getElementById('rulesList');
  const entries = Object.entries(state.personRules || {}).sort();
  list.innerHTML = entries.length ? entries.map(([frag, rule]) => {
    let display;
    if (rule.split) {
      display = Object.entries(rule.split).map(([p, v]) =>
        `<span class="person-chip split" style="cursor:default">${p} ${v}%</span>`
      ).join(' ');
    } else {
      display = `<span class="person-chip active" style="cursor:default">${rule.person}</span>`;
    }
    return `<div style="display:flex; gap:8px; align-items:center; padding:8px 10px; border-bottom:1px solid var(--line); font-size:12px; flex-wrap:wrap">
      <code style="background:var(--bg-3); padding:3px 8px; border-radius:5px; font-family:var(--mono); flex:1; min-width:140px; overflow:hidden; text-overflow:ellipsis">${escapeHtml(frag)}</code>
      <span style="color:var(--text-3)">→</span>
      <div style="display:flex; gap:4px; flex-wrap:wrap">${display}</div>
      <button class="ghost icon-btn" style="border:none; color:var(--red)" onclick="deletePersonRule('${frag.replace(/'/g,"\\'")}')">×</button>
    </div>`;
  }).join('') : '<div style="color:var(--text-3); padding:20px; text-align:center">Sin reglas de split aún</div>';
  document.getElementById('rulesModal').querySelector('h3').textContent = 'Reglas de split (personas)';
  document.getElementById('rulesModal').querySelector('.modal-desc').textContent = 'Cuando categorizas un movimiento con división por porcentaje y marcas "Recordar", la regla queda guardada acá.';
  document.getElementById('rulesModal').classList.add('visible');
}

function deletePersonRule(frag) {
  delete state.personRules[frag];
  saveState();
  viewPersonRules();
}

function viewCats() {
  const list = document.getElementById('catsList');
  list.innerHTML = GROUP_KEYS.map(g => {
    const subs = state.categories[g] || [];
    return `<div class="cat-group-section" style="margin-bottom:18px">
      <div class="cat-group-header">
        <span class="emoji">${GROUPS[g].emoji}</span>
        <span class="name">${GROUPS[g].label}</span>
        <span style="margin-left:auto; font-family:var(--mono); font-size:10px; color:var(--text-3)">${subs.length} sub</span>
      </div>
      <div class="cat-options" style="margin-top:8px">
        ${subs.map(sub => `
          <span class="cat-option" style="cursor:default" title="${escapeHtml(sub)}">
            ${escapeHtml(sub)}
            <button class="ghost icon-btn" style="margin-left:4px; border:none; padding:0; width:16px; height:16px; color:var(--red)" onclick="deleteSub('${g}','${sub.replace(/'/g,"\\'")}')">×</button>
          </span>
        `).join('')}
        <span class="cat-option" style="border-style:dashed; cursor:pointer" onclick="addSub('${g}')">+ agregar</span>
      </div>
    </div>`;
  }).join('');
  document.getElementById('catsModal').classList.add('visible');
}
function deleteSub(g, sub) {
  if (!confirm(`¿Eliminar "${sub}" del grupo ${g}? Los movimientos con esta categoría quedarán sin categorizar.`)) return;
  state.categories[g] = state.categories[g].filter(s => s !== sub);
  const cat = joinCategory(g, sub);
  Object.values(state.months).forEach(m => m.movements.forEach(mv => {
    if (mv.category === cat) mv.category = null;
  }));
  // Borrar reglas que apunten a esta categoría
  Object.keys(state.rules).forEach(k => {
    if (state.rules[k] === cat) delete state.rules[k];
  });
  saveState();
  viewCats();
}
function addSub(g) {
  const v = prompt(`Nueva subcategoría para ${GROUPS[g].label}:`);
  if (!v) return;
  const sub = v.trim();
  if (!sub) return;
  if (!state.categories[g]) state.categories[g] = [];
  if (state.categories[g].includes(sub)) { toast('Ya existe'); return; }
  state.categories[g].push(sub);
  state.categories[g].sort();
  saveState();
  viewCats();
}

/* ============================================================
   IMPORT / EXPORT
   ============================================================ */
function exportData() {
  openSyncModal();
}

/* El archivo es el estado de siempre más una clave "respaldo" con lo que vive
   fuera de él: las compras del Registro y las fotos de boletas. Al importar, esa
   clave se separa: si quedara en el estado, engordaría el documento principal. */
let _fotosCache = {}, _respTurno = 0, _respListo = null;
function idsDeFotos() {
  const ids = todosLosMovs().filter(({ x }) => x.hasReceipt).map(({ x }) => x.receiptRef || x.id);
  REG.forEach(e => { if (e.foto) ids.push('reg_' + e.id); });
  return [...new Set(ids)];
}
function armarRespaldo(fotos) {
  const r = { version: 1, fecha: new Date().toISOString() };
  if (_regListo) r.registro = REG;
  if (fotos) r.fotos = fotos;
  return JSON.stringify({ ...state, respaldo: r });
}
// El archivo se prepara al abrir la ventana: en iPhone, "Compartir" solo funciona
// si parte apenas tocas el botón, no después de esperar las fotos.
async function prepararRespaldo() {
  const turno = ++_respTurno, ids = idsDeFotos(), box = document.getElementById('syncDataSummary');
  const chk = document.getElementById('syncFotos'), quiere = chk.checked && ids.length > 0;
  document.getElementById('syncFotosFila').style.display = ids.length ? '' : 'none';
  document.getElementById('syncFotosN').textContent = ids.length;
  const btns = [...document.querySelectorAll('#syncModal .sync-go')], listo = si => btns.forEach(b => { b.disabled = !si; });
  _respListo = null; listo(false);
  const fotos = {}; let fallas = 0;
  if (quiere) {
    const { getDoc } = window._fb, cola = ids.slice(); let hechas = 0;
    const obrero = async () => {
      while (cola.length && turno === _respTurno) {
        const id = cola.shift();
        try {
          if (!_fotosCache[id]) { const s = await getDoc(receiptDocRef(_currentUser.uid, id)); if (s.exists()) _fotosCache[id] = s.data(); }
          if (_fotosCache[id]) fotos[id] = _fotosCache[id]; else fallas++;
        } catch (err) { console.error(err); fallas++; }
        if (turno === _respTurno) box.textContent = `Preparando fotos: ${++hechas} de ${ids.length}…`;
      }
    };
    await Promise.all([obrero(), obrero(), obrero(), obrero()]);
    if (turno !== _respTurno) return;
  }
  _respListo = armarRespaldo(quiere ? fotos : null);
  const nm = Object.keys(state.months || {}).length, kb = new Blob([_respListo]).size / 1024, nf = Object.keys(fotos).length;
  const movs = Object.values(state.months || {}).reduce((s, m) => s + (m.movements || []).length, 0);
  box.innerHTML = `${nm} ${nm === 1 ? 'mes' : 'meses'} · ${movs.toLocaleString('es-CL')} movimientos · ${
    _regListo ? `${REG.length} ${REG.length === 1 ? 'compra' : 'compras'} del Registro` : '<b class="cg-mal">sin el Registro, no se pudo leer</b>'}${
    nf ? ` · ${nf} ${nf === 1 ? 'foto' : 'fotos'}` : ''} · ${kb > 1024 ? (kb / 1024).toFixed(1).replace('.', ',') + ' MB' : Math.round(kb) + ' KB'}${
    fallas ? `<br><b class="cg-mal">${fallas} ${fallas === 1 ? 'foto no se pudo leer' : 'fotos no se pudieron leer'}</b>` : ''}`;
  listo(true);
}
function openSyncModal() {
  document.getElementById('syncModal').classList.add('visible');
  _fotosCache = {};
  prepararRespaldo();
}
const nombreRespaldo = () => `gastos_${hoyISO()}.json`;

function doExportJSON() {
  if (!_respListo) return;
  const url = URL.createObjectURL(new Blob([_respListo], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreRespaldo();
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  toast('✓ Archivo descargado');
}

function doShareWhatsApp() {
  if (!_respListo) return;
  const blob = new Blob([_respListo], { type: 'application/json' });
  const fileName = nombreRespaldo();

  // Web Share API — funciona en mobile Chrome/Safari
  if (navigator.share && navigator.canShare) {
    const file = new File([blob], fileName, { type: 'application/json' });
    if (navigator.canShare({ files: [file] })) {
      navigator.share({
        title: 'Datos Gastos Dashboard',
        text: 'Respaldo del dashboard de gastos',
        files: [file]
      }).then(() => {
        closeModal('syncModal');
        toast('✓ Compartido');
      }).catch(() => {});
      return;
    }
  }

  // Fallback: descargar + abrir WhatsApp Web con instrucción
  doExportJSON();
  setTimeout(() => {
    const msg = encodeURIComponent('Te envío el respaldo del dashboard de gastos 📊 — impórtalo desde el botón "Importar" en el dashboard.');
    window.open('https://wa.me/?text=' + msg, '_blank');
  }, 800);
}

function doCopyInstructions() {
  const steps = `Para cargar tus datos en otro dispositivo:\n1. Descarga el archivo JSON desde el dashboard (botón exportar)\n2. Envíatelo por WhatsApp, AirDrop, email o cualquier medio\n3. Abre el dashboard en el otro dispositivo\n4. Toca el ícono de importar (flecha hacia arriba) y selecciona el archivo JSON`;
  navigator.clipboard?.writeText(steps).then(() => toast('✓ Instrucciones copiadas'))
    .catch(() => toast('Copia el texto manualmente'));
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const imported = JSON.parse(e.target.result);
      if (!imported.months) throw new Error('Formato inválido');
      const extra = imported.respaldo || {};
      delete imported.respaldo;
      const reg = Array.isArray(extra.registro) ? extra.registro.filter(r => r && r.id) : null, fotos = Object.entries(extra.fotos || {});
      const nm = Object.keys(imported.months).length;
      if (reg && !_regListo) throw new Error('no puedo leer tu Registro ahora, intenta de nuevo con conexión');
      if (!confirm(`Este respaldo${extra.fecha ? ' del ' + new Date(extra.fecha).toLocaleDateString('es-CL') : ''} trae ${nm} ${nm === 1 ? 'mes' : 'meses'}${
        reg ? `, ${reg.length} ${reg.length === 1 ? 'compra' : 'compras'} del Registro y ${fotos.length} ${fotos.length === 1 ? 'foto' : 'fotos'}` : ' (es antiguo: no trae el Registro)'}.\n\n` +
        `Reemplaza tus movimientos actuales. Las compras que tengas en el Registro y no estén en el archivo se conservan.\n\n¿Seguir?`)) return;
      if (!Array.isArray(imported.prestamos)) imported.prestamos = PRE();
      state = imported;
      normalizeLoadedState();
      migrateTaxonomy(state);
      await saveState({ immediate: true });
      const fallas = await restaurarRegistro(reg, fotos);
      await revisarRegistro();
      renderAll();
      toast(fallas ? `⚠ Datos importados, pero ${fallas} ${fallas === 1 ? 'elemento' : 'elementos'} del Registro o fotos no se guardaron. Vuelve a importar.` : '✓ Datos importados');
    } catch (err) {
      console.error(err);
      toast('Error: ' + err.message);
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

async function restaurarRegistro(reg, fotos) {
  const { setDoc } = window._fb, uid = _currentUser.uid;
  let fallas = 0, hechas = 0;
  for (const [id, data] of fotos) {
    try { await setDoc(receiptDocRef(uid, id), data); } catch (err) { console.error(err); fallas++; }
    if (++hechas % 5 === 0) toast(`Restaurando fotos: ${hechas} de ${fotos.length}…`);
  }
  for (const r of reg || []) {
    const i = REG.findIndex(x => x.id === r.id);
    if (i >= 0) REG[i] = r; else REG.push(r);
    try { await guardarReg(r); } catch (err) { console.error(err); fallas++; }
  }
  return fallas;
}

function exportCurrentMonth() {
  const month = getCurrentMonth();
  if (!month) return;
  const headers = ['Fecha','Descripción','Comentario paréntesis','Comentario propio','Grupo','Subcategoría','Cuotas','Persona','Monto'];
  const rows = month.movements.map(m => {
    const p = m.category ? parseCategory(m.category) : null;
    return [
      m.date || '',
      (m.description || '').replace(/"/g, '""'),
      (m.userNote || '').replace(/"/g, '""'),
      (m.comment || '').replace(/"/g, '""'),
      p ? p.group : '',
      p ? p.sub : '',
      m.cuotas || '',
      m.personSplit ? Object.entries(m.personSplit).map(([pn,v])=>`${pn}:${v}%`).join(';') : m.person,
      m.amount
    ];
  });
  const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gastos_${month.id}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

async function deleteCurrentMonth() {
  const month = getCurrentMonth();
  if (!month) return;
  if (!confirm(`¿Eliminar ${month.label}? Esta acción no se puede deshacer.`)) return;
  await deleteReceiptsOfMonth(month);   // si no, las fotos quedan huérfanas
  delete state.months[month.id];
  saveState();
  await revisarRegistro();
  renderAll();
}

async function resetAll() {
  if (!confirm('¿BORRAR TODO? Esto incluye meses, reglas y configuración.')) return;
  if (!confirm('Última oportunidad. ¿Confirmas?')) return;
  if (!_currentUser) return;
  const { db, doc, deleteDoc } = window._fb;
  const uid = _currentUser.uid;
  detachLiveSync();
  clearTimeout(_saveTimeout);
  const ids = new Set([...Object.keys(state.months || {}), ...Object.keys(_written.months)]);
  try {
    for (const m of Object.values(state.months || {})) await deleteReceiptsOfMonth(m);
    for (const e of REG) {
      if (e.foto) { try { await deleteDoc(receiptDocRef(uid, 'reg_' + e.id)); } catch (err) {} }
      await deleteDoc(regRef(uid, e.id));
    }
    for (const id of ids) await deleteDoc(monthDocRef(uid, id));
    await deleteDoc(doc(db, ROOT, uid));
  } catch (e) {
    console.error(e);
    toast('⚠ Error borrando en el servidor');
    return;
  }
  _written = { meta: null, metaLocal: null, months: {} };
  closeSettings();
  toast('Datos borrados');
  setTimeout(() => location.reload(), 900);
}

/* ============================================================
   BOLETAS: foto adjunta a un movimiento
   ============================================================
   Una foto por documento en ROOT/{uid}/receipts/{movId}.

   Por que no Cloud Storage: desde el 3 de febrero de 2026 Firebase exige el
   plan de pago Blaze para cualquier bucket, incluso el de por defecto. Guardar
   la imagen como data URL en su propio documento de Firestore sale $0, no pide
   tarjeta y usa la misma autenticacion que el resto.

   Por que un documento aparte y no dentro del mes: Firestore limita cada
   documento a 1 MB. Separadas, cada boleta tiene su propio margen y el
   documento del mes no engorda ni se vuelve lento de sincronizar. En el
   movimiento solo queda la bandera `hasReceipt`.
   ============================================================ */

// Margen real por documento: 1 MiB menos lo que ocupan los otros campos.
const RECEIPT_MAX_BYTES = 700 * 1024;   // tamaño de la data URL ya codificada
const RECEIPT_MAX_DIM   = 1400;         // lado mayor, en pixeles

function receiptDocRef(uid, movId) {
  const { db, doc } = window._fb;
  return doc(db, ROOT, uid, 'receipts', movId);
}

// ── Comprimir en el navegador antes de subir ──────────────────
// Una foto de iPhone son 3-5 MB; comprimida a 1400 px queda en 100-250 KB,
// que es de sobra para leer el detalle de una boleta.
async function compressImage(file) {
  let bmp;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch (e) {
    bmp = await new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error('No pude leer la imagen'));
      img.src = URL.createObjectURL(file);
    });
  }

  const w0 = bmp.width || bmp.naturalWidth;
  const h0 = bmp.height || bmp.naturalHeight;
  if (!w0 || !h0) throw new Error('Imagen sin dimensiones');

  const scale = Math.min(1, RECEIPT_MAX_DIM / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * scale));
  const h = Math.max(1, Math.round(h0 * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';          // las boletas son papel: fondo blanco, no negro
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  if (bmp.close) bmp.close();

  // Bajar calidad hasta entrar en el margen del documento
  let q = 0.72, url = canvas.toDataURL('image/jpeg', q);
  while (url.length > RECEIPT_MAX_BYTES && q > 0.3) {
    q -= 0.1;
    url = canvas.toDataURL('image/jpeg', q);
  }
  // Si aun no entra, achicar el lienzo y reintentar una vez
  if (url.length > RECEIPT_MAX_BYTES) {
    const c2 = document.createElement('canvas');
    c2.width = Math.round(w * 0.7); c2.height = Math.round(h * 0.7);
    const x2 = c2.getContext('2d');
    x2.fillStyle = '#fff'; x2.fillRect(0, 0, c2.width, c2.height);
    x2.drawImage(canvas, 0, 0, c2.width, c2.height);
    url = c2.toDataURL('image/jpeg', 0.6);
  }
  if (url.length > RECEIPT_MAX_BYTES) throw new Error('La imagen es demasiado grande');

  return { data: url, w, h, bytes: url.length, quality: Math.round(q * 100) };
}

// ── Adjuntar ──────────────────────────────────────────────────
// El input se crea al vuelo: con 150 movimientos en pantalla, dejar un input
// por fila en el DOM seria un desperdicio.
function attachReceipt(monthId, movId) {
  if (!_currentUser) { toast('Inicia sesión primero'); return; }
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.capture = 'environment';   // en el celular abre la camara trasera directo
  input.style.display = 'none';
  document.body.appendChild(input);
  input.addEventListener('change', async () => {
    const file = input.files && input.files[0];
    input.remove();
    if (!file) return;
    await saveReceipt(monthId, movId, file);
  });
  input.click();
}

async function saveReceipt(monthId, movId, file) {
  const month = state.months[monthId];
  const mov = month && month.movements.find(m => m.id === movId);
  if (!mov) return;

  toast('Procesando foto…');
  let img;
  try {
    img = await compressImage(file);
  } catch (e) {
    console.error(e);
    toast('⚠ ' + (e.message || 'No pude procesar la imagen'));
    return;
  }

  try {
    const { setDoc } = window._fb;
    await setDoc(receiptDocRef(_currentUser.uid, movId), {
      data: img.data, w: img.w, h: img.h, bytes: img.bytes,
      monthId: monthId, updatedAt: new Date().toISOString()
    });
  } catch (e) {
    console.error('Error guardando boleta:', e);
    toast('⚠ No pude guardar la boleta');
    return;
  }

  mov.hasReceipt = true;
  delete mov.receiptRef;   // reemplazada: ahora la foto es propia del movimiento
  saveState();
  renderMonth();
  toast(`✓ Boleta guardada · ${Math.round(img.bytes / 1024)} KB`);
}

// ── Ver ───────────────────────────────────────────────────────
async function openReceipt(monthId, movId) {
  if (!_currentUser) return;
  const month = state.months[monthId];
  const mov = month && month.movements.find(m => m.id === movId);
  if (!mov) return;

  showReceiptViewer(null, monthId, movId, mov);
  try {
    const { getDoc } = window._fb;
    const snap = await getDoc(receiptDocRef(_currentUser.uid, mov.receiptRef || movId));
    if (!snap.exists()) {
      // La bandera quedo desincronizada: corregirla en vez de mostrar un hueco
      mov.hasReceipt = false;
      saveState();
      closeReceiptViewer();
      renderMonth();
      toast('Esa boleta ya no está guardada');
      return;
    }
    showReceiptViewer(snap.data(), monthId, movId, mov);
  } catch (e) {
    console.error(e);
    closeReceiptViewer();
    toast('⚠ No pude abrir la boleta');
  }
}

function showReceiptViewer(data, monthId, movId, mov) {
  let el = document.getElementById('receiptViewer');
  if (!el) {
    el = document.createElement('div');
    el.id = 'receiptViewer';
    el.className = 'receipt-viewer';
    el.addEventListener('click', ev => { if (ev.target === el) closeReceiptViewer(); });
    document.body.appendChild(el);
  }
  const titulo = escapeHtml(mov.description || '');
  const monto = fmtCLP(mov.amount);
  el.innerHTML = `
    <div class="receipt-box">
      <div class="receipt-head">
        <div class="receipt-title">${titulo}<span class="receipt-amount">${monto}</span></div>
        <button class="ghost icon-btn" title="Cerrar" onclick="closeReceiptViewer()">✕</button>
      </div>
      <div class="receipt-body">
        ${data
          ? `<img src="${data.data}" alt="Boleta">`
          : `<div class="receipt-loading">Cargando boleta…</div>`}
      </div>
      <div class="receipt-actions">
        <button class="ghost" onclick="attachReceipt('${monthId}','${movId}')">Reemplazar</button>
        <button class="danger ghost" onclick="deleteReceipt('${monthId}','${movId}')">Eliminar</button>
        ${data ? `<span class="receipt-meta">${data.w}×${data.h} · ${Math.round((data.bytes || 0) / 1024)} KB</span>` : ''}
      </div>
    </div>`;
  el.classList.add('visible');
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeReceiptViewer();
});

function closeReceiptViewer() {
  const el = document.getElementById('receiptViewer');
  if (el) { el.classList.remove('visible'); el.innerHTML = ''; }
}

async function deleteReceipt(monthId, movId) {
  if (!confirm('¿Eliminar la foto de esta boleta?')) return;
  const month = state.months[monthId];
  const mov = month && month.movements.find(m => m.id === movId);
  try {
    const { deleteDoc } = window._fb;
    await deleteDoc(receiptDocRef(_currentUser.uid, (mov && mov.receiptRef) || movId));
    if (mov && mov.receiptRef) {
      const e = REG.find(r => 'reg_' + r.id === mov.receiptRef);
      if (e) { e.foto = false; guardarReg(e).catch(() => {}); }
      delete mov.receiptRef;
    }
  } catch (e) {
    console.error(e);
    toast('⚠ No pude eliminar la boleta');
    return;
  }
  if (mov) { mov.hasReceipt = false; saveState(); }
  closeReceiptViewer();
  renderMonth();
  toast('Boleta eliminada');
}

// Boton de una fila: abre la que hay, o pide una nueva
function receiptButton(monthId, mov, size) {
  const has = !!mov.hasReceipt;
  const fn = has ? 'openReceipt' : 'attachReceipt';
  const dim = size === 'card' ? 'width:30px;height:30px' : 'width:24px;height:22px; padding:0; font-size:13px';
  return `<button class="ghost icon-btn${has ? ' has-receipt' : ''}" style="${dim}"
    title="${has ? 'Ver boleta' : 'Adjuntar foto de la boleta'}"
    onclick="${fn}('${monthId}','${mov.id}')">${has ? '🧾' : '📷'}</button>`;
}

// Al borrar un mes hay que borrar sus boletas, o quedan huerfanas ocupando
// espacio para siempre.
async function deleteReceiptsOfMonth(month) {
  if (!_currentUser || !month) return;
  const { deleteDoc } = window._fb;
  // Las fotos que vienen del Registro son del registro, no del mes: no se borran acá
  const conFoto = (month.movements || []).filter(m => m.hasReceipt && !m.receiptRef);
  for (const m of conFoto) {
    try { await deleteDoc(receiptDocRef(_currentUser.uid, m.id)); } catch (e) { console.error(e); }
  }
}

/* ============================================================
   DETALLE DE MOVIMIENTO: historial, sugerencia y cuotas
   ============================================================
   Al tocar un movimiento se abre su ficha. La sugerencia sale de
   cómo clasificaste ese mismo comercio antes (misma clave que usan
   las reglas: extractMerchantKey) y se muestra con su razón. Nunca
   se aplica sola.
   ============================================================ */
let _detCtx = null;
const merchKey = x => extractMerchantKey(x.descriptionRaw || x.description);

// Índice comercio → cuántas veces aparece, para la etiqueta "N× antes" de cada fila
function merchantIndex() {
  const idx = {};
  Object.values(state.months || {}).forEach(m => (m.movements || []).forEach(x => {
    const k = merchKey(x); if (k) idx[k] = (idx[k] || 0) + 1;
  }));
  return idx;
}

function movHistory(mov) {
  const key = merchKey(mov), out = [];
  sortedMonths().forEach(m => (m.movements || []).forEach(x => {
    if (x.id !== mov.id && key && merchKey(x) === key) out.push({ m, x });
  }));
  return { key, out };
}

// Sin historial exacto: buscar un comercio que empiece igual (COPEC APP / COPEC *COPEC ...)
// Las pasarelas de pago no son el comercio: MERCADOPAGO*MOGASPORTS es Mogasports
const PASARELAS = new Set(['MERCADOPAGO', 'MERPAGO', 'MP', 'PAYU', 'DP', 'FLOW', 'PAYPAL', 'SUMUP', 'GETNET', 'WEBPAY', 'KHIPU', 'TRANSBANK', 'PAGO']);
const raizDe = k => (k.split(/\s+/).find(t => !PASARELAS.has(t)) || '');
function parecidoA(mov) {
  const key = merchKey(mov), raiz = raizDe(key);
  if (raiz.length < 4) return null;
  const porClave = {};
  Object.values(state.months || {}).forEach(m => (m.movements || []).forEach(x => {
    const k = merchKey(x);
    if (!x.category || isAdjustment(x.category) || k === key || raizDe(k) !== raiz) return;
    (porClave[k] = porClave[k] || {}); porClave[k][x.category] = (porClave[k][x.category] || 0) + 1;
  }));
  const L = Object.entries(porClave).map(([k, c]) => ({ k, n: Object.values(c).reduce((a, b) => a + b, 0), c }))
                                    .sort((a, b) => b.n - a.n);
  if (!L.length) return null;
  const cat = Object.entries(L[0].c).sort((a, b) => b[1] - a[1])[0][0];
  return { com: L[0].k, n: L[0].n, cat };
}

const catCorta = c => !c ? 'Sin categoría' : c === 'AJUSTES > Reversa' ? 'Prueba o devolución' : (parseCategory(c) ? parseCategory(c).sub : c);
const catGrupo = c => { const p = parseCategory(c); return p && GROUPS[p.group] ? GROUPS[p.group].label : ''; };

// La fecha se puede corregir. Se guarda la original del banco para poder volver.
// Ojo: el selector del iPhone dispara "change" con cada giro de la rueda, así que
// acá NO se vuelve a dibujar la ficha: se cerraría el selector.
function notaFechaMov(mov, month) {
  if (!mov.dateOrig || mov.dateOrig === mov.date) return '';
  return `La cartola decía ${fmtDate(mov.dateOrig)}. Sigue en ${escapeHtml(month.label || month.id)}. <button class="r2-link" onclick="volverFechaMov()">Volver a esa</button>`;
}
function cambiarFechaMov(el) {
  const month = state.months[_detCtx.monthId], mov = month && month.movements.find(x => x.id === _detCtx.movId);
  if (!mov) return;
  if (!el.value) { el.value = mov.date || ''; return; }
  if (el.value === mov.date) return;
  if (!mov.dateOrig && mov.date) mov.dateOrig = mov.date;
  mov.date = el.value;
  if (mov.dateOrig === mov.date) delete mov.dateOrig;
  document.getElementById('movFechaTxt').textContent = fmtDate(mov.date);
  document.getElementById('movFechaNota').innerHTML = notaFechaMov(mov, month);
  saveState(); renderAll();
}
function volverFechaMov() {
  const m = state.months[_detCtx.monthId], mov = m && m.movements.find(x => x.id === _detCtx.movId), el = document.getElementById('movFecha');
  if (mov && mov.dateOrig) { el.value = mov.dateOrig; cambiarFechaMov(el); }
}

function openMovDetail(monthId, movId) {
  const month = state.months[monthId];
  const mov = month && month.movements.find(x => x.id === movId);
  if (!mov) return;
  _detCtx = { monthId, movId };
  const { key, out } = movHistory(mov);
  let h = `<div class="md-h"><div><div class="md-c">${escapeHtml(mov.description || '')}</div>
      <div class="md-m"><span id="movFechaTxt">${mov.date ? fmtDate(mov.date) : '—'}</span> · ${escapeHtml(month.label || monthId)}${
        mov.person && mov.person !== (state.persons || [])[0] ? ' · asignado a ' + escapeHtml(mov.person) : ''}</div></div>
      <div class="md-a">${fmtCLP(mov.amount)}</div></div>`;

  // Cuotas: cuánto llevas y cuánto falta, y en qué meses aparece
  const cm = String(mov.cuotas || '').match(/^(\d+)\/(\d+)$/);
  if (cm && +cm[2] > 1) {
    const n = +cm[1], t = +cm[2];
    const cadena = out.filter(({ x }) => {
      const c = String(x.cuotas || '').match(/^(\d+)\/(\d+)$/);
      return c && +c[2] === t && Math.abs(x.amount - mov.amount) <= 1;
    }).map(({ m, x }) => ({ mes: shortMonthLabel(m), n: +String(x.cuotas).split('/')[0] }));
    cadena.push({ mes: shortMonthLabel(month), n, yo: true });
    cadena.sort((a, b) => a.n - b.n);
    h += `<div class="md-blk"><div class="md-bt">Compra en cuotas</div>
      <div class="md-bv">Cuota ${n} de ${t} · ${fmtCLP(mov.amount)} al mes</div>
      <div class="md-prog"><i style="width:${n / t * 100}%"></i></div>
      <div class="md-br">Llevas ${fmtCLP(mov.amount * n)} pagados. ${n < t
        ? `Te quedan <b>${fmtCLP(mov.amount * (t - n))}</b> en ${t - n} cuota${t - n > 1 ? 's' : ''}.` : 'Esta es la última.'}</div>
      ${cadena.length > 1 ? `<div class="md-chain">${cadena.map(c =>
        `<span class="${c.yo ? 'yo' : ''}">${c.n}/${t}<i>${escapeHtml(c.mes)}</i></span>`).join('')}</div>` : ''}</div>`;
  }
  // La misma compra dividida distinto en otros meses: se muestra cuáles
  const disp = repartosDisparejos().find(q => q.L.some(z => z.m.id === movId));
  if (disp) h += `<div class="md-blk dud"><div class="md-bt">No está dividida igual todos los meses</div>${tramos(porDecidir(disp))}
      <div class="md-acts"><button class="primary" onclick="closeMovDetail();irPagina({t:'repartos'})">Revisar</button></div></div>`;

  // Sugerencia con su razón
  const conCat = out.filter(({ x }) => x.category && !isAdjustment(x.category));
  const cuenta = {};
  conCat.forEach(({ x }) => { cuenta[x.category] = (cuenta[x.category] || 0) + 1; });
  const ranking = Object.entries(cuenta).sort((a, b) => b[1] - a[1]);
  if (ranking.length && !isAdjustment(mov.category)) {
    const [sug, sn] = ranking[0], st = conCat.length, otras = ranking.slice(1);
    const ya = mov.category === sug, dudosa = otras.length > 0;
    const desde = conCat.length ? shortMonthLabel(conCat[0].m) : '';
    h += `<div class="md-blk ${dudosa ? 'dud' : 'sug'}">
      <div class="md-bt">${ya ? (dudosa ? 'Coincide, pero no siempre' : 'Coincide con tu historial') : 'Sugerencia'}</div>
      <div class="md-bv">${escapeHtml(catCorta(sug))}<span> · ${escapeHtml(catGrupo(sug))}</span></div>
      <div class="md-br">${sn === st
        ? (st === 1 ? 'La otra vez que lo tuviste lo clasificaste así.' : `Las otras <b>${st}</b> veces que lo tuviste lo clasificaste así.`)
        : `<b>${sn}</b> de ${st} veces lo clasificaste así. ${st - sn === 1 ? 'La otra' : 'Las otras ' + (st - sn)}: ${otras.map(([c, k]) => escapeHtml(catCorta(c)) + ' (' + k + ')').join(', ')}.`}
        ${desde ? ` Lo tienes desde ${escapeHtml(desde)}.` : ''}</div>
      ${ya ? '<div class="md-br ok">Ya está aplicada.</div>'
          : `<div class="md-acts"><button class="primary" onclick="aplicarSugerencia('${sug.replace(/'/g, "\\'")}')">Aplicar</button>
             <button class="ghost" onclick="closeMovDetail()">Dejarlo así</button></div>`}</div>`;
  } else if (!mov.category) {
    const par = parecidoA(mov);
    h += par
      ? `<div class="md-blk dud"><div class="md-bt">${out.length ? 'Nunca lo clasificaste' : 'No lo has tenido antes'}</div>
         <div class="md-bv">¿Será ${escapeHtml(catCorta(par.cat))}?</div>
         <div class="md-br">El nombre no calza con nada, pero se parece a <b>${escapeHtml(par.com)}</b>,
           que tuviste ${par.n} veces y clasificaste como ${escapeHtml(catCorta(par.cat))}.</div>
         <div class="md-acts"><button class="primary" onclick="aplicarSugerencia('${par.cat.replace(/'/g, "\\'")}')">Usar esa</button>
           <button class="ghost" onclick="closeMovDetail()">No, es otra cosa</button></div></div>`
      : out.length
        ? `<div class="md-blk"><div class="md-bt">Nunca lo clasificaste</div>
           <div class="md-br">Lo tuviste ${out.length} ${out.length === 1 ? 'vez' : 'veces'} más, siempre sin categoría. Clasifícalo una vez y se aplica a los demás.</div></div>`
        : `<div class="md-blk"><div class="md-bt">Primera vez</div>
           <div class="md-br">No hay nada parecido en tu historial. Clasifícalo una vez y la próxima te lo sugiero.</div></div>`;
  }

  if (!isAdjustment(mov.category)) h += `<div class="md-row"><span>Quién paga</span><button class="ghost" onclick="closeMovDetail();openSplitModal('${monthId}','${movId}')">${escapeHtml(textoReparto(firmaReparto(mov)))} ›</button></div>`;
  h += `<div class="md-row"><span>Categoría</span><button class="ghost" onclick="closeMovDetail();openCatModal('${movId}','${monthId}')">${
    escapeHtml(catCorta(mov.category))} ›</button></div>
    <div class="md-row"><label for="movFecha">Fecha</label><input type="date" class="md-date" id="movFecha" value="${mov.date || ''}" onchange="cambiarFechaMov(this)"></div>
    <div class="md-fnota" id="movFechaNota">${notaFechaMov(mov, month)}</div>`;
  Object.entries(mov.cobro || {}).forEach(([p, c]) => { if (parteDe(mov)[p] !== undefined)
    h += `<div class="md-row"><span>${escapeHtml(p)}</span><em>Te pagó ${fmtCLP(c.pago)}${c.cond ? ` · perdonaste ${fmtCLP(c.cond)}` : ''}</em></div>`; });
  if (mov.intl) h += `<div class="md-row"><span>En dólares</span><button class="ghost" onclick="closeMovDetail();irPagina({t:'intl',k:'${monthId}',id:'${mov.intl.de}'})">${fmtUS(mov.intl.usd)} ›</button></div>`;
  else if (esTraspaso(mov)) h += `<div class="md-blk sug"><div class="md-bt">¿En qué se fue esto?</div><div class="md-br">Carga el PDF del estado de cuenta internacional que vencía el ${fmtDia(mov.date)} y se abre en sus compras.</div></div>`;
  const DV = devoluciones(), dde = DV.de[mov.id], dvu = DV.vuelto[mov.id];
  if (isReversa(mov) || dvu) h += `<div class="md-row"><span>${mov.amount < 0 ? 'Devolución de' : 'Devolución'}</span><button class="ghost" onclick="closeMovDetail();irPagina({t:'devoluciones'})">${
    mov.amount < 0 ? (dde === 'gasto' ? 'Descontada de tu gasto' : dde ? `Compra del ${fmtDia(dde.x.date)}` : 'Falta decir de cuál')
      : mov.devOk ? 'Ya volvió' : dvu ? `Volvieron ${fmtCLP(dvu)}` : esPrueba(mov) ? 'Esperando' : '¿Prueba o tuya?'} ›</button></div>`;
  if (mov.comment) h += `<div class="md-row"><span>Comentario</span><em>${escapeHtml(mov.comment)}</em></div>`;
  if (mov.regId && REG.some(r => r.id === mov.regId)) h += `<div class="md-row"><span>Viene de tu Registro</span>
    <button class="ghost" onclick="closeMovDetail();abrirRegDet('${mov.regId}')">Ver o deshacer ›</button></div>`;

  if (out.length) {
    const ult = out.slice(-6).reverse();
    h += `<div class="md-bt" style="margin:16px 0 4px">Las últimas ${ult.length} de ${out.length} veces</div>` +
      ult.map(({ m, x }) => `<div class="md-hl"><b>${escapeHtml(shortMonthLabel(m))}</b><span>${escapeHtml(catCorta(x.category))}</span><i>${fmtCLP(x.amount)}</i></div>` +
        ((x.comment || x.userNote) ? `<div class="md-hn">“${escapeHtml(x.comment || x.userNote)}”</div>` : '')).join('');
  }
  h += `<div class="modal-actions"><button class="primary" onclick="closeMovDetail()">Cerrar</button></div>`;
  document.getElementById('movDetBody').innerHTML = h;
  document.getElementById('movDetModal').classList.add('visible');
}

function closeMovDetail() {
  document.getElementById('movDetModal').classList.remove('visible');
  _detCtx = null;
}

function aplicarSugerencia(cat) {
  if (!_detCtx) return;
  const { monthId, movId } = _detCtx;
  const mov = state.months[monthId].movements.find(x => x.id === movId);
  if (!mov) return;
  mov.category = cat;
  mov.tipoOk = true; delete mov.autoUncertain;
  // Si el comercio no tenía regla, la aprende, igual que al categorizar a mano
  const k = merchKey(mov);
  if (k && state.rules && !state.rules[k]) state.rules[k] = cat;
  saveState();
  renderAll();
  openMovDetail(monthId, movId);
  toast('✓ ' + catCorta(cat));
}

/* ============================================================
   REGISTRO: bitácora de compras para cuadrar a fin de mes
   ============================================================
   Cada compra que anotas va a ROOT/{uid}/registro/{id}:
     { monto, concepto, fecha 'YYYY-MM-DD', ts, estado, foto, movId?, monthId?, descartes[] }
   estado: 'pend' (por cuadrar) · 'sd' (sin definir: no sé cuál fue) · 'ok' (cuadrado)
   La foto va en receipts/reg_{id}, la misma colección de boletas.

   Al cuadrar, el movimiento recibe regId, el concepto como comentario (si no
   tenía) y una referencia a la foto (receiptRef). Nada se cuadra solo: la app
   propone y tú confirmas.
   ============================================================ */
let _regListo = false, REG = [], _regUnsub = null, _regError = null, _regFoto = null, _regFecha = null, _regAbierto = null, _regMov = null, _regFechaManual = false;

const regRef = (uid, id) => { const { db, doc } = window._fb; return doc(db, ROOT, uid, 'registro', id); };
const hoyISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const diasEntre = (a, b) => Math.abs((new Date(a + 'T12:00:00') - new Date(b + 'T12:00:00')) / 86400000);
const fmtDia = iso => { if (!iso) return '—'; const [y, m, d] = iso.split('-'); return `${+d} ${MONTH_NAMES[+m - 1].toLowerCase()}${+y === new Date().getFullYear() ? '' : ' ' + y}`; };
const sinTilde = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function attachRegistro(uid) {
  detachRegistro();
  const { db, collection, onSnapshot } = window._fb;
  _regUnsub = onSnapshot(collection(db, ROOT, uid, 'registro'), snap => {
    _regError = null; _regListo = true;
    REG = [];
    snap.forEach(d => REG.push(Object.assign({ id: d.id }, d.data())));
    REG.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '') || (b.ts || '').localeCompare(a.ts || ''));
    renderRegistro();
  }, err => {
    console.error('registro:', err);
    _regError = err && err.code === 'permission-denied' ? 'reglas' : 'red';
    renderRegistro();
  });
}
function detachRegistro() { if (_regUnsub) { try { _regUnsub(); } catch (e) {} } _regUnsub = null; _regListo = false; REG = []; }

// Si se borró el movimiento con que cuadraba una compra (o se importó otro
// respaldo), la compra vuelve a "por cuadrar" en vez de perderse de vista.
// Se llama después de cambios grandes hechos por el usuario, nunca al arrancar.
async function revisarRegistro() {
  if (!_regListo) return;
  const con = new Set(todosLosMovs().filter(({ x }) => x.regId).map(({ x }) => x.id + '|' + x.regId));
  const sueltos = REG.filter(e => e.estado === 'ok' && !con.has(e.movId + '|' + e.id));
  for (const e of sueltos) {
    Object.assign(e, { estado: 'pend', movId: null, monthId: null }); delete e.prevComment;
    try { await guardarReg(e); } catch (err) { console.error(err); }
  }
  if (sueltos.length) renderRegistro();
}

async function guardarReg(e) {
  const { setDoc } = window._fb;
  const limpio = Object.fromEntries(Object.entries(e).filter(([k, v]) => k !== 'id' && v !== undefined));
  await setDoc(regRef(_currentUser.uid, e.id), limpio);
}

/* ── Captura ── */
function nuevoRegistro() {
  if (!_currentUser) return toast('Inicia sesión primero');
  if (_regError === 'reglas') return toast('⚠ Falta publicar la regla de Firestore del Registro');
  _regFoto = null; _regFecha = hoyISO(); _regMov = null; _regFechaManual = false;
  document.getElementById('regMonto').value = '';
  document.getElementById('regConcepto').value = '';
  const s = document.getElementById('regShot'); s.className = 'rg-shot'; s.textContent = '📷  Foto de la boleta (opcional)';
  _rx = rxDesde(null);
  regPintaFecha(); regSugerir(); regCalces(); rxPintar();
  document.getElementById('regModal').classList.add('visible');
  document.querySelector('#regModal .modal').scrollTop = 0;
  setTimeout(() => document.getElementById('regMonto').focus(), 150);
}
const cerrarRegistro = () => document.getElementById('regModal').classList.remove('visible');

function regTomarFoto() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'image/*'; input.capture = 'environment'; input.style.display = 'none';
  document.body.appendChild(input);
  input.addEventListener('change', () => {
    const f = input.files && input.files[0]; input.remove();
    if (!f) return;
    _regFoto = f;
    const s = document.getElementById('regShot'); s.className = 'rg-shot has'; s.textContent = '✓ Boleta lista · toca para cambiarla';
  });
  input.click();
}

function regPintaFecha() {
  const el = document.getElementById('regFechaIn');
  if (el.value !== _regFecha) el.value = _regFecha;
  document.getElementById('regFechaTxt').textContent = _regFecha === hoyISO() ? 'Hoy' : '';
}
// El campo queda siempre visible: esconderlo al cambiar cerraba el selector del iPhone
function regFechaElegida(v) {
  if (!v) return regPintaFecha();
  _regFecha = v; _regFechaManual = true; regPintaFecha(); regCalces();
}
function regFmtMonto(i) { const n = i.value.replace(/\D/g, ''); i.value = n ? Number(n).toLocaleString('es-CL') : ''; regCalces(); rxNota(); }

// Mientras anotas, busca cargos YA cargados con ese mismo monto, en cualquier mes.
// Sirve para boletas antiguas: tocas el cargo y queda cuadrado al guardar.
function regCalces() {
  const el = document.getElementById('regCalce');
  const monto = Number(document.getElementById('regMonto').value.replace(/\D/g, '')) || 0;
  const L = monto < 100 ? [] : sinRepetirCuotas(todosLosMovs()
    .filter(({ x }) => !x.regId && !isAdjustment(x.category) && x.date && calzaMonto({ monto }, x)))
    .sort((a, b) => diasEntre(a.x.date, _regFecha) - diasEntre(b.x.date, _regFecha));
  if (_regMov && !L.some(c => c.x.id === _regMov.movId)) _regMov = null;
  const ver = L.slice(0, 3);
  if (_regMov && !ver.some(c => c.x.id === _regMov.movId)) ver[2] = L.find(c => c.x.id === _regMov.movId);
  el.innerHTML = !L.length ? '' :
    `<div class="rg-sk">${L.length === 1 ? 'HAY UN CARGO POR ESE MONTO' : `HAY ${L.length} CARGOS POR ESE MONTO`} · ¿ES ESTE?</div>` +
    ver.map(({ m, x }) => { const on = _regMov && _regMov.movId === x.id;
      return `<button class="rg-cal${on ? ' on' : ''}" aria-pressed="${!!on}" onclick="regElegirCargo('${m.id}','${x.id}')">
        <span><b>${escapeHtml(x.description)}</b><i>${fmtDia(x.date)}</i>${esCuotas(x) ? detalleCargo({ monto }, x) : ''}</span><em>${on ? '✓ Es este' : 'Es este'}</em></button>`; }).join('');
}
/* ── Tipo, cuotas y con quién, al anotar ──
   Se guardan en el registro (e.cat, e.cuotas, e.split) y pasan al movimiento al
   cuadrar. El mismo bloque sirve en "Nueva compra" y en la ficha del registro. */
let _rx = null;   // { id: registro o null si es nuevo, cat, auto, cuotas, con: [personas], yo, mas, otra }
function rxDesde(e) {
  const yo = (state.persons || [])[0], s = (e && e.split) || null;
  return { id: e ? e.id : null, cat: (e && e.cat) || null, auto: false, cuotas: (e && e.cuotas) || 1, con: s ? Object.keys(s).filter(p => p !== yo && s[p]) : [], yo: !s || !!s[yo], mas: false, otra: !!(e && e.cuotas && ![1, 3, 6, 12].includes(e.cuotas)) };
}
const rxMonto = () => _rx.id ? (REG.find(r => r.id === _rx.id) || {}).monto || 0 : Number(document.getElementById('regMonto').value.replace(/\D/g, '')) || 0;
const rxConcepto = () => _rx.id ? (REG.find(r => r.id === _rx.id) || {}).concepto || '' : document.getElementById('regConcepto').value.trim();
function rxSplit() {   // { persona: % } o null si es solo tuya
  if (!_rx.con.length) return null;
  const yo = (state.persons || [])[0], L = (_rx.yo ? [yo] : []).concat(_rx.con), b = Math.floor(100 / L.length);
  return Object.fromEntries(L.map((p, i) => [p, i ? b : 100 - b * (L.length - 1)]));
}
const tipoElegible = c => c && !/^AJUSTES/.test(c) && !/Deuda internacional|Costos del banco/.test(c);
function rxTipos() {   // los de ese concepto primero; después, los que más usas
  const q = sinTilde(rxConcepto()), igual = {}, uso = {}, sum = (o, c, v) => { if (tipoElegible(c)) o[c] = (o[c] || 0) + v; };
  const rec = new Set(sortedMonths().slice(-4).map(m => m.id));
  REG.forEach(e => { if (e.cat && e.id !== _rx.id && q && sinTilde(e.concepto) === q) sum(igual, e.cat, 3); });
  todosLosMovs().forEach(({ m, x }) => {
    if (!x.category || x.autoUncertain || x.amount <= 0) return;
    if (q.length > 2 && (sinTilde(x.comment) === q || sinTilde(cleanMerchant(x.description)) === q)) sum(igual, x.category, 1);
    if (rec.has(m.id)) sum(uso, x.category, 1);
  });
  const ord = o => Object.entries(o).sort((p, r) => r[1] - p[1]).map(p => p[0]), I = ord(igual), tot = Object.values(igual).reduce((s, v) => s + v, 0);
  return { seguro: I.length && igual[I[0]] >= 2 && igual[I[0]] / tot >= .8 ? I[0] : null, L: [...new Set(I.concat(ord(uso)))].slice(0, 4) };
}
function rxPersonas() {
  const n = {}; todosLosMovs().forEach(({ x }) => { Object.keys(x.personSplit || {}).concat(x.person || []).forEach(p => { n[p] = (n[p] || 0) + 1; }); });
  return (state.persons || []).slice(1).sort((p, q) => (n[q] || 0) - (n[p] || 0));
}
function rxNota() {
  const M = rxMonto(), yo = (state.persons || [])[0], s = rxSplit(), N = _rx.cuotas, c = document.getElementById('rxNC'), p = document.getElementById('rxNP');
  if (c) c.textContent = N > 1 ? (M ? `${N} cuotas de ${fmtCLP(Math.round(M / N))}. Pon arriba el total de la compra.` : 'Pon arriba el total de la compra.') : '';
  if (p) p.textContent = s && M ? Object.entries(s).map(([q, v]) => `${q === yo ? 'Tú' : q} ${fmtCLP(Math.round(M * v / 100))}`).join(' · ') : '';
}
function rxPintar() {
  const el = document.getElementById(_rx && _rx.id ? 'rxDet' : 'rxNuevo'); if (!el || !_rx) return;
  const T = rxTipos();
  if (!_rx.id && (_rx.auto || !_rx.cat)) { _rx.cat = T.seguro; _rx.auto = !!T.seguro; }
  const L = _rx.cat && !T.L.includes(_rx.cat) ? [_rx.cat].concat(T.L.slice(0, 3)) : T.L;
  const chip = (t, on, fn, d) => `<button type="button" class="cl-c${on ? ' on' : ''}" aria-pressed="${!!on}"${d ? ` data-v="${escapeHtml(d)}"` : ''} onclick="${fn}">${escapeHtml(t)}</button>`;
  const tipo = c => chip(parseCategory(c).sub, c === _rx.cat, 'rxTipo(this.dataset.v)', c);
  el.innerHTML = `<div class="rg-lbl">Tipo</div>` + (_rx.mas
      ? GROUP_KEYS.map(g => [g, (state.categories[g] || []).map(s => joinCategory(g, s)).filter(tipoElegible)]).filter(([, C]) => C.length).map(([g, C]) => `<div class="cl-g">${escapeHtml(GROUPS[g].label)}</div><div class="cl-l">${C.map(tipo).join('')}</div>`).join('')
      : `<div class="cl-l">${L.map(tipo).join('')}${chip('Más…', false, 'rxCambia({mas:true})')}</div>`) +
    `<div class="rg-lbl">Cuotas</div><div class="cl-l">${[1, 3, 6, 12].map(n => chip(n === 1 ? 'Sin cuotas' : String(n), !_rx.otra && _rx.cuotas === n, `rxCambia({cuotas:${n},otra:false})`)).join('')}${_rx.otra
      ? `<input class="rx-o" id="rxOtra" inputmode="numeric" maxlength="2" aria-label="Número de cuotas" value="${_rx.cuotas > 1 ? _rx.cuotas : ''}" oninput="rxOtra(this)" onblur="rxGuardar()">` : chip('Otra', false, 'rxCambia({otra:true});document.getElementById(\'rxOtra\').focus()')}</div><div class="rx-n" id="rxNC"></div>
    <div class="rg-lbl">Con quién</div><div class="cl-l">${chip('Solo yo', !_rx.con.length, 'rxCambia({con:[],yo:true})')}${rxPersonas().map(p => chip(p, _rx.con.includes(p), 'rxPersona(this.dataset.v)', p)).join('')}</div>
    ${_rx.con.length ? `<div class="seg rx-s"><button type="button" class="${_rx.yo ? 'on' : ''}" onclick="rxCambia({yo:true})">En partes iguales</button><button type="button" class="${_rx.yo ? '' : 'on'}" onclick="rxCambia({yo:false})">Yo no pongo</button></div>` : ''}<div class="rx-n" id="rxNP"></div>`;
  rxNota();
}
function rxCambia(o) { Object.assign(_rx, o); rxPintar(); rxGuardar(); }
function rxTipo(c) { rxCambia({ cat: _rx.cat === c ? null : c, auto: false, mas: false }); }
function rxPersona(p) { const con = _rx.con.includes(p) ? _rx.con.filter(q => q !== p) : _rx.con.concat(p); rxCambia({ con, yo: con.length ? _rx.yo : true }); }
function rxOtra(i) { i.value = i.value.replace(/\D/g, ''); _rx.cuotas = Math.min(48, Number(i.value) || 1); rxNota(); }
const rxDatos = () => ({ cat: _rx.cat || null, cuotas: _rx.cuotas > 1 ? _rx.cuotas : null, split: rxSplit() });
async function rxGuardar() {   // en la ficha cada toque se guarda; en "Nueva compra", al final
  const e = _rx && _rx.id && REG.find(r => r.id === _rx.id); if (!e) return;
  const d = rxDatos(); if (JSON.stringify([e.cat || null, e.cuotas || null, e.split || null]) === JSON.stringify([d.cat, d.cuotas, d.split])) return;
  Object.assign(e, d);
  try { await guardarReg(e); } catch (err) { console.error(err); toast('⚠ No se pudo guardar el cambio'); }
}
const resumenExtra = e => { const yo = (state.persons || [])[0], o = Object.keys(e.split || {}).filter(p => p !== yo);
  return [e.cuotas > 1 ? `${e.cuotas} cuotas` : '', e.cat ? catCorta(e.cat) : '', o.length ? (e.split[yo] ? 'con ' : 'de ') + lista(o) : ''].filter(Boolean).join(' · '); };

function regElegirCargo(monthId, movId) {
  if (_regMov && _regMov.movId === movId) _regMov = null;
  else {
    _regMov = { monthId, movId };
    const x = state.months[monthId].movements.find(v => v.id === movId);
    if (x && !_regFechaManual) { _regFecha = x.date; regPintaFecha(); }
  }
  regCalces();
}

// El concepto es texto libre, sugerido desde tu propio historial
function regPool() {
  const c = {}, add = (t, tipo, peso) => { t = String(t || '').trim(); if (t.length < 3 || t.length > 48) return;
    const k = sinTilde(t); if (!c[k] || c[k].peso < peso) c[k] = { t, tipo, peso: (c[k] ? c[k].peso : 0) + peso }; else c[k].peso += peso; };
  REG.forEach((e, i) => add(e.concepto, 'registro', 50 - Math.min(i, 40)));
  Object.values(state.months || {}).forEach(m => (m.movements || []).forEach(x => {
    if (isAdjustment(x.category) || x.amount <= 0) return;   // abonos y reversas no son compras
    add(cleanMerchant(x.description), 'comercio', 1);
    if (x.comment) add(x.comment, 'nota tuya', 2);
  }));
  return Object.values(c).sort((a, b) => b.peso - a.peso);
}
function regSugerir() {
  const q = sinTilde(document.getElementById('regConcepto').value.trim());
  const L = document.getElementById('regSugL'), C = document.getElementById('regSugC'), pool = regPool();
  if (!q) {
    L.innerHTML = '';
    C.innerHTML = '<div class="rg-sk">LOS QUE MÁS REPITES</div>' +
      pool.filter(x => x.t !== 'Sin concepto').slice(0, 6).map(x => `<button onclick="regPoner(this)" data-t="${escapeHtml(x.t)}">${escapeHtml(x.t)}</button>`).join('');
    return;
  }
  C.innerHTML = '';
  // Solo si una palabra empieza así, y sin nombres que el banco cortó ("Sebastia")
  const H = pool.filter(x => (' ' + sinTilde(x.t)).includes(' ' + q));
  const hit = H.filter(x => !H.some(y => y !== x && y.t.length > x.t.length && sinTilde(y.t).startsWith(sinTilde(x.t)) && y.t.length - x.t.length < 4)).slice(0, 5);
  L.innerHTML = hit.length
    ? hit.map(x => `<button onclick="regPoner(this)" data-t="${escapeHtml(x.t)}">${escapeHtml(x.t)}<small>${x.tipo}</small></button>`).join('')
    : '<div class="rg-nuevo">Concepto nuevo: se guarda y te lo sugiero la próxima vez.</div>';
}
function regPoner(b) { document.getElementById('regConcepto').value = b.dataset.t; regSugerir(); rxPintar(); }

async function guardarRegistro() {
  const monto = Number(document.getElementById('regMonto').value.replace(/\D/g, '')) || 0;
  if (!monto) return toast('Pon el monto');
  const id = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const e = { id, monto, concepto: document.getElementById('regConcepto').value.trim() || 'Sin concepto',
              fecha: _regFecha || hoyISO(), ts: new Date().toISOString(), estado: 'pend', foto: false, descartes: [], ...rxDatos() };
  const btn = document.getElementById('regGuardar'); btn.disabled = true; btn.textContent = 'Guardando…';
  try {
    const foto = _regFoto, trabajo = (async () => {
    if (foto) {
      const img = await compressImage(foto);
      const { setDoc } = window._fb;
      await setDoc(receiptDocRef(_currentUser.uid, 'reg_' + id), { data: img.data, w: img.w, h: img.h, bytes: img.bytes, registro: id, updatedAt: e.ts });
      e.foto = true;
    }
    await guardarReg(e);
    })();
    // Sin señal, Firestore no responde hasta que vuelve: no se deja el botón pegado
    const lento = await Promise.race([trabajo.then(() => false), new Promise(ok => setTimeout(() => ok(true), navigator.onLine === false ? 600 : 9000))]);
    if (lento) {
      cerrarRegistro();
      toast('⚠ No hay buena señal. No cierres la app: la compra se guarda sola cuando vuelva');
      trabajo.then(() => toast(`✓ Se guardó ${fmtCLP(monto)} · ${e.concepto}`), err => { console.error(err); toast(`⚠ No se guardó ${fmtCLP(monto)} · ${e.concepto}. Anótala de nuevo`); });
      return;
    }
    cerrarRegistro();
    if (_regMov) {
      if (!REG.some(r => r.id === id)) REG.push(e);
      await cuadrar(id, _regMov.monthId, _regMov.movId);
    } else toast(`✓ ${[fmtCLP(monto), e.concepto, resumenExtra(e)].filter(Boolean).join(' · ')}`);
  } catch (err) {
    console.error(err);
    toast(err && err.code === 'permission-denied' ? '⚠ Falta publicar la regla de Firestore del Registro' : '⚠ No se pudo guardar, revisa la conexión');
  } finally { btn.disabled = false; btn.textContent = 'Guardar'; }
}

/* ── Cuadre: proponer el cargo de la cartola que calza ── */
function todosLosMovs() {
  const out = [];
  Object.values(state.months || {}).forEach(m => (m.movements || []).forEach(x => out.push({ m, x })));
  return out;
}
// Calza si el monto es igual, o si es la primera cuota de una compra por ese total
const totalCompra = x => { const c = esCuotas(x); return c ? x.amount * c.de : x.amount; };
// Calza si anotaste el monto del cargo, o el total de una compra en cuotas
function calzaMonto(e, x) {
  if (x.amount === e.monto) return true;
  const c = esCuotas(x);
  return !!c && Math.abs(totalCompra(x) - e.monto) <= c.de;
}
/* Una compra en cuotas aparece en varios meses: se ofrece una sola vez, por su
   primera cuota cargada, y no se ofrece si alguna cuota ya tiene registro. */
function sinRepetirCuotas(L) {
  const usada = new Set(todosLosMovs().filter(({ x }) => x.regId && esCuotas(x)).map(({ x }) => kCuota(x, esCuotas(x)))), o = {};
  L.forEach(z => { const c = esCuotas(z.x); if (!c) return; const k = kCuota(z.x, c) + '|' + Math.round(z.x.amount / 10); if (!o[k] || c.n < esCuotas(o[k].x).n) o[k] = z; });
  const primeras = new Set(Object.values(o));
  return L.filter(z => { const c = esCuotas(z.x); return !c || (primeras.has(z) && !usada.has(kCuota(z.x, c))); });
}
// Qué es el cargo y si cuadra con lo que anotaste
function detalleCargo(e, x) {
  const c = esCuotas(x), tot = totalCompra(x), dif = tot - e.monto;
  const que = c ? `<span class="dc-q"><b>${c.de} cuotas de ${fmtCLP(x.amount)}</b> · total ${fmtCLP(tot)}</span>` : '';
  if (!e.monto) return que;
  const v = !c && !dif ? ['ok', '✓ Mismo monto'] : c && Math.abs(dif) <= c.de ? ['ok', '✓ Calza con el total'] : c && x.amount === e.monto ? ['ok', '✓ Calza con el valor de la cuota']
    : ['no', `${c ? 'El total es' : 'Es'} ${fmtCLP(Math.abs(dif))} ${dif > 0 ? 'más' : 'menos'} de lo que anotaste`];
  const otras = e.cuotas > 1 && (c ? c.de : 1) !== e.cuotas ? `<span class="dc-v no">Anotaste ${e.cuotas} cuotas</span>` : '';
  return `${que}<span class="dc-v ${v[0]}">${v[1]}</span>${otras}`;
}
function candidatos(e, todos, usados) {
  return sinRepetirCuotas(todos.filter(({ x }) => !x.regId && !usados.has(x.id) && !isAdjustment(x.category) && x.date &&
      !(e.descartes || []).includes(x.id) && calzaMonto(e, x) && diasEntre(x.date, e.fecha) <= 5))
    .sort((a, b) => diasEntre(a.x.date, e.fecha) - diasEntre(b.x.date, e.fecha));
}
function propuestas() {
  const todos = todosLosMovs(), usados = new Set(), out = [];
  REG.filter(e => e.estado === 'pend').slice().reverse().forEach(e => {
    const c = candidatos(e, todos, usados);
    if (c.length) { usados.add(c[0].x.id); out.push({ e, m: c[0].m, x: c[0].x, otros: c.length - 1 }); }
  });
  return out;
}

function elegirCargo(regId, monthId, movId) {
  const e = REG.find(r => r.id === regId), x = state.months[monthId].movements.find(v => v.id === movId);
  if (!calzaMonto(e, x) && !confirm(`Anotaste ${fmtCLP(e.monto)} y este cargo es de ${fmtCLP(totalCompra(x))}${esCuotas(x) ? ` en ${esCuotas(x).de} cuotas` : ''}. ¿Asociar igual?`)) return;
  cerrarRegDet(); cuadrar(regId, monthId, movId);
}
const cuotasDe = m => { const x = esCuotas(m) && comprasSeguidas().find(q => q.cuotas && q.L.some(z => z.m === m)); return x ? x.L : null; };

/* ── Después de asociar: qué tipo de compra es ── */
let _clas = null;
function abrirClasificar(monthId, movId, recien) {
  const month = state.months[monthId], m = month && month.movements.find(x => x.id === movId); if (!m) return;
  const idx = indiceCats(), e = REG.find(r => r.id === m.regId), L = cuotasDe(m), era = isReversa(m), seguro = m.category && !era && !esDudoso(m, idx);
  // Sugerencia: algo que anotaste antes con el mismo nombre, o el historial del comercio
  const nom = e && e.concepto !== 'Sin concepto' ? sinTilde(e.concepto) : '';
  const igual = nom && todosLosMovs().map(z => z.x).filter(x => x !== m && x.category && !isAdjustment(x.category) && sinTilde(x.comment || '').includes(nom) && !(L && L.some(z => z.m === x))).pop();
  const usos = {}; if (era) todosLosMovs().forEach(({ x }) => { if (x.category && !isReversa(x) && !isAdjustment(x.category) && raizCom(x) === raizCom(m)) usos[x.category] = (usos[x.category] || 0) + 1; });
  const mismo = Object.entries(usos).sort((p, q) => q[1] - p[1])[0];
  const s = seguro ? null : era ? (mismo ? { cat: mismo[0], por: `Lo que más compras ahí, ${mismo[1]} ${mismo[1] === 1 ? 'vez' : 'veces'}` } : null) : igual ? { cat: igual.category, por: 'Antes anotaste algo con ese nombre' } : m.category ? { cat: m.category, por: 'La app lo adivinó' } : sugerenciaDe(m, idx);
  _clas = { monthId, movId };
  document.getElementById('clasListo').style.display = recien ? '' : 'none';
  const chip = (c, cls) => { const p = parseCategory(c); return `<button class="cl-c ${cls || ''}" data-c="${escapeHtml(c)}" onclick="clasificarComo(this.dataset.c)">${escapeHtml(p.sub)}</button>`; };
  document.getElementById('clasBody').innerHTML = `<div class="md-h"><div><div class="md-c">${escapeHtml(e ? e.concepto : m.comment || m.description)}</div>
      <div class="md-m">${escapeHtml(m.description)} · ${escapeHtml(month.label || monthId)}</div></div><div class="md-a">${fmtCLP(m.amount)}</div></div>
    ${esCuotas(m) || e ? `<div class="cl-d">${detalleCargo(e || { monto: 0 }, m)}</div>` : ''}
    ${s ? `<div class="cl-g">Sugerencia. ${escapeHtml(s.por)}</div><div class="cl-l">${chip(s.cat, 'sug')}</div>` : ''}
    ${GROUP_KEYS.filter(g => g !== 'AJUSTES' && (state.categories[g] || []).length).map(g => `<div class="cl-g">${escapeHtml(GROUPS[g].label)}</div><div class="cl-l">${state.categories[g].map(sub => { const c = joinCategory(g, sub); return chip(c, seguro && c === m.category ? 'on' : ''); }).join('')}</div>`).join('')}`;
  const ok = document.getElementById('clasOk');
  ok.style.display = seguro ? '' : 'none'; ok.textContent = seguro ? `Dejar en ${catCorta(m.category)}` : '';
  document.getElementById('clasDespues').style.display = seguro ? 'none' : '';
  document.getElementById('clasModal').classList.add('visible');
  document.querySelector('#clasModal .modal').scrollTop = 0;
}
function clasificarComo(cat) {
  const { monthId, movId } = _clas, m = state.months[monthId].movements.find(x => x.id === movId); cerrarClasificar(); if (!m) return;
  cat = cat || m.category;
  const L = cuotasDe(m), T = L ? L.map(z => z.m) : [m];
  // En cuotas o pasarelas (Mercado Pago) el tipo vale para esta compra, no para el comercio
  aplicarTipos(T.map(x => ({ m: x, cat })), `${m.comment || cleanMerchant(m.description)} en ${catCorta(cat)}${T.length > 1 ? ` (${T.length} cuotas)` : ''}`, !!L || PASARELAS.has(merchKey(m).split(' ')[0]));
}
function cerrarClasificar() { closeModal('clasModal'); _clas = null; }

async function cuadrar(regId, monthId, movId, callado) {
  const e = REG.find(r => r.id === regId), m = state.months[monthId];
  const x = m && m.movements.find(v => v.id === movId);
  if (!e || !x) return;
  e.prevComment = x.comment || '';
  x.regId = e.id;
  if (e.concepto && e.concepto !== 'Sin concepto') {
    if (!x.comment) x.comment = e.concepto;
    else if (!x.comment.includes(e.concepto)) x.comment = x.comment + ' · ' + e.concepto;
  }
  // En cuotas, el nombre va también a las otras cuotas que no tengan comentario
  e.comEn = !e.concepto || e.concepto === 'Sin concepto' ? [] : (cuotasDe(x) || []).filter(z => z.m !== x && !z.m.comment).map(z => { z.m.comment = e.concepto; return { mes: z.mes.id, id: z.m.id }; });
  // El tipo y con quién, como lo anotaste. En cuotas, vale para todas
  const T = (cuotasDe(x) || []).map(z => ({ mes: z.mes.id, m: z.m })); if (!T.some(z => z.m === x)) T.push({ mes: monthId, m: x });
  e.antes = JSON.stringify(e.cat || e.split ? T.map(({ mes, m }) => ({ mes, id: m.id, v: [m.category, m.autoUncertain, m.tipoOk, m.person, m.personSplit] })) : []);
  T.forEach(({ m }) => {
    if (e.cat) { m.category = e.cat; m.tipoOk = true; delete m.autoUncertain; }
    if (e.split && !m.cobro) ponerReparto(m, firmaReparto({ personSplit: e.split }));
  });
  if (e.foto && !x.hasReceipt) { x.receiptRef = 'reg_' + e.id; x.hasReceipt = true; }
  Object.assign(e, { estado: 'ok', movId, monthId });
  saveState();
  try { await guardarReg(e); } catch (err) { console.error(err); toast('⚠ No se pudo guardar el cuadre'); }
  if (callado) return;
  renderAll(); renderRegistro();
  // Si ya elegiste el tipo al anotar, no se vuelve a preguntar
  if (e.cat) toast(`✓ ${e.concepto} pasó a Movimientos · ${resumenExtra({ ...e, cuotas: 0 })}`, () => deshacerCuadre(regId));
  else abrirClasificar(monthId, movId, true);
}
async function descartar(regId, movId) {
  const e = REG.find(r => r.id === regId); if (!e) return;
  e.descartes = (e.descartes || []).concat([movId]);
  try { await guardarReg(e); } catch (err) { console.error(err); }
  renderRegistro();
}
async function cuadrarTodas() {
  const P = propuestas().filter(p => !p.otros), sin = P.filter(p => !p.e.cat).length;
  for (const p of P) await cuadrar(p.e.id, p.m.id, p.x.id, true);
  renderAll(); renderRegistro();
  toast(`✓ ${P.length} compras pasaron a Movimientos${sin ? `. ${sin === 1 ? 'Una no tenía' : sin + ' no tenían'} tipo anotado` : ''}`, async () => { for (const p of P) await deshacerCuadre(p.e.id); });
}
async function deshacerCuadre(regId) {
  const e = REG.find(r => r.id === regId); if (!e || e.estado !== 'ok') return;
  const m = state.months[e.monthId], x = m && m.movements.find(v => v.id === e.movId);
  if (x) {
    delete x.regId;
    x.comment = e.prevComment || '';
    if (x.receiptRef === 'reg_' + e.id) { delete x.receiptRef; x.hasReceipt = false; }
    saveState();
  }
  (e.comEn || []).forEach(z => { const q = state.months[z.mes] && state.months[z.mes].movements.find(v => v.id === z.id); if (q && q.comment === e.concepto) q.comment = ''; });
  if ((e.comEn || []).length) saveState();
  JSON.parse(e.antes || '[]').forEach(({ mes, id, v }) => {
    const q = state.months[mes] && state.months[mes].movements.find(z => z.id === id); if (!q) return;
    ['category', 'autoUncertain', 'tipoOk', 'person', 'personSplit'].forEach((k, i) => { if (v[i] === null && (i === 1 || i === 2)) delete q[k]; else q[k] = v[i]; });
  });
  if (e.antes && e.antes !== '[]') saveState();
  delete e.antes;
  delete e.comEn;
  Object.assign(e, { estado: 'pend', movId: null, monthId: null });
  delete e.prevComment;
  try { await guardarReg(e); } catch (err) { console.error(err); }
  cerrarRegDet(); renderAll(); renderRegistro();
}
async function marcarSD(regId) {
  const e = REG.find(r => r.id === regId); if (!e || e.estado === 'ok') return;
  e.estado = e.estado === 'sd' ? 'pend' : 'sd';
  try { await guardarReg(e); } catch (err) { console.error(err); }
  if (_regAbierto === regId) abrirRegDet(regId);
  renderRegistro();
}
async function borrarRegistro(regId) {
  const e = REG.find(r => r.id === regId); if (!e) return;
  if (!confirm('¿Borrar este registro?')) return;
  if (e.estado === 'ok') await deshacerCuadre(regId);
  const { deleteDoc } = window._fb;
  try {
    if (e.foto) await deleteDoc(receiptDocRef(_currentUser.uid, 'reg_' + e.id));
    await deleteDoc(regRef(_currentUser.uid, e.id));
  } catch (err) { console.error(err); toast('⚠ No se pudo borrar'); return; }
  cerrarRegDet();
}

/* ── Ficha de un registro ── */
function abrirRegDet(regId) {
  const e = REG.find(r => r.id === regId); if (!e) return;
  _regAbierto = regId;
  let h = `<div class="md-h"><div><div class="md-c">${escapeHtml(e.concepto)}</div><div class="md-m">${fmtDia(e.fecha)}</div></div>
    <div class="md-a">${fmtCLP(e.monto)}</div></div>
    <div class="md-row"><label for="reConc">Concepto</label><input class="md-date" id="reConc" value="${escapeHtml(e.concepto)}" autocomplete="off" onchange="editarReg('${e.id}','concepto',this)"></div>
    ${e.estado === 'ok' ? '' : `<div class="md-row"><label for="reMonto">Monto</label><input class="md-date" id="reMonto" inputmode="numeric" value="${Number(e.monto).toLocaleString('es-CL')}" onchange="editarReg('${e.id}','monto',this)"></div>`}
    <div class="md-row" style="margin-bottom:12px"><label for="reFecha">Fecha</label><input type="date" class="md-date" id="reFecha" value="${e.fecha || ''}" onchange="editarReg('${e.id}','fecha',this)" onblur="refrescarRegDet('${e.id}')"></div>${e.estado === 'ok' ? '' : '<div id="rxDet" class="rx"></div>'}`;
  if (e.foto) h += `<div class="rg-fotobox" id="regFotoBox">Cargando boleta…</div>`;
  if (e.estado === 'ok') {
    const m = state.months[e.monthId], x = m && m.movements.find(v => v.id === e.movId);
    h += `<div class="md-blk sug"><div class="md-bt">Cuadrado</div>
      <div class="md-bv">${x ? escapeHtml(x.description) : 'Movimiento ya no existe'}</div>
      <div class="md-br">${x ? `${fmtDate(x.date)} · ${escapeHtml(m.label || e.monthId)} · ${fmtCLP(x.amount)}${detalleCargo(e, x)}` : ''}</div>
      ${x ? `<div class="md-row"><span>Tipo</span><button class="ghost" onclick="cerrarRegDet();abrirClasificar('${e.monthId}','${e.movId}')">${escapeHtml(catCorta(x.category))} ›</button></div>` : ''}
      <div class="md-acts">${x ? `<button class="ghost" onclick="cerrarRegDet();switchTab('movs');openMovDetail('${e.monthId}','${e.movId}')">Ver movimiento</button>` : ''}
        <button class="ghost" onclick="deshacerCuadre('${e.id}')">Deshacer cuadre</button></div></div>`;
  } else {
    const todos = todosLosMovs();
    // Lo más parecido primero: por el valor de la cuota o por el total
    const lejos = x => calzaMonto(e, x) ? 0 : Math.min(Math.abs(x.amount - e.monto), Math.abs(totalCompra(x) - e.monto));
    const cerca = sinRepetirCuotas(todos.filter(({ x }) => !x.regId && !isAdjustment(x.category) && x.date && (calzaMonto(e, x) || diasEntre(x.date, e.fecha) <= 10)))
      .sort((a, b) => lejos(a.x) - lejos(b.x) || diasEntre(a.x.date, e.fecha) - diasEntre(b.x.date, e.fecha)).slice(0, 6);
    h += `<div class="md-blk ${e.estado === 'sd' ? '' : 'dud'}"><div class="md-bt">${e.estado === 'sd' ? 'Sin definir' : 'Por cuadrar'}</div>
      <div class="md-br">${e.estado === 'sd' ? 'Marcaste que no sabes a qué cargo corresponde. No entra al cuadre automático.'
        : 'Cuando cargues la cartola te propongo el cargo que calce. También puedes elegirlo tú abajo.'}</div>
      <div class="md-acts"><button class="ghost" onclick="marcarSD('${e.id}')">${e.estado === 'sd' ? 'Ya me acordé' : 'No sé cuál fue'}</button></div></div>`;
    if (cerca.length) h += `<div class="md-bt" style="margin:14px 0 4px">Mismo monto o cerca de esa fecha</div>` +
      cerca.map(({ m, x }) => `<button class="rg-cand" onclick="elegirCargo('${e.id}','${m.id}','${x.id}')">
        <span><b>${escapeHtml(x.description)}</b><i>${fmtDate(x.date)} · ${escapeHtml(m.label || m.id)}</i>${detalleCargo(e, x)}</span>
        <span class="${calzaMonto(e, x) ? 'rg-eq' : ''}">${fmtCLP(x.amount)}</span></button>`).join('');
  }
  h += `<div class="modal-actions"><button class="danger ghost" onclick="borrarRegistro('${e.id}')">Borrar</button>
    <button class="primary" onclick="cerrarRegDet()">Cerrar</button></div>`;
  document.getElementById('regDetBody').innerHTML = h;
  document.getElementById('regDetModal').classList.add('visible');
  if (e.estado !== 'ok') { if (!_rx || _rx.id !== e.id) _rx = rxDesde(e); rxPintar(); }
  if (e.foto) {
    const { getDoc } = window._fb;
    getDoc(receiptDocRef(_currentUser.uid, 'reg_' + e.id)).then(s => {
      const b = document.getElementById('regFotoBox'); if (!b) return;
      b.innerHTML = s.exists() ? `<img src="${s.data().data}" alt="Boleta">` : 'La foto ya no está guardada';
    }).catch(() => { const b = document.getElementById('regFotoBox'); if (b) b.textContent = 'No pude cargar la foto'; });
  }
}
let _regEditado = false, _regVerListos = false;
async function editarReg(id, campo, el) {
  const e = REG.find(r => r.id === id); if (!e) return;
  const v = campo === 'monto' ? Number(el.value.replace(/\D/g, '')) || 0 : el.value.trim();
  if (!v) { el.value = campo === 'monto' ? Number(e.monto).toLocaleString('es-CL') : e[campo] || ''; return; }
  if (v === e[campo]) return;
  if (campo === 'concepto' && e.estado === 'ok') {
    const m = state.months[e.monthId], x = m && m.movements.find(y => y.id === e.movId);
    if (x) {
      x.comment = (x.comment || '').includes(e.concepto) ? x.comment.replace(e.concepto, () => v) : v;
      (e.comEn || []).forEach(z => { const q = state.months[z.mes] && state.months[z.mes].movements.find(w => w.id === z.id); if (q && q.comment === e.concepto) q.comment = v; });
      saveState(); renderAll();
    }
  }
  e[campo] = v; _regEditado = true;
  if (campo !== 'fecha') refrescarRegDet(id);   // la fecha espera a que se cierre el selector
  try { await guardarReg(e); } catch (err) { console.error(err); toast('⚠ No se pudo guardar el cambio'); }
}
function refrescarRegDet(id) { if (_regEditado && _regAbierto === id) { _regEditado = false; abrirRegDet(id); } }
function cerrarRegDet() { document.getElementById('regDetModal').classList.remove('visible'); _regAbierto = null; _rx = null; renderRegistro(); }

/* ── Pestaña ── */
function renderRegistro() {
  renderEnCurso();
  const pend = REG.filter(e => e.estado === 'pend').length;
  ['regBadge', 'regBadgeNav'].forEach(id => { const b = document.getElementById(id); if (b) { b.textContent = pend; b.style.display = pend ? '' : 'none'; } });
  const cont = document.getElementById('regContenido'); if (!cont) return;

  const aviso = document.getElementById('regAviso');
  aviso.style.display = _regError ? '' : 'none';
  aviso.innerHTML = _regError === 'reglas'
    ? '<b>Falta un paso en Firebase.</b> El Registro necesita una regla nueva de Firestore. Está en el archivo <code>firestore.rules</code> y en <code>REVISAR.md</code>.'
    : 'No pude cargar el Registro. Revisa la conexión.';

  // Lo cuadrado ya vive en Movimientos (el concepto es su comentario): sale de esta lista
  const vivos = REG.filter(e => e.estado !== 'ok'), listos = REG.filter(e => e.estado === 'ok'), sd = vivos.length - pend;
  const plata = L => fmtCLP(L.reduce((s, e) => s + e.monto, 0));
  document.getElementById('regCuadre').innerHTML =
    `<div class="p"><b>POR CUADRAR</b><strong>${plata(vivos)}</strong><small>${vivos.length} ${vivos.length === 1 ? 'compra' : 'compras'}${sd ? ` · ${sd} sin definir` : ''}</small></div>` +
    `<div><b>YA CUADRADO</b><strong>${plata(listos)}</strong><small>${listos.length ? listos.length + ' en Movimientos' : 'nada todavía'}</small></div>`;

  const P = propuestas();
  const pc = document.getElementById('regPropCard');
  pc.style.display = P.length ? '' : 'none';
  const unicas = P.filter(p => !p.otros).length;
  document.getElementById('regProp').innerHTML = (unicas > 1 ? `<button class="dv-todas" onclick="cuadrarTodas()">Confirmar las ${unicas}</button>` : '') + P.map(({ e, m, x, otros }) => `
    <div class="rg-par">
      <div class="rg-par-l"><b>${escapeHtml(e.concepto)}</b><i>${fmtDia(e.fecha)} · ${fmtCLP(e.monto)}</i>${resumenExtra(e) ? `<i>${escapeHtml(resumenExtra(e))}</i>` : ''}</div>
      <div class="rg-par-arrow">↔</div>
      <div class="rg-par-r"><b>${escapeHtml(x.description)}</b><i>${fmtDate(x.date)} · ${fmtCLP(x.amount)}${otros ? ` · ${otros} más posibles` : ''}</i></div>
      <div class="rg-par-d">${detalleCargo(e, x)}</div>
      <div class="rg-par-a"><button class="primary" onclick="cuadrar('${e.id}','${m.id}','${x.id}')">Confirmar</button>
        <button class="ghost" onclick="descartar('${e.id}','${x.id}')">No es</button></div>
    </div>`).join('');

  // Cargos del último mes que no tienen registro: los que probablemente no recuerdas
  const ult = sortedMonths().slice(-1)[0];
  const sinReg = ult ? ult.movements.filter(x => !x.regId && !isAdjustment(x.category) && !x.excluded) : [];
  document.getElementById('regUlt').textContent = ult && REG.length
    ? `${shortMonthLabel(ult)}: ${ult.movements.filter(x => x.regId).length} de ${sinReg.length + ult.movements.filter(x => x.regId).length} cargos tienen registro tuyo.` : '';

  const L = document.getElementById('regLista');
  if (!REG.length) {
    L.innerHTML = `<div class="rg-vacio">Todavía no registras nada. Cuando compres algo, toca el botón de arriba: foto, monto y concepto.</div>`;
    return;
  }
  const conProp = new Set(P.map(p => p.e.id));
  const hasta = todosLosMovs().reduce((s, { x }) => x.date > s ? x.date : s, '');   // último día que cubren tus cartolas
  const estadoDe = e => e.estado === 'ok' ? ['ok', '✓ cuadrado'] : e.estado === 'sd' ? ['sd', 'sin definir']
    : conProp.has(e.id) ? ['pend', 'calza, confirma arriba'] : futuraDe(e) ? ['sd', 'llega en cuotas el próximo mes'] : e.fecha > hasta ? ['sd', 'espera la cartola'] : ['pend', 'sin calce'];
  if (!listos.length) _regVerListos = false;
  const porMes = {}, verListos = _regVerListos;
  (verListos ? listos : vivos).forEach(e => { const k = (e.fecha || '').slice(0, 7); (porMes[k] = porMes[k] || []).push(e); });
  L.innerHTML = Object.entries(porMes).map(([k, es]) => {
    const [y, mm] = k.split('-');
    return `<div class="rg-mes">${MONTH_NAMES[+mm - 1]} ${y}<span>${fmtCLP(es.reduce((s, e) => s + e.monto, 0))}</span></div>` +
      es.map(e => { const [cls, txt] = estadoDe(e); return `<div class="rg-it" onclick="abrirRegDet('${e.id}')">
        <div class="rg-th${e.foto ? '' : ' no'}" title="${e.foto ? 'Con boleta' : 'Sin foto'}">${e.foto ? '🧾' : escapeHtml((e.concepto || '?').charAt(0).toUpperCase())}</div>
        <div class="rg-b"><div class="rg-1"><span>${escapeHtml(e.concepto)}</span><span class="rg-m">${fmtCLP(e.monto)}</span></div>
        ${resumenExtra(e) ? `<div class="rg-x">${escapeHtml(resumenExtra(e))}</div>` : ''}
        <div class="rg-2"><span class="rg-d">${fmtDia(e.fecha)}</span>
          <span class="rg-tag ${cls}">${txt}</span>
          ${txt !== 'sin calce' && e.estado !== 'sd' ? '' : `<button class="rg-mini" onclick="event.stopPropagation();marcarSD('${e.id}')">${e.estado === 'sd' ? 'ya me acordé' : 'no sé cuál fue'}</button>`}
        </div></div></div>`; }).join('');
  }).join('') || '<div class="rg-vacio">Todo cuadrado. Lo que registres de ahora en adelante aparece acá.</div>';
  if (listos.length) L.innerHTML += `<div class="rg-pie"><button class="r2-link" onclick="_regVerListos=!_regVerListos;renderRegistro()">${
    verListos ? '‹ Volver a lo pendiente' : `Ver ${listos.length === 1 ? 'la que ya cuadró' : `las ${listos.length} que ya cuadraron`}`}</button></div>`;
  document.getElementById('regListaTit').textContent = verListos ? 'Ya cuadradas' : 'Por cuadrar';
}

/* ============================================================
   PÁGINAS DE DETALLE del Resumen
   ============================================================
   La portada es corta; tocar algo abre su página. _pag dice cuál:
     { t:'eje', k:'disc'|'nec'|'comp'|'sd' } · { t:'tipo', k:categoría } · { t:'cobrar' }
     { t:'repartos' } · { t:'devoluciones' } · { t:'cuadrar' } · { t:'cuotas' }
   Cada página entra al historial del navegador, así "atrás" (o deslizar en el
   iPhone) vuelve a la portada en vez de salir del sitio.
   Los análisis se calculan con tus datos: si no hay con qué comparar, no se dicen.
   ============================================================ */
let _pag = null, _homeY = 0, _pagTodos = false, _pagOrden = 'monto';
if (history.state && history.state.pag) history.replaceState(null, '');

function irPagina(p) {
  if (!_pag) _homeY = window.scrollY;
  _pag = p; _repUlt = null; _cqQ = ''; _cqVer = 'todos'; _devMas = null; _pagTodos = false; _pagOrden = 'monto';
  history.pushState({ pag: p }, '');
  mostrarResumen(); window.scrollTo(0, 0);
}
function volverPagina() { if (history.state && history.state.pag) history.back(); else irPortada(); }
function irPortada() { _pag = null; history.replaceState(null, ''); mostrarResumen(); window.scrollTo(0, _homeY); }
function mostrarResumen() {
  if (!document.getElementById('tab-resumen').classList.contains('active')) switchTab('resumen');
  renderResumen();
}
window.addEventListener('popstate', e => {
  if (!_currentUser) return;
  _pag = (e.state && e.state.pag) || null; _pagTodos = false;
  mostrarResumen(); window.scrollTo(0, _pag ? 0 : _homeY);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const V = [...document.querySelectorAll('.modal-backdrop.visible')], b = V[V.length - 1]; if (!b) return;
  if (b.hasAttribute('onclick')) b.click();
  else { const c = b.querySelector('.modal-actions .ghost, .modal-actions button'); if (c) c.click(); }
});
const irAClasificar = () => irPagina({ t: 'eje', k: 'sd' });
const jsq = s => escapeHtml(String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"));

const sumaM = L => L.reduce((s, m) => s + m.amount, 0);
const esCuotas = x => { const c = String(x.cuotas || '').match(/^(\d+)\/(\d+)$/); return c && +c[2] > 1 ? { n: +c[1], de: +c[2] } : null; };
function lista(L) { return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' y ' + L[L.length - 1]; }

// Todo lo que necesita una página: gasto del período, promedio en los demás meses y compras
function datosDe(D, filtro) {
  const ids = new Set(D.sel.map(m => m.id)), otros = D.all.filter(m => !ids.has(m.id)), n = D.sel.length;
  const de = m => (m.movements || []).filter(x => esGasto(x) && filtro(x));
  const L = []; D.sel.forEach(m => de(m).forEach(x => L.push({ ...x, _mes: m })));
  const tot = sumaM(L), serie = D.all.map(m => ({ m, v: sumaM(de(m)), on: ids.has(m.id) }));
  const oL = otros.flatMap(de);
  return { D, n, L, tot, pm: tot / n, serie, otros, prom: otros.length ? sumaM(oL) / otros.length : null, vecesProm: otros.length ? oL.filter(x => x.amount > 0).length / otros.length : null, de };
}
function tiposDe(X) {
  const a = {}, h = {};
  X.L.forEach(m => { const k = tipoKey(m); a[k] = (a[k] || 0) + m.amount; });
  X.otros.flatMap(X.de).forEach(m => { const k = tipoKey(m); h[k] = (h[k] || 0) + m.amount; });
  return Object.keys({ ...a, ...h }).map(k => ({ k, v: a[k] || 0, pm: (a[k] || 0) / X.n, prom: X.otros.length ? (h[k] || 0) / X.otros.length : null, ...tipoInfo(k) }))
    .sort((x, y) => y.pm - x.pm);
}
// Gasto que no es de todos los meses: compararlo con el promedio no dice nada
const esPuntual = x => x.prom != null && x.pm > 30000 && x.prom < x.pm * .25;

function filasTipos(L) {
  const mx = Math.max(1, ...L.map(x => Math.max(x.pm, x.prom || 0)));
  return L.map(x => {
    const dif = x.prom == null ? null : x.pm - x.prom, igual = dif != null && Math.abs(dif) < Math.max(3000, x.prom * .05);
    const cmp = dif == null ? '' : igual ? '<em>como siempre</em>' : `<em class="${dif > 0 ? 'r2-up' : 'r2-down'}">${dif > 0 ? '▲' : '▼'} ${fmtK(Math.abs(dif))}</em>`;
    return `<button class="tc" onclick="${x.k === '__sd__' ? 'irAClasificar()' : `irPagina({t:'tipo',k:'${jsq(x.k)}'})`}">
      <span class="tc-n"><i class="r2-dot" style="background:${x.color}"></i>${escapeHtml(x.nombre)}</span>
      <span class="tc-c">${cmp}</span><span class="tc-v">${fmtCLP(x.pm)}</span>
      <span class="tc-bar"><i style="width:${(x.pm / mx * 100).toFixed(1)}%;background:${x.color}"></i>${x.prom ? `<u style="left:${(x.prom / mx * 100).toFixed(1)}%"></u>` : ''}</span></button>`;
  }).join('');
}

/* ── Qué pasó ── */
function analisisDe(X, tipos) {
  const out = [], { n, L, tot, pm, prom } = X, b = s => `<b>${escapeHtml(s)}</b>`;
  if (prom != null && prom > 0) {
    const d = pm - prom;
    out.push(Math.abs(d) < Math.max(3000, prom * .05) ? `Estás en lo normal: tu promedio es ${fmtCLP(prom)} al mes.`
      : `Gastaste <b>${fmtCLP(Math.abs(d))} ${d > 0 ? 'más' : 'menos'}</b> que tu promedio de ${fmtCLP(prom)}${n > 1 ? ', por mes' : ''}.`);
  }
  if (tipos && prom != null) {
    const dif = tipos.filter(x => x.prom != null).map(x => ({ x, d: x.pm - x.prom })).filter(z => Math.abs(z.d) > 5000);
    const sube = dif.filter(z => z.d > 0).sort((p, q) => q.d - p.d).slice(0, 2), baja = dif.filter(z => z.d < 0).sort((p, q) => p.d - q.d).slice(0, 2);
    if (sube.length) out.push(`Lo que más subió: ${lista(sube.map(z => `${b(z.x.nombre)} <span class="nb">(+${fmtK(z.d)})</span>`))}.`);
    if (baja.length) out.push(`Lo que más bajó: ${lista(baja.map(z => `${b(z.x.nombre)} <span class="nb">(−${fmtK(-z.d)})</span>`))}.`);
    const pun = n === 1 && tipos.find(x => esPuntual(x) && x.pm > pm * .2);
    if (pun) out.push(`${b(pun.nombre)} no es de todos los meses. Sin eso habrían sido ${fmtCLP(pm - pun.pm)}.`);
  }
  if (!tipos && n === 1 && X.serie.length > 3) {
    const con = X.serie.filter(s => s.v > 0).map(s => s.v);
    if (con.length > 3 && tot >= Math.max(...con)) out.push('Es tu mes más alto en esto.');
    else if (con.length > 3 && tot > 0 && tot <= Math.min(...con)) out.push('Es tu mes más bajo en esto.');
  }
  if (!tipos && X.vecesProm) {
    const v = L.filter(x => x.amount > 0).length / n;
    if (Math.abs(v - X.vecesProm) >= Math.max(1, X.vecesProm * .25))
      out.push(`${v > X.vecesProm ? 'Compraste más seguido' : 'Compraste menos veces'}: ${v.toFixed(n > 1 ? 1 : 0).replace('.', ',')}${n > 1 ? ' al mes' : ''}, y lo normal son ${X.vecesProm.toFixed(1).replace('.', ',')}.`);
  }
  // Una sola compra explica el exceso: cambia por completo la lectura
  const mayor = L.slice().sort((x, y) => y.amount - x.amount)[0];
  const sola = n === 1 && prom && L.length > 1 && !(tipos && tipos.some(x => esPuntual(x) && x.pm > pm * .2)) && pm - prom > 10000 && pm - mayor.amount <= prom;
  X.sola = sola;
  if (sola) out.push(`El exceso es por una sola compra: ${b(cleanMerchant(mayor.description))}, ${fmtCLP(mayor.amount)}. Sin ella estarías bajo tu promedio.`);
  if (L.length >= 6 && !sola) {
    const t3 = L.slice().sort((x, y) => y.amount - x.amount).slice(0, 3), p = sumaM(t3) / tot;
    if (p >= .5) out.push(`Tres compras son el ${(p * 100).toFixed(0)}%: ${lista(t3.map(m => escapeHtml(cleanMerchant(m.description))))}.`);
  }
  const chicas = L.filter(m => m.amount > 0 && m.amount < 10000);
  if (chicas.length >= 5) out.push(`${chicas.length} compras de menos de $10.000 suman <b>${fmtCLP(sumaM(chicas))}</b>.`);
  const conF = L.filter(m => m.amount > 0 && m.date && !esCuotas(m));
  if (conF.length >= 6) {
    const p = sumaM(conF.filter(m => [5, 6, 0].includes(parseISO(m.date).getDay()))) / sumaM(conF);
    if (p >= .6) out.push(`El ${(p * 100).toFixed(0)}% se fue entre viernes y domingo.`);
  }
  return out;
}

/* ── Qué puedes hacer ── */
function recurrentes(D, filtro) {
  const fin = D.all.findIndex(m => m.id === D.sel[D.sel.length - 1].id), ult = D.all.slice(Math.max(0, fin - 3), fin + 1), o = {};
  if (ult.length < 3) return [];
  ult.forEach((m, i) => (m.movements || []).filter(x => esGasto(x) && filtro(x) && !esCuotas(x)).forEach(x => {
    const c = cleanMerchant(x.description); (o[c] = o[c] || { c, en: new Set(), v: 0, u: -1 }).en.add(i);
    if (i > o[c].u) { o[c].u = i; o[c].v = 0; } if (i === o[c].u) o[c].v += x.amount;
  }));
  return Object.values(o).filter(r => r.en.size >= 3 && r.u >= ult.length - 2).sort((x, y) => y.v - x.v);
}
function recomendaciones(X, tipos, eje, filtro) {
  const out = [], { n, L } = X, alMes = n > 1 ? ' al mes' : '';
  (tipos || []).filter(x => x.prom != null && !esPuntual(x) && x.pm - x.prom > 10000 && x.k !== '__sd__').sort((p, q) => (q.pm - q.prom) - (p.pm - p.prom)).slice(0, 2)
    .forEach(x => {
      // Si el exceso es una compra puntual, no es un hábito que corregir
      const g = n === 1 && L.filter(m => tipoKey(m) === x.k).sort((p, q) => q.amount - p.amount)[0], una = g && x.pm - g.amount <= x.prom;
      out.push(una ? { t: `${x.nombre}: fue una compra puntual`, s: `${cleanMerchant(g.description)}, ${fmtCLP(g.amount)}. Sin ella estarías bajo tu promedio de ${fmtCLP(x.prom)}.`, b: 'Ver compras', f: `irPagina({t:'tipo',k:'${jsq(x.k)}'})` }
        : { t: `Vuelve a tu promedio en ${x.nombre}`, s: `Son ${fmtCLP(x.pm - x.prom)} menos al mes. Lo normal en ti es ${fmtCLP(x.prom)}.`, b: 'Ver compras', f: `irPagina({t:'tipo',k:'${jsq(x.k)}'})` });
    });
  if (!tipos && !X.sola && X.prom && X.pm - X.prom > 10000 && !esPuntual(X))
    out.push({ t: `Vuelve a lo normal: ${fmtCLP(X.prom)} al mes`, s: `Son ${fmtCLP(X.pm - X.prom)} menos que ${n > 1 ? 'en este período' : 'este mes'}. En un año serían ${fmtCLP((X.pm - X.prom) * 12)}.` });
  if (eje === 'disc' || (!tipos && eje !== 'comp')) {
    const c = {}; L.filter(x => !esCuotas(x)).forEach(m => { const q = cleanMerchant(m.description); (c[q] = c[q] || []).push(m); });
    const r = Object.entries(c).filter(([, v]) => v.length >= 3 * Math.min(n, 3)).sort((p, q) => sumaM(q[1]) - sumaM(p[1]))[0];
    if (r) out.push({ t: `Una vez menos en ${r[0]}`, s: `Fueron ${r[1].length} compras por ${fmtCLP(sumaM(r[1]))}. Cada una sale en promedio ${fmtCLP(sumaM(r[1]) / r[1].length)}.` });
  }
  if (eje === 'comp') {
    const R = recurrentes(X.D, x => filtro(x) && !/Deuda internacional|Costos del banco/.test(x.category || '')), s = R.reduce((q, r) => q + r.v, 0);
    if (R.length) out.push({ t: 'Revisa lo que se cobra todos los meses', s: `${lista(R.slice(0, 5).map(r => `${r.c} ${fmtCLP(r.v)}`).concat(R.length > 5 ? [`${R.length - 5} más`] : []))}. Suman ${fmtCLP(s)} al mes, unos ${fmtCLP(s * 12)} al año. ¿Los usas todos?` });
    const banco = X.D.all.slice(-12).flatMap(m => m.movements || []).filter(x => esGasto(x) && x.category === 'FINANZAS > Costos del banco' && filtro(x));
    if (sumaM(banco) > 0) out.push({ t: 'Pregunta por los costos del banco', s: `En tus últimos ${Math.min(12, X.D.all.length)} meses pagaste ${fmtCLP(sumaM(banco))} en comisiones y otros costos. A veces los rebajan si lo pides.` });
  }
  // Cuotas: solo desde el último mes elegido, para no contar dos veces la misma compra
  const ult = X.D.sel[X.D.sel.length - 1], q = L.filter(m => m._mes.id === ult.id).map(m => ({ m, c: esCuotas(m) })).filter(z => z.c && z.c.n < z.c.de);
  if (q.length) {
    const falta = q.reduce((s, z) => s + z.m.amount * (z.c.de - z.c.n), 0), p = q.slice().sort((x, y) => (x.c.de - x.c.n) - (y.c.de - y.c.n))[0], r = p.c.de - p.c.n;
    out.push({ t: 'Tienes cuotas corriendo', s: `Quedan ${fmtCLP(falta)} en ${q.length} ${q.length === 1 ? 'compra' : 'compras'}. ${cleanMerchant(p.m.description)} termina en ${r} ${r === 1 ? 'mes' : 'meses'} y te libera ${fmtCLP(p.m.amount)} al mes.` });
  }
  return out;
}

/* ── Piezas ── */
function miniMeses(serie, color) {
  const mx = Math.max(1, ...serie.map(s => s.v));
  return `<div class="mini">${serie.map((s, i) => `<button class="${s.on ? 'on' : ''}" onclick="setSelectedMonths(['${s.m.id}'])" aria-label="${escapeHtml(shortMonthLabel(s.m))}: ${fmtCLP(s.v)}" title="${escapeHtml(shortMonthLabel(s.m))} · ${fmtCLP(s.v)}">
    <i style="height:${Math.max(s.v ? 3 : 1, s.v / mx * 100).toFixed(1)}%;background:${color}"></i><small>${(serie.length - 1 - i) % (serie.length > 12 ? 3 : 1) ? '' : MONTH_NAMES[s.m.monthNum] || ''}</small></button>`).join('')}</div>`;
}
function filasMovs(L) {
  const o = L.slice().sort(_pagOrden === 'monto' ? (x, y) => y.amount - x.amount : (x, y) => (y.date || '').localeCompare(x.date || ''));
  const ver = _pagTodos ? o : o.slice(0, 10), varios = selectedMonths().length > 1;
  return `<div class="card-h"><div class="card-title">Movimientos <span class="pg-n">${o.length}</span></div>
      ${o.length > 3 ? `<div class="seg"><button class="${_pagOrden === 'monto' ? 'on' : ''}" onclick="_pagOrden='monto';renderResumen()">Más caros</button><button class="${_pagOrden !== 'monto' ? 'on' : ''}" onclick="_pagOrden='fecha';renderResumen()">Recientes</button></div>` : ''}</div>` +
    ver.map(m => { const c = esCuotas(m);
      return `<button class="pm" onclick="openMovDetail('${m._mes.id}','${m.id}')"><span class="pm-d">${m.date ? fmtDate(m.date) : '—'}</span>
        <span class="pm-n">${escapeHtml(cleanMerchant(m.description))}<small>${[m.dev ? 'devolución' : '', varios ? shortMonthLabel(m._mes) : '', c ? `cuota ${c.n} de ${c.de}` : '', _pag.t === 'eje' && m.category ? catCorta(m.category) : '', m.comment || ''].filter(Boolean).map(escapeHtml).join(' · ')}</small></span>
        <span class="pm-v">${fmtCLP(m.amount)}</span></button>`; }).join('') +
    (o.length > 10 ? `<button class="r2-link tc-mas" onclick="_pagTodos=!_pagTodos;renderResumen()">${_pagTodos ? 'Ver menos' : `Ver los ${o.length - 10} que faltan`}</button>` : '');
}
const tarjetaPg = (tit, cuerpo) => `<div class="card r2-card"><div class="card-h"><div class="card-title">${tit}</div></div>${cuerpo}</div>`;
function cabeza(nombre, sub, X, color) {
  const tot = totalGasto(X.D.movs) || 1;
  return `<div class="pg-h"><h2><i class="r2-dot" style="background:${color}"></i>${escapeHtml(nombre)}</h2><p>${sub}</p>
    <div class="pg-v">${fmtCLP(X.pm)}${X.n > 1 ? '<small>al mes</small>' : ''}</div>
    <div class="pg-s">${(X.tot / tot * 100).toFixed(0)}% de ${soloMio() ? 'tu gasto' : 'lo que pasó por la tarjeta'}${X.n > 1 ? ` · ${fmtCLP(X.tot)} en ${X.n} meses` : ''}</div></div>`;
}
function bloquesAnalisis(X, tipos, eje, filtro) {
  const A = analisisDe(X, tipos), R = recomendaciones(X, tipos, eje, filtro);
  return tarjetaPg('Qué pasó', (A.length ? `<ul class="pg-a">${A.map(t => `<li>${t}</li>`).join('')}</ul>` : '<div class="r2-axd">Todavía no hay meses suficientes para comparar.</div>') + miniMeses(X.serie, tipos ? EJES[eje].c : tipoInfo(_pag.k).color)) +
    tarjetaPg('Qué puedes hacer', R.length ? R.map(r => `<div class="rec"><b>${escapeHtml(r.t)}</b><p>${escapeHtml(r.s)}</p>${r.b ? `<button class="r2-link" onclick="${r.f}">${r.b}</button>` : ''}</div>`).join('')
      : `<div class="r2-axd">${X.sola ? 'Fue algo puntual. No hay un hábito que ajustar.' : 'Nada que ajustar por ahora.'}</div>`);
}

/* ── Páginas ── */
function renderPagina(D) {
  const el = document.getElementById('r2Pag');
  if (_pag.t === 'cobrar') { el.innerHTML = paginaCobrar(); return; }
  if (_pag.t === 'repartos') { el.innerHTML = paginaRepartos(); return; }
  if (_pag.t === 'devoluciones') { el.innerHTML = paginaDevoluciones(); return; }
  if (_pag.t === 'intl') { el.innerHTML = paginaIntl(); return; }
  if (_pag.t === 'cuotas') { el.innerHTML = paginaCuotas(); return; }
  if (_pag.t === 'cuadrar') { el.innerHTML = paginaCuadrar(); pintarCuadrar(); return; }
  if (_pag.t === 'eje' && _pag.k === 'sd') { el.innerHTML = paginaPendientes(D); return; }
  const esEje = _pag.t === 'eje', filtro = esEje ? x => axisOf(x.category) === _pag.k : x => x.category === _pag.k;
  const X = datosDe(D, filtro), T = esEje ? tiposDe(X) : null, info = esEje ? null : tipoInfo(_pag.k), eje = esEje ? _pag.k : info.eje;
  let lado;
  if (esEje) {
    const con = T.filter(x => x.v > 0);
    lado = con.length ? tarjetaPg('Por tipo', filasTipos(con)) : '';
  } else {
    const c = {}; X.L.forEach(m => { const q = cleanMerchant(m.description); (c[q] = c[q] || []).push(m); });
    const C = Object.entries(c).map(([q, l]) => ({ q, n: l.length, v: sumaM(l) })).sort((x, y) => y.v - x.v).slice(0, 6), mx = C.length ? C[0].v : 1;
    lado = C.length ? tarjetaPg('Dónde', C.map(x => `<div class="tc tc-fijo"><span class="tc-n">${escapeHtml(x.q)}</span><span class="tc-c"><em>${x.n} ${x.n === 1 ? 'vez' : 'veces'}</em></span><span class="tc-v">${fmtCLP(x.v)}</span>
      <span class="tc-bar"><i style="width:${(x.v / mx * 100).toFixed(1)}%;background:${info.color}"></i></span></div>`).join('')) : '';
  }
  el.innerHTML = (esEje ? cabeza(EJES[_pag.k].n, EJES[_pag.k].d + '.', X, EJES[_pag.k].c)
      : cabeza(info.nombre, `${escapeHtml(info.grupo)} · <button class="r2-link" onclick="irPagina({t:'eje',k:'${eje}'})">${EJES[eje].n}</button>`, X, info.color)) +
    `<div class="pg-g"><div>${bloquesAnalisis(X, T, eje, filtro)}</div><div>${lado}<div class="card r2-card">${X.L.length ? filasMovs(X.L) : '<div class="r2-axd">Sin movimientos en este período.</div>'}</div></div></div>`;
}

/* ── Sin categorizar: agrupado por comercio, SOLO de los meses que se están mirando ── */
const _grupos = { pag: [], movs: [] };
let _grAbierto = null;
function gruposHTML(donde, months) {
  const o = {};
  months.forEach(mes => (mes.movements || []).filter(m => !m.category && !m.excluded).forEach(m => {
    const k = merchKey(m) || (m.description || '').slice(0, 20); (o[k] = o[k] || []).push({ mes, m });
  }));
  const G = _grupos[donde] = Object.entries(o).map(([k, items]) => ({ k, items, v: items.reduce((s, i) => s + i.m.amount, 0) })).sort((x, y) => y.v - x.v);
  if (!G.length) return '<div class="rg-vacio">Todo clasificado en este período.</div>';
  return G.map((g, i) => {
    const hist = getCommerceHistory(g.k), par = hist.length ? null : parecidoA(g.items[0].m), nota = (state.groupNotes || {})[g.k], id = donde + ':' + g.k, on = _grAbierto === id;
    const sug = hist.length ? hist.map(h => h.cat) : par ? [par.cat] : [];
    return `<div class="gr"><button class="gr-h" aria-expanded="${on}" onclick="abrirGrupo('${donde}',${i})"><span class="gr-n">${escapeHtml(cleanMerchant(g.items[0].m.description))}<small>${g.items.length === 1
        ? `${fmtDate(g.items[0].m.date)}${months.length > 1 ? ' · ' + escapeHtml(shortMonthLabel(g.items[0].mes)) : ''}` : g.items.length + ' cargos'}${nota ? ' · ' + escapeHtml(nota) : ''}</small></span><span class="gr-v">${fmtCLP(g.v)}</span></button>
      ${on ? `<div class="r2-in">${g.items.map(({ mes, m }) => `<button class="r2-row" onclick="openMovDetail('${mes.id}','${m.id}')"><span><em>${fmtDate(m.date)}${months.length > 1 ? ' · ' + escapeHtml(shortMonthLabel(mes)) : ''}</em>${escapeHtml(m.comment || m.description)}</span><span class="r2-axa">${fmtCLP(m.amount)}</span></button>`).join('')}</div>` : ''}
      <div class="gr-s">${sug.map(c => `<button class="gr-c" onclick="aplicarGrupo('${donde}',${i},'${jsq(c)}')">${escapeHtml(catCorta(c))}${par ? '<small>¿quizás?</small>' : ''}</button>`).join('')}
        <button class="gr-c gr-o" onclick="elegirGrupo('${donde}',${i})">${sug.length ? 'Otro' : 'Elegir tipo'}</button></div></div>`;
  }).join('');
}
function abrirGrupo(donde, i) {
  const id = donde + ':' + _grupos[donde][i].k; _grAbierto = _grAbierto === id ? null : id;
  donde === 'pag' ? renderResumen() : renderUncategorized();
}
function aplicarGrupo(donde, i, cat) {
  const g = _grupos[donde][i]; if (!g) return;
  g.items.forEach(({ mes, m }) => { const x = state.months[mes.id] && state.months[mes.id].movements.find(y => y.id === m.id); if (x) { x.category = cat; x.tipoOk = true; delete x.autoUncertain; } });
  if (g.k) { if (!state.rules) state.rules = {}; state.rules[g.k] = cat; }
  const quedan = sortedMonths().reduce((s, m) => s + (m.movements || []).filter(x => !x.category && !x.excluded && merchKey(x) === g.k).length, 0);
  saveState(); renderAll();
  toast(`✓ ${g.items.length} en ${catCorta(cat)}${quedan ? `. Quedan ${quedan} iguales en otros meses` : ''}`);
}
function elegirGrupo(donde, i) {
  const g = _grupos[donde][i]; if (!g) return;
  openCatModal(g.items[0].m.id, g.items[0].mes.id); _modalContext.grupo = { donde, i };
}
function paginaPendientes(D) {
  const X = datosDe(D, x => !x.category), sel = selectedMonths(), ids = new Set(sel.map(m => m.id));
  const n = sel.reduce((s, m) => s + (m.movements || []).filter(x => !x.category && !x.excluded).length, 0);
  const fuera = sortedMonths().filter(m => !ids.has(m.id)).reduce((s, m) => s + (m.movements || []).filter(x => !x.category && !x.excluded).length, 0);
  return `<div class="pg-h"><h2><i class="r2-dot" style="background:var(--text-3)"></i>Sin categorizar</h2><p>${n ? `${n} ${n === 1 ? 'cargo' : 'cargos'} en ${sel.length === sortedMonths().length ? 'todos tus meses' : etiquetaPeriodo()}.` : ''} Toca el tipo y se aplica a todos los del mismo comercio en este período.</p>
      <div class="pg-v">${fmtCLP(X.tot)}</div></div>
    <div class="card r2-card">${gruposHTML('pag', sel)}</div>
    ${fuera ? `<div class="rg-note">Hay ${fuera} más en otros meses. <button class="r2-link" onclick="selectAllMonths()">Ver todos</button></div>` : ''}`;
}

/* ── Por cobrar de los meses anteriores ── */
function mesesSinDefinir(excluir) {
  const ids = new Set((excluir || []).map(m => m.id));
  return sortedMonths().filter(m => !ids.has(m.id)).reverse().map(mes => {
    const P = Object.entries(deudasDe([mes])).map(([p, d]) => ({ p, n: d.filter(x => x.pend).length, v: sumar(d, 'pend') })).filter(x => x.n && x.v > 0).sort((x, y) => y.v - x.v);
    return { mes, P, v: P.reduce((s, x) => s + x.v, 0) };
  }).filter(x => x.v > 0);
}
function paginaCobrar() {
  const M = mesesSinDefinir(), por = {};
  M.forEach(x => x.P.forEach(q => { (por[q.p] = por[q.p] || { v: 0, n: 0 }).v += q.v; por[q.p].n += q.n; }));
  const tot = M.reduce((s, x) => s + x.v, 0), G = Object.entries(por).sort((x, y) => y[1].v - x[1].v);
  const cab = `<div class="pg-h"><h2>Por cobrar</h2><p>Todos los meses que tienen cargos de otros sin marcar.</p><div class="pg-v">${fmtCLP(tot)}</div></div>`;
  if (!M.length) return cab + '<div class="card r2-card"><div class="rg-vacio">Nada pendiente. Todo lo de otros está marcado.</div></div>';
  return cab + `<div class="pg-g"><div>${tarjetaPg('Por persona', `<p class="cg-p">Si ya te pagaron todo lo antiguo, márcalo de una vez.</p>` + G.map(([p, x]) => `<div class="cb"><span>${escapeHtml(p)}<small>${x.n} ${x.n === 1 ? 'cargo' : 'cargos'}</small></span><i>${fmtCLP(x.v)}</i>
      <button class="ghost" data-p="${escapeHtml(p)}" onclick="abrirCobro(this.dataset.p,sortedMonths().map(m=>m.id))">Marcar</button></div>`).join(''))}</div>
    <div>${tarjetaPg('Mes a mes', M.map(({ mes, P }) => `<div class="cb-m">${escapeHtml(mes.label || shortMonthLabel(mes))}</div>` + P.map(x => `<div class="cb"><span>${escapeHtml(x.p)}<small>${x.n} ${x.n === 1 ? 'cargo' : 'cargos'}</small></span><i>${fmtCLP(x.v)}</i>
      <button class="ghost" data-p="${escapeHtml(x.p)}" onclick="abrirCobro(this.dataset.p,['${mes.id}'])">Marcar</button></div>`).join('')).join(''))}</div></div>`;
}

/* ============================================================
   DIVISIÓN PAREJA: una misma compra dividida distinto según el mes
   ============================================================
   Dos casos: compras en cuotas, y cobros fijos mensuales (mismo comercio y monto,
   uno por mes, 3 meses o más). Si las partes no coinciden, se PREGUNTA qué hacer.
   Cada respuesta se recuerda en state.repartoOk[clave] = { n, d, f, fecha }:
     d = 'todos' (se eligió una división f para todos los meses; f puede ser "solo
         tú", o sea, dijiste que NO se divide) · 'asi' (cada mes como está)
     n = hasta dónde se decidió: número de cuota, o año*12+mes en los fijos.
   Lo decidido no se vuelve a preguntar, y las cuotas nuevas lo respetan.
   ============================================================ */
const firmaReparto = m => m.personSplit ? Object.entries(m.personSplit).filter(([, v]) => v).sort((a, b) => a[0].localeCompare(b[0])).map(([p, v]) => p + ':' + v).join('|') : (m.person || (state.persons || [])[0]) + ':100';
function textoReparto(f) {
  const L = f.split('|').map(x => x.split(':')), yo = (state.persons || [])[0];
  if (L.length === 1) return L[0][0] === yo ? 'Solo tú' : 'Todo ' + L[0][0];
  return L.sort((a, b) => (b[0] === yo) - (a[0] === yo)).map(([p, v]) => `${p === yo ? 'Tú' : p} ${v}%`).join(' · ');
}
const deOtros = f => f.split('|').some(x => x.split(':')[0] !== (state.persons || [])[0]);

// El nombre sin lo que cambia de un mes a otro: tasa de interés, notas entre
// paréntesis que quedaron pegadas al importar, signos y espacios
const nombreBase = m => String(m.descriptionRaw || m.description || '').toUpperCase().replace(/\s*\([\s\S]*$/, '').replace(/TASA INT.*$/, '').replace(/[^A-Z0-9Ñ]+/g, ' ').trim();
const kCuota = (m, c) => ['C', m.dateOrig || m.date, nombreBase(m), c.de].join('|');
const kFijo = m => 'F|' + nombreBase(m) + '|' + m.amount;
const nMes = mes => (mes.year || 0) * 12 + (mes.monthNum || 0);

function comprasSeguidas() {
  const o = {}, F = {};
  sortedMonths().forEach(mes => (mes.movements || []).forEach(m => {
    if (m.excluded || isAdjustment(m.category) || isReversa(m)) return;
    const c = esCuotas(m), k = c ? kCuota(m, c) : kFijo(m), t = c ? o : F;
    (t[k] = t[k] || []).push(c ? { mes, m, n: c.n, de: c.de } : { mes, m, n: nMes(mes) });
  }));
  const out = [];
  Object.entries(o).forEach(([k, L]) => {
    // Dos compras iguales el mismo día: se separan por monto (la última cuota puede variar unos pesos)
    const G = [];
    L.forEach(z => { const g = G.find(q => Math.abs(q[0].m.amount - z.m.amount) <= z.de && !q.some(y => y.n === z.n)); if (g) g.push(z); else G.push([z]); });
    G.sort((p, q) => q[0].m.amount - p[0].m.amount).forEach((g, i) => out.push({ k: i ? k + '#' + i : k, L: g, cuotas: true }));
  });
  Object.entries(F).forEach(([k, L]) => { if (L.length >= 3 && new Set(L.map(x => x.n)).size === L.length) out.push({ k, L, cuotas: false }); });
  out.forEach(x => x.L.sort((p, q) => p.n - q.n));
  return out;
}
// Lo que falta decidir: desde el último n revisado (que queda como referencia)
/* Una respuesta vale mientras no cambies a mano lo que ya se había decidido.
   s = foto de cómo quedó cada mes; si ya no calza, se vuelve a preguntar. */
const fotoReparto = (x, n) => x.L.filter(z => z.n <= n).map(z => z.n + '=' + firmaReparto(z.m)).join(';');
function decision(x) {
  const d = (state.repartoOk || {})[x.k]; if (!d || !d.s) return null;
  const foto = Object.fromEntries(d.s.split(';').map(q => q.split('=')));
  return x.L.some(z => z.n <= d.n && foto[z.n] !== undefined && foto[z.n] !== firmaReparto(z.m)) ? null : d;
}
const porDecidir = x => x.L.filter(z => z.n >= ((decision(x) || {}).n || 0));
function repartosDisparejos() {
  return comprasSeguidas().filter(x => { const f = new Set(porDecidir(x).map(z => firmaReparto(z.m))); return f.size > 1 && [...f].some(deOtros); })
    .sort((a, b) => b.L[b.L.length - 1].mes.year * 12 + b.L[b.L.length - 1].mes.monthNum - a.L[a.L.length - 1].mes.year * 12 - a.L[a.L.length - 1].mes.monthNum);
}
function ponerReparto(m, f) {
  const L = f.split('|').map(x => x.split(':'));
  if (L.length === 1) { m.person = L[0][0]; m.personSplit = null; }
  else { m.personSplit = Object.fromEntries(L.map(([p, v]) => [p, +v])); m.person = L[0][0]; }
}
function recordar(x, f) {
  if (!state.repartoOk) state.repartoOk = {};
  const n = x.L[x.L.length - 1].n;
  state.repartoOk[x.k] = { n, d: f ? 'todos' : 'asi', fecha: hoyISO(), s: fotoReparto(x, n), ...(f ? { f } : {}) };
}
const nombreCompra = x => cleanMerchant(String(x.L[x.L.length - 1].m.description).replace(/\s+TASA INT.*$/i, '').replace(/\s*\([\s\S]*$/, ''));
// Cambiar de opinión: se olvida la respuesta. Si ya estaba pareja, abre la división
function cambiarDecision(k) {
  const x = comprasSeguidas().find(q => q.k === k); if (!x) return;
  delete state.repartoOk[k]; _repUlt = null; saveState(); renderAll();
  if (!repartosDisparejos().some(q => q.k === k)) { const u = x.L[x.L.length - 1]; openSplitModal(u.mes.id, u.m.id); }
  else window.scrollTo(0, 0);
}
const nombreDe = z => `${z.de ? `${z.n}/${z.de} · ` : ''}${nombreMes(z.mes)}`;

// Meses seguidos con la misma división van en una sola fila
function tramos(L) {
  const T = [];
  L.forEach(z => { const f = firmaReparto(z.m), pago = !!z.m.cobro, u = T[T.length - 1]; if (u && u.f === f && u.pago === pago) u.z.push(z); else T.push({ f, pago, z: [z] }); });
  return T.map(({ f, pago, z }) => { const p = z[0], u = z[z.length - 1], uno = z.length === 1;
    const cuando = uno ? nombreDe(p) : `${p.de ? `${p.n} a ${u.n} de ${p.de} · ` : ''}${nombreMes(p.mes)} a ${nombreMes(u.mes)}`;
    const cuerpo = `<span>${escapeHtml(cuando)}</span><b class="${deOtros(f) ? 'rp-o' : ''}">${escapeHtml(textoReparto(f))}${pago ? ' · pagado' : ''}</b>`;
    return uno ? `<button class="rp" onclick="openMovDetail('${p.mes.id}','${p.m.id}')">${cuerpo}</button>` : `<div class="rp">${cuerpo}</div>`; }).join('');
}

/* ── Página: todas las que están disparejas ── */
let _repLista = [], _repUlt = null;
function paginaRepartos() {
  _repLista = repartosDisparejos();
  const listo = _repUlt ? `<div class="cob-lote" style="margin:0 0 14px"><span><b>✓ ${escapeHtml(_repUlt.t)}</b></span><button class="r2-link" onclick="deshacerReparto()">Deshacer</button></div>` : '';
  const T = comprasSeguidas(), nc = T.filter(x => x.cuotas).length, nf = T.length - nc, dec = T.filter(decision).sort((p, q) => (decision(q).fecha || '').localeCompare(decision(p).fecha || ''));
  const decididas = dec.length ? `<div class="card r2-card"><div class="card-h"><div class="card-title">Lo que ya decidiste</div></div>${dec.map(x => { const d = decision(x);
    return `<div class="cb"><span>${escapeHtml(nombreCompra(x))}<small>${d.d === 'asi' ? 'Cada mes como está' : deOtros(d.f) ? escapeHtml(textoReparto(d.f)) : 'No se divide'} · ${fmtDia(d.fecha)}</small></span><button class="ghost" data-k="${escapeHtml(x.k)}" onclick="cambiarDecision(this.dataset.k)">Cambiar</button></div>`; }).join('')}</div>` : '';
  return `<div class="pg-h"><h2>Divisiones</h2><p>Revisé ${nc} compras en cuotas y ${nf} cobros que se repiten cada mes. ${_repLista.length
      ? `<b>${_repLista.length} no ${_repLista.length === 1 ? 'está dividida' : 'están divididas'} igual todos los meses.</b> Elige cómo va cada una y lo recuerdo. Lo que ya marcaste como pagado no cambia.` : ''}</p></div>${listo}` +
    (_repLista.length ? '' : '<div class="card r2-card"><div class="rg-vacio">Todo parejo. No hay nada que preguntarte.</div></div>') +
    _repLista.map((x, i) => {
      const u = x.L[x.L.length - 1], L = porDecidir(x), F = [...new Set(L.map(z => firmaReparto(z.m)).concat((state.persons || [])[0] + ':100'))].sort((a, b) => deOtros(b) - deOtros(a));
      return `<div class="card r2-card"><div class="card-h"><div class="card-title">${escapeHtml(nombreCompra(x))}</div><div class="card-sub">${x.cuotas ? `${u.de} cuotas` : 'cada mes'} · ${fmtCLP(u.m.amount)}</div></div>
        ${u.m.comment ? `<p class="cg-p">${escapeHtml(u.m.comment)}</p>` : ''}
        <div class="rp-l">${tramos(L)}</div>
        <div class="rp-q">¿Cómo va en ${L.length === 2 ? 'los dos meses' : `los ${L.length} meses`}?</div>
        ${F.map((f, j) => { const otros = L.filter(z => !z.m.cobro).reduce((s, z) => s + z.m.amount, 0) * f.split('|').map(q => q.split(':')).filter(q => q[0] !== (state.persons || [])[0]).reduce((s, q) => s + +q[1], 0) / 100;
          return `<button class="rp-b" data-f="${escapeHtml(f)}" onclick="resolverReparto(${i},this.dataset.f)"><b>${deOtros(f) ? escapeHtml(textoReparto(f)) : 'No se divide'}</b><small>${otros ? `Te deben ${fmtCLP(otros)} por ${L.length === 1 ? 'este mes' : 'estos meses'}` : 'Lo pagas todo tú'}</small></button>`; }).join('')}
        <button class="rp-b rp-x" onclick="resolverReparto(${i},null)"><b>Está bien así</b><small>Cada mes queda como está${x.cuotas && u.n >= u.de ? '' : '. Los que vengan siguen como el último'}</small></button></div>`;
    }).join('') + decididas;
}
function resolverReparto(i, f) {
  const x = _repLista[i]; if (!x) return;
  const antes = [], ok = (state.repartoOk || {})[x.k];
  if (f) porDecidir(x).forEach(z => {
    if (z.m.cobro || firmaReparto(z.m) === f) return;
    antes.push({ mes: z.mes.id, id: z.m.id, f: firmaReparto(z.m) }); ponerReparto(z.m, f);
  });
  recordar(x, f);
  const n = nombreCompra(x);
  _repUlt = { k: x.k, ok, antes, t: f ? `${n}: ${deOtros(f) ? textoReparto(f) : 'no se divide'}, ${antes.length} ${antes.length === 1 ? 'mes cambiado' : 'meses cambiados'}` : `${n} queda como está` };
  saveState(); renderAll(); window.scrollTo(0, 0);
}
function deshacerReparto() {
  const u = _repUlt; if (!u) return;
  u.antes.forEach(z => { const m = state.months[z.mes] && state.months[z.mes].movements.find(q => q.id === z.id); if (m) ponerReparto(m, z.f); });
  if (u.ok === undefined) delete state.repartoOk[u.k]; else state.repartoOk[u.k] = u.ok;
  _repUlt = null; saveState(); renderAll();
}

/* ── Pregunta al momento: recién cambiaste quién paga una cuota ── */
let _repPreg = null;
function preguntarReparto(movId) {
  const x = comprasSeguidas().find(q => q.L.some(z => z.m.id === movId)); if (!x) return;
  const yo = x.L.find(z => z.m.id === movId), f = firmaReparto(yo.m), L = x.L.filter(z => z !== yo && firmaReparto(z.m) !== f);
  if (!L.length || decision(x)) return;   // ya respondiste por esta compra
  _repPreg = { x, f, L };
  document.getElementById('repTit').textContent = x.cuotas ? `Es una compra en ${yo.de} cuotas` : 'Este cobro se repite cada mes';
  document.getElementById('repBody').innerHTML = `<p class="cg-p">${escapeHtml(nombreDe(yo))} quedó en <b>${escapeHtml(textoReparto(f))}</b>. ¿Los otros meses también?</p><div class="cob-list">` +
    L.map((z, i) => `<label class="cob-it"><input type="checkbox" data-i="${i}" ${z.m.cobro ? 'disabled' : x.cuotas ? 'checked' : ''}><span>${escapeHtml(nombreDe(z))}</span><small>${z.m.cobro ? 'ya pagado' : 'ahora: ' + escapeHtml(textoReparto(firmaReparto(z.m)))}</small></label>`).join('') + '</div>';
  document.getElementById('repModal').classList.add('visible');
}
function responderReparto(si) {
  const p = _repPreg; _repPreg = null; closeModal('repModal'); if (!p) return;
  let n = 0;
  if (si) document.querySelectorAll('#repBody input:checked').forEach(c => { ponerReparto(p.L[+c.dataset.i].m, p.f); n++; });
  recordar(p.x, si && n === p.L.length ? p.f : null);
  saveState(); renderAll();
  toast(n ? `✓ ${n} ${n === 1 ? 'mes más queda' : 'meses más quedan'} en ${textoReparto(p.f)}` : 'Solo cambió ese mes');
}

// Al cargar una cartola, la compra que ya venía dividida sigue igual que su último mes
function heredarReparto(nuevo) {
  const prev = comprasSeguidas(), hechos = [], mesN = nMes(nuevo);
  (nuevo.movements || []).forEach(m => {
    if (m.excluded || isAdjustment(m.category)) return;
    const c = esCuotas(m), k = c ? kCuota(m, c) : kFijo(m);
    const x = prev.find(q => (q.k === k || q.k.startsWith(k + '#')) && (!c || Math.abs(q.L[0].m.amount - m.amount) <= c.de)); if (!x) return;
    // Es la misma compra: el tipo es el de la cuota anterior, aunque el comercio venda de todo
    const ant = c && x.L.filter(z => z.n < c.n && z.m.category && !z.m.autoUncertain).pop();
    if (ant) { m.category = ant.m.category; delete m.autoUncertain; }
    const com = c && !m.comment && x.L.filter(z => z.n < c.n && z.m.comment).pop();
    if (com) m.comment = com.m.comment;
    const dec = decision(x);
    if (dec && dec.d === 'todos') { if (firmaReparto(m) !== dec.f) { ponerReparto(m, dec.f); if (deOtros(dec.f)) hechos.push(cleanMerchant(m.description)); } return; }
    const L = porDecidir(x).filter(z => z.n < (c ? c.n : mesN)), f = L.length ? firmaReparto(L[L.length - 1].m) : '';
    if (!f || (!deOtros(f) && !dec) || new Set(L.map(z => firmaReparto(z.m))).size > 1 || firmaReparto(m) === f) return;
    ponerReparto(m, f); if (deOtros(f)) hechos.push(cleanMerchant(m.description));
  });
  return hechos;
}

/* ============================================================
   PRÉSTAMOS: plata que prestaste o te prestaron, fuera de la tarjeta
   ============================================================
   Vive en state.prestamos (documento principal, sin regla nueva):
     { id, dir: 'di'|'debo', persona, monto, fecha, motivo,
       abonos: [{ id, monto, fecha }], perdon?: { monto, fecha } }
   No toca los gastos ni el Resumen. Lo que otros te deben por cargos de la
   tarjeta es otra cosa: está en "Por cobrar".
   ============================================================ */
let _preNuevoDir = 'di', _preAbId = null, _preAbierto = null, _preVerListos = false;
const PRE = () => state.prestamos || [];
const prePorId = id => PRE().find(p => p.id === id);
const preAbonado = p => (p.abonos || []).reduce((s, x) => s + x.monto, 0);
const prePend = p => Math.max(0, p.monto - preAbonado(p) - (p.perdon ? p.perdon.monto : 0));
const leerMonto = id => Number(document.getElementById(id).value.replace(/\D/g, '')) || 0;
function fmtInput(el) { const n = el.value.replace(/\D/g, ''); el.value = n ? Number(n).toLocaleString('es-CL') : ''; }
function haceDias(iso) {
  const d = Math.round((new Date(hoyISO() + 'T12:00:00') - new Date(iso + 'T12:00:00')) / 86400000);
  return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : d < 60 ? `hace ${d} días` : `hace ${Math.round(d / 30)} meses`;
}
function preGuardar() { saveState(); renderPrestamos(); }

function renderPrestamos() {
  const L = document.getElementById('preLista'); if (!L) return;
  const viv = PRE().filter(p => prePend(p) > 0), listos = PRE().filter(p => prePend(p) === 0);
  const suma = dir => viv.filter(p => p.dir === dir).reduce((s, p) => s + prePend(p), 0);
  const gente = dir => new Set(viv.filter(p => p.dir === dir).map(p => sinTilde(p.persona))).size;
  const te = suma('di'), debo = suma('debo'), caja = (t, v, s, c) => `<div class="${c}"><b>${t}</b><strong>${v}</strong><small>${s}</small></div>`;
  document.getElementById('preStats').innerHTML = !PRE().length ? '' :
    caja('TE DEBEN', fmtCLP(te), te ? `${gente('di')} ${gente('di') === 1 ? 'persona' : 'personas'}` : 'nadie', 'p') +
    (PRE().some(p => p.dir === 'debo') ? caja('DEBES', fmtCLP(debo), debo ? `a ${gente('debo')} ${gente('debo') === 1 ? 'persona' : 'personas'}` : 'nada', '')
      : caja('YA TE DEVOLVIERON', fmtCLP(PRE().reduce((s, p) => s + preAbonado(p), 0)), 'en total', ''));

  if (!listos.length) _preVerListos = false;
  document.getElementById('preTit').textContent = _preVerListos ? 'Saldados' : 'Pendientes';
  const ult = p => (p.abonos || []).reduce((s, x) => x.fecha > s ? x.fecha : s, '');
  const ver = (_preVerListos ? listos : viv).slice().sort((x, y) => (x.fecha || '').localeCompare(y.fecha || ''));
  L.innerHTML = (ver.map(p => {
    const pend = prePend(p), ab = preAbonado(p), u = ult(p);
    return `<div class="pre"><button class="pre-b" onclick="abrirPrestamo('${p.id}')">
        <span class="pre-n">${escapeHtml(p.persona)}${p.motivo ? `<small>${escapeHtml(p.motivo)}</small>` : ''}</span>
        <span class="pre-v">${pend ? fmtCLP(pend) : '<i class="cob-ok">✓ Saldado</i>'}</span>
        <span class="tc-bar"><i style="width:${Math.min(100, ab / p.monto * 100).toFixed(1)}%;background:var(--green)"></i></span>
        <span class="pre-s">${p.dir === 'debo' ? 'Le debes. Te prestó' : 'Prestaste'} ${fmtCLP(p.monto)} ${haceDias(p.fecha)}${
          pend ? (u ? ` · último abono ${haceDias(u)}` : ' · sin abonos') : p.perdon ? ` · perdonado ${fmtCLP(p.perdon.monto)}` : ''}</span></button>
      ${pend ? `<button class="ghost pre-ab" onclick="abrirAbono('${p.id}')">Abono</button>` : ''}</div>`;
  }).join('') || `<div class="rg-vacio">${PRE().length ? 'Todo saldado.' : 'Cuando prestes plata, anótalo acá al tiro: quién y cuánto. Después vas sumando los abonos hasta recuperarla.'}</div>`) +
    (listos.length ? `<div class="rg-pie"><button class="r2-link" onclick="_preVerListos=!_preVerListos;renderPrestamos()">${
      _preVerListos ? '‹ Volver a pendientes' : `Ver ${listos.length} ${listos.length === 1 ? 'saldado' : 'saldados'}`}</button></div>` : '');

  const tarjeta = Object.values(deudasDe(sortedMonths())).reduce((s, D) => s + Math.max(0, sumar(D, 'pend')), 0);
  document.getElementById('preTarjeta').innerHTML = tarjeta
    ? `Aparte, hay ${fmtCLP(tarjeta)} por cobrar de cargos de la tarjeta. <button class="r2-link" onclick="irPagina({t:'cobrar'})">Ver</button>` : '';
}

/* ── Nuevo ── */
function nuevoPrestamo() {
  ['preQuien', 'preMonto', 'preMotivo'].forEach(id => { document.getElementById(id).value = ''; });
  document.getElementById('preFecha').value = hoyISO();
  preDir('di');
  const yo = (state.persons || [])[0], vistos = new Set(), gente = [];
  PRE().slice().reverse().map(p => p.persona).concat((state.persons || []).filter(p => p !== yo && p !== 'OTROS'))
    .forEach(p => { const k = sinTilde(p); if (!vistos.has(k)) { vistos.add(k); gente.push(p); } });
  document.getElementById('preChips').innerHTML = gente.slice(0, 6).map(p => `<button data-t="${escapeHtml(p)}" onclick="document.getElementById('preQuien').value=this.dataset.t">${escapeHtml(p)}</button>`).join('');
  document.getElementById('preModal').classList.add('visible');
  setTimeout(() => document.getElementById('preQuien').focus(), 150);
}
function preDir(d) {
  _preNuevoDir = d;
  document.querySelectorAll('#preDir button').forEach(b => { const on = b.dataset.d === d; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  document.getElementById('preQuienL').textContent = d === 'di' ? 'A quién' : 'Quién te prestó';
}
function guardarPrestamo() {
  const persona = document.getElementById('preQuien').value.trim(), monto = leerMonto('preMonto');
  if (!persona) return toast('Falta la persona');
  if (!monto) return toast('Pon el monto');
  if (!Array.isArray(state.prestamos)) state.prestamos = [];
  state.prestamos.push({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), dir: _preNuevoDir, persona, monto,
    fecha: document.getElementById('preFecha').value || hoyISO(), motivo: document.getElementById('preMotivo').value.trim(), abonos: [] });
  closeModal('preModal'); _preVerListos = false; preGuardar();
  toast(_preNuevoDir === 'di' ? `✓ ${persona} te debe ${fmtCLP(monto)}` : `✓ Le debes ${fmtCLP(monto)} a ${persona}`);
}

/* ── Abono ── */
function abrirAbono(id) {
  const p = prePorId(id); if (!p) return;
  _preAbId = id;
  document.getElementById('abTit').textContent = p.dir === 'debo' ? `Abono a ${p.persona}` : `Abono de ${p.persona}`;
  document.getElementById('abMonto').value = '';
  document.getElementById('abFecha').value = hoyISO();
  const pend = prePend(p);
  document.getElementById('abChips').innerHTML = `<button onclick="abPoner(${pend})">Todo, ${fmtCLP(pend)}</button><button onclick="abPoner(${Math.round(pend / 2)})">La mitad, ${fmtCLP(Math.round(pend / 2))}</button>`;
  abPintar();
  document.getElementById('abModal').classList.add('visible');
  setTimeout(() => document.getElementById('abMonto').focus(), 150);
}
function abPoner(n) { document.getElementById('abMonto').value = n.toLocaleString('es-CL'); abPintar(); }
function abPintar() {
  const p = prePorId(_preAbId); if (!p) return;
  const v = leerMonto('abMonto'), pend = prePend(p), n = document.getElementById('abNota');
  n.className = 'cob-nota ' + (v > pend ? 'mal' : v === pend ? 'ok' : '');
  n.textContent = !v ? `Faltan ${fmtCLP(pend)}.` : v > pend ? `Es más de lo que falta (${fmtCLP(pend)}).` : v === pend ? 'Con esto queda saldado.' : `Después de esto faltan ${fmtCLP(pend - v)}.`;
  document.getElementById('abGuardar').disabled = !v || v > pend;
}
function guardarAbono() {
  const p = prePorId(_preAbId), v = leerMonto('abMonto');
  if (!p || !v || v > prePend(p)) return;
  (p.abonos = p.abonos || []).push({ id: 'a' + Date.now().toString(36), monto: v, fecha: document.getElementById('abFecha').value || hoyISO() });
  closeModal('abModal'); preGuardar();
  if (_preAbierto === p.id) abrirPrestamo(p.id);
  toast(prePend(p) ? `✓ Abono de ${fmtCLP(v)}. Faltan ${fmtCLP(prePend(p))}` : `✓ ${p.persona}: saldado`);
}

/* ── Ficha ── */
function abrirPrestamo(id) {
  const p = prePorId(id); if (!p) return;
  _preAbierto = id;
  const pend = prePend(p), ab = (p.abonos || []).slice().sort((x, y) => (y.fecha || '').localeCompare(x.fecha || ''));
  const campo = (k, l, val, extra) => `<div class="md-row"><label for="pe_${k}">${l}</label><input class="md-date" id="pe_${k}" value="${escapeHtml(val)}" ${extra || ''} autocomplete="off" onchange="editarPrestamo('${id}','${k}',this)"></div>`;
  document.getElementById('preDetBody').innerHTML = `<div class="md-h"><div><div class="md-c">${escapeHtml(p.persona)}</div>
      <div class="md-m">${p.dir === 'debo' ? 'Le debes' : 'Te debe'}</div></div><div class="md-a">${fmtCLP(pend)}</div></div>
    ${pend ? `<button class="primary cob-btn" style="margin-bottom:14px" onclick="abrirAbono('${id}')">Anotar abono</button>` : ''}
    ${campo('persona', 'Persona', p.persona)}${campo('monto', 'Monto', Number(p.monto).toLocaleString('es-CL'), 'inputmode="numeric"')}
    ${campo('motivo', 'Motivo', p.motivo || '', 'placeholder="Opcional"')}${campo('fecha', 'Fecha', p.fecha || '', 'type="date"')}
    <div class="md-bt" style="margin:18px 0 2px">Abonos</div>
    ${ab.map(x => `<div class="r2-row pre-a"><span><em>${fmtDia(x.fecha)}</em></span><span class="r2-axa">${fmtCLP(x.monto)}</span><button class="r2-link" onclick="borrarAbono('${id}','${x.id}')">Quitar</button></div>`).join('') || '<div class="r2-axd">Ninguno todavía.</div>'}
    ${p.perdon ? `<div class="r2-row pre-a"><span><em>${fmtDia(p.perdon.fecha)}</em>${p.dir === 'debo' ? 'Te perdonaron' : 'Perdonaste'}</span><span class="r2-axa">${fmtCLP(p.perdon.monto)}</span><button class="r2-link" onclick="perdonarPrestamo('${id}')">Quitar</button></div>` : ''}
    ${pend ? `<button class="ghost cob-btn" onclick="perdonarPrestamo('${id}')">${p.dir === 'debo' ? 'Cerrar, me perdonaron' : 'Cerrar y perdonar'} ${fmtCLP(pend)}</button>` : ''}
    <div class="modal-actions"><button class="danger ghost" onclick="borrarPrestamo('${id}')">Borrar</button><button class="primary" onclick="cerrarPrestamo()">Cerrar</button></div>`;
  document.getElementById('preDetModal').classList.add('visible');
}
function cerrarPrestamo() { closeModal('preDetModal'); _preAbierto = null; }
function editarPrestamo(id, k, el) {
  const p = prePorId(id); if (!p) return;
  const v = k === 'monto' ? Number(el.value.replace(/\D/g, '')) || 0 : el.value.trim();
  const volver = () => { el.value = k === 'monto' ? Number(p.monto).toLocaleString('es-CL') : p[k] || ''; };
  if (!v && k !== 'motivo') return volver();
  if (k === 'monto' && v < p.monto - prePend(p)) { volver(); return toast(`Ya hay ${fmtCLP(p.monto - prePend(p))} abonados`); }
  if (v === p[k]) return;
  p[k] = v; preGuardar();
  if (k !== 'fecha') abrirPrestamo(id);   // con la fecha no se redibuja: cerraría el selector del iPhone
}
function borrarAbono(id, aid) {
  const p = prePorId(id); if (!p || !confirm('¿Quitar este abono?')) return;
  p.abonos = (p.abonos || []).filter(x => x.id !== aid); preGuardar(); abrirPrestamo(id);
}
function perdonarPrestamo(id) {
  const p = prePorId(id); if (!p) return;
  if (p.perdon) delete p.perdon;
  else {
    const pend = prePend(p);
    if (!confirm(p.dir === 'debo' ? `¿Cerrar este préstamo? Quedan perdonados los ${fmtCLP(pend)} que debías.` : `¿Cerrar este préstamo y perdonar los ${fmtCLP(pend)} que faltan?`)) return;
    p.perdon = { monto: pend, fecha: hoyISO() };
  }
  preGuardar(); abrirPrestamo(id);
}
function borrarPrestamo(id) {
  if (!confirm('¿Borrar este préstamo y sus abonos?')) return;
  state.prestamos = PRE().filter(p => p.id !== id); cerrarPrestamo(); preGuardar();
}

/* ============================================================
   THEME
   ============================================================ */
/* ============================================================
   TOAST + DRAG&DROP + TABS + INIT
   ============================================================ */
let toastTimer;
function toast(msg, deshacer) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  if (deshacer) {
    const b = document.createElement('button');
    b.className = 'r2-link'; b.textContent = 'Deshacer';
    b.onclick = () => { t.classList.remove('show'); deshacer(); };
    t.appendChild(b);
  }
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), deshacer ? 7000 : 3500);
}

document.body.addEventListener('dragover', (e) => { e.preventDefault(); });
document.body.addEventListener('drop', (e) => {
  e.preventDefault();
  const files = Array.from(e.dataTransfer.files).filter(f => /\.(xls|xlsx|pdf)$/i.test(f.name));
  if (!files.length) return;
  const dt = new DataTransfer();
  files.forEach(f => dt.items.add(f));
  document.getElementById('fileInput').files = dt.files;
  handleFileLoad({ target: { files: dt.files, value: '' } });
});

document.querySelectorAll('.tab').forEach(t => {
  t.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    document.getElementById('tab-' + t.dataset.tab).classList.add('active');
    syncBottomNav(t.dataset.tab);
  });
});

function switchTab(tabId) {
  // Tocar "Resumen" estando en una de sus páginas vuelve a la portada
  if (tabId === 'resumen' && _pag && document.getElementById('tab-resumen').classList.contains('active')) { _homeY = 0; irPortada(); }
  document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(x => x.classList.remove('active'));
  const tabEl = document.querySelector(`.tab[data-tab="${tabId}"]`);
  if (tabEl) tabEl.classList.add('active');
  const content = document.getElementById('tab-' + tabId);
  if (content) content.classList.add('active');
  syncBottomNav(tabId);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function syncBottomNav(tabId) {
  // En el celular, Ahorro vive dentro de "Más"
  document.querySelectorAll('.bottom-nav-item').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === (tabId === 'savings' ? '_actions' : tabId));
  });
}

function toggleMobileActions() {
  const sheet = document.getElementById('mobileActionsSheet');
  const overlay = document.getElementById('mobileActionsOverlay');
  const open = sheet.style.display !== 'none';
  sheet.style.display = open ? 'none' : 'block';
  overlay.style.display = open ? 'none' : 'block';
}

// Sincronizar badge de "Sin cat" en bottom nav
function syncNavBadge() {
  const srcBadge = document.getElementById('uncatBadge');
  const navBadge = document.getElementById('navBadge');
  if (!navBadge) return;
  const count = srcBadge?.textContent || '';
  const visible = srcBadge?.style.display !== 'none' && count;
  navBadge.style.display = visible ? 'flex' : 'none';
  navBadge.textContent = count;
}

// Observar cambios en uncatBadge con MutationObserver
const _badgeObserver = new MutationObserver(syncNavBadge);
document.addEventListener('DOMContentLoaded', () => {
  const badge = document.getElementById('uncatBadge');
  if (badge) _badgeObserver.observe(badge, { attributes: true, childList: true, characterData: true, subtree: true });
  syncNavBadge();
});


document.querySelectorAll('.modal-backdrop').forEach(m => {
  m.addEventListener('click', (e) => {
    if (e.target === m) m.classList.remove('visible');
  });
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('visible'));
  }
});

function setTheme(theme) {
  document.body.setAttribute('data-theme', theme);
  const icon = document.getElementById('themeIcon');
  const iconM = document.getElementById('themeIconMobile');
  if (theme === 'light') {
    if (icon) icon.innerHTML = '<path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 5a7 7 0 1 0 0 14A7 7 0 0 0 12 5z"/>';
    if (iconM) iconM.innerHTML = '<path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 5a7 7 0 1 0 0 14A7 7 0 0 0 12 5z"/>';
  } else {
    if (icon) icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    if (iconM) iconM.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  }
}

function toggleTheme() {
  const current = document.body.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  setTheme(next);
  state.theme = next;
  saveState();
}

// Init theme inmediato (antes de login)
setTheme('dark');
