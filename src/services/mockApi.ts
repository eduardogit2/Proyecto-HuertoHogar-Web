import type { PublicacionBlog, ComentarioBlog } from '../types';

const BLOG_KEY = 'publicacionesBlog';
const BLOG_COMMENTS_KEY = 'comentariosBlog';

const publicacionesIniciales: PublicacionBlog[] = [
  { 
    id: 1, 
    titulo: "5 Prácticas Sostenibles para tu Huerto", 
    imagen: "img/blog-sostenibilidad.jpg", 
    fecha: "2025-06-20", 
    categoria: "Sostenibilidad", 
    contenido: `
      <p>Crear un huerto es un acto de conexión con la naturaleza, pero hacerlo de manera sostenible es un compromiso con el futuro del planeta. Aquí te dejamos 5 prácticas esenciales para lograrlo:</p>
      
      <h4>1. Haz tu propio compost</h4>
      <p>El compostaje es una forma fantástica de reciclar residuos orgánicos de tu cocina y jardín. En lugar de tirar cáscaras de frutas, verduras y restos de café, conviértelos en abono rico en nutrientes para tus plantas. Esto reduce la basura y mejora la estructura del suelo.</p>
      
      <h4>2. Recoge agua de lluvia</h4>
      <p>Instalar un sistema sencillo de recolección de agua de lluvia te permitirá regar tus plantas sin gastar agua potable. Puedes usar barriles conectados a los canalones de tu techo. Es agua libre de cloro y a temperatura ambiente, ¡a tus plantas les encantará!</p>
      
      <h4>3. Cultiva especies nativas</h4>
      <p>Las plantas nativas están adaptadas al clima y suelo de tu región, por lo que requieren menos agua y cuidados. Además, atraen a polinizadores locales como abejas y mariposas, fomentando la biodiversidad en tu jardín.</p>
      
      <h4>4. Controla las plagas de forma natural</h4>
      <p>Olvídate de los pesticidas agresivos. Fomenta la presencia de insectos benéficos como las mariquitas, que se comen a los pulgones. También puedes usar remedios caseros como jabón potásico o aceite de neem para mantener a raya las plagas sin dañar el ecosistema.</p>
      
      <h4>5. Rota tus cultivos</h4>
      <p>No plantes la misma especie en el mismo lugar temporada tras temporada. La rotación de cultivos evita que el suelo se agote de nutrientes específicos y rompe el ciclo de vida de plagas y enfermedades que atacan a ciertas familias de plantas.</p>
      
      <p>¡Un huerto sostenible es un huerto feliz, productivo y respetuoso con el medio ambiente!</p>
    ` 
  },
  { 
    id: 2, 
    titulo: "Receta: Ensalada de Quínoa y Pimientos", 
    imagen: "img/blog-recetas.jpg", 
    fecha: "2025-06-18", 
    categoria: "Recetas", 
    contenido: `
      <p>¿Buscas una comida fresca, nutritiva y llena de sabor? Esta ensalada de quínoa es perfecta para un almuerzo ligero o como acompañamiento. Es rica en proteínas, fibra y vitaminas.</p>
      
      <h3>Ingredientes:</h3>
      <ul>
        <li>1 taza de quínoa (bien lavada)</li>
        <li>2 tazas de agua o caldo de verduras</li>
        <li>1 pimiento rojo picado en cubitos</li>
        <li>1 pimiento amarillo picado en cubitos</li>
        <li>1 pepino mediano, sin semillas y picado</li>
        <li>1/4 de taza de cilantro fresco picado</li>
        <li>Jugo de 2 limones</li>
        <li>3 cucharadas de aceite de oliva virgen extra</li>
        <li>Sal y pimienta al gusto</li>
      </ul>
      
      <h3>Preparación:</h3>
      <ol>
        <li>Enjuaga bien la quínoa bajo el grifo hasta que el agua salga clara para eliminar la saponina (que da sabor amargo).</li>
        <li>En una olla, coloca la quínoa y el agua. Lleva a ebullición, baja el fuego, tapa y cocina por unos 15 minutos o hasta que el agua se absorba y la quínoa esté tierna. Deja enfriar.</li>
        <li>En un tazón grande, mezcla la quínoa fría con los pimientos, el pepino y el cilantro.</li>
        <li>En un frasco pequeño, agita el jugo de limón, el aceite, la sal y la pimienta hasta emulsionar.</li>
        <li>Vierte el aderezo sobre la ensalada y mezcla bien.</li>
        <li>Deja reposar en el refrigerador por al menos 30 minutos antes de servir para que los sabores se integren.</li>
      </ol>
      
      <p>¡Disfruta de una comida deliciosa, colorida y saludable!</p>
    ` 
  },
  { 
    id: 3, 
    titulo: "Nuestra Huella de Carbono", 
    imagen: "img/blog-huella.jpg", 
    fecha: "2025-06-15", 
    categoria: "Sostenibilidad", 
    contenido: `
      <p>En <strong>HuertoHogar</strong>, estamos comprometidos no solo con tu salud, sino con la salud del planeta. Sabemos que cada actividad humana tiene un impacto, y trabajamos día a día para minimizar el nuestro.</p>
      
      <h4>Apoyamos a proveedores locales</h4>
      <p>Al trabajar con agricultores locales, reducimos drásticamente las distancias que recorren nuestros alimentos ("kilómetros de alimentos"). Esto significa menos emisiones de CO2 por transporte y productos más frescos para ti.</p>
      
      <h4>Usamos empaques biodegradables</h4>
      <p>Hemos eliminado por completo el uso de bolsas plásticas de un solo uso. Nuestros envíos se realizan en cajas de cartón reciclado y utilizamos materiales compostables para proteger los productos delicados.</p>
      
      <h4>Optimizamos los sistemas de reparto</h4>
      <p>Nuestro equipo de logística utiliza software de optimización de rutas para asegurar que nuestros vehículos recorran la menor distancia posible en cada entrega, ahorrando combustible y reduciendo la contaminación urbana.</p>
      
      <p>Creemos que la transparencia es clave. Por eso, seguimos midiendo y buscando formas de mejorar nuestros procesos para ser una empresa Carbono Neutral en el futuro cercano.</p>
    ` 
  },
  { 
    id: 4, 
    titulo: "Apoyando a Productores Locales", 
    imagen: "img/blog-comunidad.jpg", 
    fecha: "2025-06-10", 
    categoria: "Comunidad", 
    contenido: `
      <p>En <strong>HuertoHogar</strong>, creemos en el poder de la comunidad. Detrás de cada manzana, lechuga o frasco de miel que llega a tu mesa, hay una familia y una historia de esfuerzo.</p>
      
      <p>Trabajamos de la mano con pequeños agricultores y cooperativas de las regiones del Maule, Valparaíso y Biobío. Les garantizamos precios justos por su trabajo, permitiéndoles invertir en sus tierras y mantener prácticas agrícolas tradicionales y respetuosas con el entorno.</p>
      
      <p>Al eliminar intermediarios innecesarios, logramos que:</p>
      <ul>
        <li>El productor reciba un pago digno.</li>
        <li>Tú obtengas productos frescos cosechados hace pocas horas.</li>
        <li>Se fortalezca la economía local y rural.</li>
      </ul>
      
      <p>Cada compra que haces tiene un impacto real en la vida de estas personas. Gracias por ser parte de esta cadena de valor justa y solidaria.</p>
    ` 
  },
  { 
    id: 5, 
    titulo: "Cómo Cultivar un Huerto Urbano", 
    imagen: "img/blog-huerto-urbano.jpg", 
    fecha: "2025-06-05", 
    categoria: "Sostenibilidad", 
    contenido: `
      <p>¿Sueñas con cultivar tus propias verduras y hierbas pero vives en un departamento? ¡No te preocupes! No necesitas una hectárea de tierra para empezar. Los huertos urbanos son una tendencia que llegó para quedarse.</p>
      
      <h4>Consejos clave para empezar:</h4>
      <ul>
        <li><strong>Elige el lugar adecuado:</strong> Busca la ventana o balcón con más luz solar. La mayoría de las hortalizas necesitan al menos 6 horas de sol directo.</li>
        <li><strong>Macetas y drenaje:</strong> Asegúrate de que tus macetas tengan agujeros en la base. Las raíces podridas son la causa #1 de muerte en plantas de interior.</li>
        <li><strong>Comienza con lo fácil:</strong> Hierbas como la menta, albahaca y ciboulette son muy resistentes. Las lechugas y espinacas también crecen rápido y ocupan poco espacio.</li>
        <li><strong>Riego constante pero moderado:</strong> En macetas, la tierra se seca más rápido que en el suelo, pero el exceso de agua tampoco tiene a dónde ir. Toca la tierra antes de regar.</li>
      </ul>
      
      <p>El proceso de ver crecer tu comida es una recompensa en sí misma, además de terapéutico y educativo para los niños. ¡Anímate a ensuciarte las manos!</p>
    ` 
  },
  { 
    id: 6, 
    titulo: "Batido Verde Desintoxicante", 
    imagen: "img/blog-batido-verde.jpg", 
    fecha: "2025-05-30", 
    categoria: "Recetas", 
    contenido: `
      <p>¿Te sientes con poca energía o simplemente quieres empezar el día con una bomba de vitaminas? Este batido verde es delicioso, refrescante y te ayudará a limpiar tu organismo.</p>
      
      <h3>Ingredientes:</h3>
      <ul>
        <li>1 taza de espinacas frescas (lavadas)</li>
        <li>1/2 pepino (con piel si es orgánico)</li>
        <li>1 manzana verde (para un toque dulce y ácido)</li>
        <li>Jugo de 1/2 limón</li>
        <li>1 trocito de jengibre fresco (aprox. 1 cm)</li>
        <li>1 taza de agua de coco o agua filtrada</li>
        <li>Hielo al gusto</li>
      </ul>
      
      <h3>Preparación:</h3>
      <p>Simplemente coloca todos los ingredientes sólidos en la licuadora. Añade el líquido y procesa a alta velocidad hasta obtener una mezcla suave y homogénea. Si lo prefieres más frío, añade el hielo al final y tritura un poco más.</p>
      
      <p>Este batido es rico en fibra, antioxidantes y propiedades antiinflamatorias gracias al jengibre. ¡Sirve de inmediato y a disfrutar!</p>
    ` 
  }
];

const comentariosIniciales: Record<string, ComentarioBlog[]> = {
  '1': [{ usuario: "Ana", texto: "¡Muy buenos consejos! Empezaré a hacer mi propio compost." }, { usuario: "Carlos", texto: "La rotación de cultivos es clave, ¡gracias!" }],
  '4': [{ usuario: "Pedro", texto: "Es genial saber que apoyan a los pequeños productores." }, { usuario: "María", texto: "Me encanta este tipo de iniciativas." }],
  '5': [{ usuario: "Javier", texto: "Excelente guía, justo lo que necesitaba para mi balcón." }]
};

const regionesYComunas = {
    "Región de Arica y Parinacota": ["Arica", "Camarones", "Putre", "General Lagos"],
    "Región de Tarapacá": ["Iquique", "Alto Hospicio", "Pozo Almonte", "Camiña", "Colchane", "Huara", "Pica"],
    "Región de Antofagasta": ["Antofagasta", "Mejillones", "Sierra Gorda", "Taltal", "Calama", "Ollagüe", "San Pedro de Atacama", "Tocopilla", "María Elena"],
    "Región de Atacama": ["Copiapó", "Caldera", "Tierra Amarilla", "Chañaral", "Diego de Almagro", "Vallenar", "Alto del Carmen", "Freirina", "Huasco"],
    "Región de Coquimbo": ["La Serena", "Coquimbo", "Andacollo", "La Higuera", "Paiguano", "Vicuña", "Illapel", "Canela", "Los Vilos", "Salamanca", "Ovalle", "Combarbalá", "Monte Patria", "Punitaqui", "Río Hurtado"],
    "Región de Valparaíso": ["Valparaíso", "Casablanca", "Concón", "Juan Fernández", "Quintero", "Viña del Mar", "Isla de Pascua", "Los Andes", "Calle Larga", "Catemu", "Llay-Llay", "San Esteban", "La Ligua", "Cabildo", "Papudo", "Petorca", "Zapallar", "Quillota", "Calera", "Hijuelas", "La Cruz", "Nogales", "San Antonio", "Algarrobo", "Cartagena", "El Quisco", "El Tabo", "Santo Domingo", "San Felipe", "Catemu", "Llaillay", "Putaendo", "Santa María", "Panquehue", "Quilpué", "Limache", "Olmué", "Villa Alemana"],
    "Región Metropolitana de Santiago": ["Santiago", "Cerrillos", "Cerro Navia", "Conchalí", "El Bosque", "Estación Central", "Huechuraba", "Independencia", "La Cisterna", "La Florida", "La Granja", "La Pintana", "La Reina", "Las Condes", "Lo Barnechea", "Lo Espejo", "Lo Prado", "Macul", "Maipú", "Ñuñoa", "Pedro Aguirre Cerda", "Peñalolén", "Providencia", "Pudahuel", "Quilicura", "Quinta Normal", "Recoleta", "Renca", "San Joaquín", "San Miguel", "San Ramón", "Vitacura", "Puente Alto", "Pirque", "San José de Maipo", "Colina", "Lampa", "Tiltil", "San Bernardo", "Buin", "Calera de Tango", "Paine", "Melipilla", "Alhué", "Curacaví", "María Pinto", "San Pedro", "Talagante", "El Monte", "Isla de Maipo", "Padre Hurtado", "Peñaflor"],
    "Región del Libertador General Bernardo O'Higgins": ["Rancagua", "Codegua", "Coinco", "Coltauco", "Doñihue", "Graneros", "La Estrella", "Las Cabras", "Machalí", "Malloa", "Mostazal", "Olivar", "Paredones", "Peralillo", "Peumo", "Pichilemu", "Pichidegua", "Placilla", "Requínoa", "Rengo", "San Fernando", "Chépica", "Chimbarongo", "Lolol", "Nancagua", "Palmilla", "Peralillo", "Pumanque", "San Vicente", "Santa Cruz", "Litueche"],
    "Región del Maule": ["Talca", "Constitución", "Curepto", "Empedrado", "Maule", "Pelarco", "Pencahue", "Río Claro", "San Clemente", "San Rafael", "Cauquenes", "Chanco", "Pelluhue", "Curicó", "Hualañé", "Licantén", "Molina", "Rauco", "Romeral", "Sagrada Familia", "Teno", "Vichuquén", "Linares", "Colbún", "Longaví", "Parral", "Retiro", "San Javier de Loncomilla", "Villa Alegre", "Yerbas Buenas"],
    "Región de Ñuble": ["Cobquecura", "Coelemu", "Ninhue", "Portezuelo", "Quirihue", "Ránquil", "Treguaco", "Bulnes", "Chillán Viejo", "Chillán", "El Carmen", "Pemuco", "Pinto", "Quillón", "San Ignacio", "Yungay", "San Carlos", "Coihueco", "Ñiquén", "San Fabián", "San Nicolás"],
    "Región del Biobío": ["Concepción", "Coronel", "Chiguayante", "Florida", "Hualqui", "Lota", "Penco", "San Pedro de la Paz", "Santa Juana", "Talcahuano", "Tomé", "Hualpén", "Lebu", "Arauco", "Cañete", "Contulmo", "Curanilahue", "Los Álamos", "Tirúa", "Los Ángeles", "Antuco", "Cabrero", "Laja", "Mulchén", "Nacimiento", "Negrete", "Quilaco", "Quilleco", "San Rosendo", "Santa Bárbara", "Tucapel", "Yumbel", "Alto Biobío"],
    "Región de la Araucanía": ["Temuco", "Carahue", "Cholchol", "Cunco", "Curarrehue", "Freire", "Galvarino", "Gorbea", "Lautaro", "Loncoche", "Melipeuco", "Nueva Imperial", "Padre Las Casas", "Perquenco", "Pitrufquén", "Pucón", "Saavedra", "Teodoro Schmidt", "Toltén", "Vilcún", "Villarrica", "Angol", "Collipulli", "Curacautín", "Ercilla", "Lonquimay", "Los Sauces", "Lumaco", "Purén", "Renaico", "Traiguén", "Victoria"],
    "Región de los Ríos": ["Valdivia", "Corral", "Lanco", "Los Lagos", "Máfil", "Mariquina", "Paillaco", "Panguipulli", "La Unión", "Futrono", "Lago Ranco", "Río Bueno"],
    "Región de los Lagos": ["Puerto Montt", "Calbuco", "Cochamó", "Fresia", "Frutillar", "Los Muermos", "Llanquihue", "Maullín", "Puerto Varas", "Osorno", "Puerto Octay", "Purranque", "Puyehue", "Río Negro", "San Juan de la Costa", "San Pablo", "Chaitén", "Futaleufú", "Hualaihué", "Palena", "Castro", "Ancud", "Chonchi", "Curaco de Vélez", "Dalcahue", "Puqueldón", "Queilén", "Quellón", "Quemchi", "Quinchao"],
    "Región de Aysén del General Carlos Ibáñez del Campo": ["Coyhaique", "Lago Verde", "Aysén", "Cisnes", "Guaitecas", "Cochrane", "O'Higgins", "Tortel", "Chile Chico", "Río Ibáñez"],
    "Región de Magallanes y de la Antártica Chilena": ["Punta Arenas", "Laguna Blanca", "Río Verde", "San Gregorio", "Cabo de Hornos (Ex Navarino)", "Antártica", "Porvenir", "Primavera", "Timaukel", "Torres del Paine"],
};

function inicializarBlog() {
    const postsGuardados = localStorage.getItem(BLOG_KEY);
    if (!postsGuardados || JSON.parse(postsGuardados).length === 0) {
        localStorage.setItem(BLOG_KEY, JSON.stringify(publicacionesIniciales));
    }
}

function inicializarBlogComentarios() {
    const comentariosGuardados = localStorage.getItem(BLOG_COMMENTS_KEY);
    if (!comentariosGuardados) {
        localStorage.setItem(BLOG_COMMENTS_KEY, JSON.stringify(comentariosIniciales));
    }
}

inicializarBlog();
inicializarBlogComentarios();

const getBlogDB = (): PublicacionBlog[] => JSON.parse(localStorage.getItem(BLOG_KEY) || '[]');
const saveBlogDB = (posts: PublicacionBlog[]) => localStorage.setItem(BLOG_KEY, JSON.stringify(posts));
const getComentariosDB = (): Record<string, ComentarioBlog[]> => JSON.parse(localStorage.getItem(BLOG_COMMENTS_KEY) || '{}');
const saveComentariosDB = (comentarios: Record<string, ComentarioBlog[]>) => localStorage.setItem(BLOG_COMMENTS_KEY, JSON.stringify(comentarios));

export const api = {
  getBlogPosts: async (): Promise<PublicacionBlog[]> => {
    return getBlogDB().sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  },
  getBlogPostById: async (id: number): Promise<PublicacionBlog | undefined> => {
    return getBlogDB().find(p => p.id === id);
  },
  createBlogPost: async (post: Omit<PublicacionBlog, 'id'>): Promise<PublicacionBlog> => {
    const posts = getBlogDB();
    const nuevoPost: PublicacionBlog = {
      ...post,
      id: Date.now()
    };
    posts.push(nuevoPost);
    saveBlogDB(posts);
    return nuevoPost;
  },
  updateBlogPost: async (postActualizado: PublicacionBlog): Promise<PublicacionBlog> => {
    const posts = getBlogDB();
    const indice = posts.findIndex(p => p.id === postActualizado.id);
    if (indice === -1) throw new Error("Publicación no encontrada");
    posts[indice] = postActualizado;
    saveBlogDB(posts);
    return postActualizado;
  },
  deleteBlogPost: async (id: number): Promise<void> => {
    const posts = getBlogDB();
    const postsFiltrados = posts.filter(p => p.id !== id);
    saveBlogDB(postsFiltrados);
    const comentarios = getComentariosDB();
    delete comentarios[id];
    saveComentariosDB(comentarios);
  },
  getBlogComments: async (postId: number): Promise<ComentarioBlog[]> => {
    const comentarios = getComentariosDB();
    return comentarios[postId] || [];
  },
  addBlogComment: async (postId: number, comentario: ComentarioBlog): Promise<ComentarioBlog> => {
    const comentarios = getComentariosDB();
    if (!comentarios[postId]) {
      comentarios[postId] = [];
    }
    comentarios[postId].push(comentario);
    saveComentariosDB(comentarios);
    return comentario;
  },

  getRegionesYComunas: async (): Promise<Record<string, string[]>> => regionesYComunas,
};