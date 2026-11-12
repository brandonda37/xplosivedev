// Spanish is the source language in the HTML. Keep the original nodes so
// changing language preserves focus, inline emphasis and scroll interactions.
(() => {
  const pairs = [
    ['Brandon Delgadillo Arellano — Portafolio', 'Brandon Delgadillo Arellano — Portfolio'],
    ['Saltar al contenido', 'Skip to content'],
    ['XPLOSIVE DEV, inicio', 'XPLOSIVE DEV, home'],
    ['Navegación principal', 'Main navigation'],
    ['Sobre mí', 'About me'],
    ['Proyectos', 'Projects'],
    ['Hablemos', 'Let’s talk'],
    ['Presentación de Brandon', 'Meet Brandon'],
    ['Retrato de Brandon Delgadillo Arellano', 'Portrait of Brandon Delgadillo Arellano'],
    ['✦ Disponible para trabajar', '✦ Available for work'],
    ['PORTAFOLIO PERSONAL', 'PERSONAL PORTFOLIO'],
    ['Hey, soy', 'Hi, I’m'],
    ['Desarrollador Full Stack y estudiante de ciberseguridad.', 'Full-stack developer and cybersecurity student.'],
    ['Creo experiencias web y soluciones prácticas con código.', 'I build web experiences and practical solutions with code.'],
    ['Aporto ideas y comparto conocimientos para resolver problemas en equipo.', 'I contribute ideas and share knowledge to help teams solve problems.'],
    ['Contáctame', 'Contact me'],
    ['Ver mis proyectos', 'View my projects'],
    ['01 / SOBRE MÍ', '01 / ABOUT ME'],
    ['LA PERSONA DETRÁS DEL CÓDIGO', 'THE PERSON BEHIND THE CODE'],
    ['MENTE CURIOSA.', 'CURIOUS MIND.'],
    ['ESPÍRITU', 'CREATIVE'],
    ['CREADOR.', 'SPIRIT.'],
    ['Soy', 'I’m'],
    ['. Me apasiona el desarrollo web y todo lo que involucra tecnología.', '. I love building websites and figuring out how things work.'],
    ['Soy un creador por naturaleza; me encanta aportar ideas innovadoras, trabajar en equipo y encontrar soluciones creativas a problemas complejos. Para mí, la tecnología es una herramienta para construir cosas increíbles.', 'I’ve always liked making things. I enjoy bringing ideas to a team and working through tricky problems together. What draws me to technology is being able to turn an idea into something people can use.'],
    ['Mi meta principal es seguir aprendiendo e impulsar a las personas que me rodean a ser mejores cada día, porque los mejores resultados se logran cuando', 'I want to keep learning and help my teammates do the same. I think our best work happens when we'],
    ['crecemos juntos.', 'learn from each other.'],
    ['↗ SIEMPRE EN CONSTRUCCIÓN', '↗ ALWAYS BUILDING'],
    ['Chip tecnológico tridimensional flotante', 'Floating 3D computer chip'],
    ['DESARROLLO WEB', 'WEB DEVELOPMENT'],
    ['PENSAMIENTO CREATIVO', 'CREATIVE THINKING'],
    ['CIBERSEGURIDAD', 'CYBERSECURITY'],
    ['APRENDIZAJE CONSTANTE', 'CONTINUOUS LEARNING'],
    ['02 / MI STACK', '02 / MY STACK'],
    ['DESARROLLO · SISTEMAS · SEGURIDAD', 'DEVELOPMENT · SYSTEMS · SECURITY'],
    ['Conocimiento en práctica.', 'Knowledge in action.'],
    ['Tecnologías y herramientas que uso para crear soluciones.', 'The technologies and tools I use to build solutions.'],
    ['Interfaces y experiencias web', 'Building for the browser'],
    ['Diseño responsive', 'Responsive design'],
    ['Accesibilidad web', 'Web accessibility'],
    ['Formularios e interfaces interactivas', 'Forms and interactive interfaces'],
    ['Backend & datos', 'Backend & data'],
    ['Lógica, servicios y persistencia', 'Application logic, services, and data storage'],
    ['APIs REST', 'REST APIs'],
    ['Autenticación y permisos', 'Authentication and permissions'],
    ['Validación de entradas', 'Input validation'],
    ['Herramientas & calidad', 'Developer tools & testing'],
    ['Del código al despliegue', 'From code to deployment'],
    ['Pruebas de software', 'Software testing'],
    ['Depuración y manejo de errores', 'Debugging and error handling'],
    ['Docker y contenedores', 'Docker and containers'],
    ['Despliegue de aplicaciones', 'Application deployment'],
    ['Documentación técnica y README', 'Technical documentation and READMEs'],
    ['Sistemas & automatización', 'Systems & automation'],
    ['Entornos de trabajo y servidores', 'Development environments and servers'],
    ['Terminal y gestión de archivos', 'Command line and file management'],
    ['Automatización con Python', 'Automation with Python'],
    ['Usuarios y permisos', 'Users and permissions'],
    ['Servicios y procesos', 'Services and processes'],
    ['Administración básica de servidores', 'Server administration basics'],
    ['Registros del sistema', 'System logs'],
    ['Máquinas virtuales', 'Virtual machines'],
    ['Redes & conectividad', 'Networking & connectivity'],
    ['Cómo se comunican los sistemas', 'How systems communicate'],
    ['Subredes', 'Subnets'],
    ['Puertos', 'Ports'],
    ['Análisis de tráfico', 'Traffic analysis'],
    ['Diagnóstico de redes', 'Network troubleshooting'],
    ['Ciberseguridad', 'Cybersecurity'],
    ['Comprender, proteger y analizar', 'Understanding threats and protecting systems'],
    ['Seguridad de aplicaciones web', 'Web application security'],
    ['Modelado de amenazas', 'Threat modeling'],
    ['Análisis de vulnerabilidades', 'Vulnerability assessment'],
    ['Pruebas de penetración autorizadas', 'Authorized penetration testing'],
    ['Laboratorios de hacking ético', 'Ethical hacking labs'],
    ['Gestión de identidades y acceso', 'Identity and access management'],
    ['Criptografía básica', 'Cryptography basics'],
    ['Escaneo autorizado', 'Authorized scanning'],
    ['Detección y respuesta a incidentes', 'Incident detection and response'],
    ['Análisis de registros', 'Log analysis'],
    ['Documentación de hallazgos y mitigaciones', 'Documenting findings and mitigations'],
    ['HABILIDADES FUNDAMENTALES', 'FOUNDATIONAL SKILLS'],
    ['Lógica de programación', 'Programming logic'],
    ['Variables, condiciones y ciclos', 'Variables, conditionals, and loops'],
    ['Funciones', 'Functions'],
    ['Listas y diccionarios', 'Lists and dictionaries'],
    ['Resolución de problemas', 'Problem solving'],
    ['Inglés técnico', 'Technical English'],
    ['Trabajo colaborativo', 'Teamwork'],
    ['03 / PORTAFOLIO', '03 / PORTFOLIO'],
    ['DEL CONCEPTO AL SISTEMA', 'FROM IDEA TO IMPLEMENTATION'],
    ['MIS', 'MY'],
    ['PROYECTOS.', 'PROJECTS.'],
    ['PRÓXIMAMENTE', 'COMING SOON'],
    ['App Full Stack', 'Full-stack web app'],
    ['Conectando una experiencia intuitiva con la lógica detrás de ella.', 'A web app that pairs an intuitive interface with server-side logic.'],
    ['FRONTEND / BACKEND / DATOS', 'FRONTEND / BACKEND / DATA'],
    ['API segura', 'Secure API'],
    ['Explorando servicios, autenticación y buenas prácticas de seguridad.', 'A project exploring API authentication and secure development practices.'],
    ['API / AUTENTICACIÓN', 'API / AUTHENTICATION'],
    ['Laboratorio de seguridad', 'Security lab'],
    ['Un entorno controlado para aprender, investigar y comprender vulnerabilidades.', 'A controlled environment for investigating vulnerabilities and learning how they work.'],
    ['INVESTIGACIÓN / PRÁCTICA', 'RESEARCH / PRACTICE'],
    ['Análisis defensivo', 'Defensive security analysis'],
    ['Entendiendo señales y patrones para construir sistemas más resilientes.', 'Exploring how patterns in system activity can reveal security threats.'],
    ['ANÁLISIS / PREVENCIÓN', 'ANALYSIS / PREVENTION'],
    ['Repositorio próximamente', 'Repository coming soon'],
    ['04 / CONECTEMOS', '04 / GET IN TOUCH'],
    ['✦ ABIERTO A NUEVAS IDEAS', '✦ OPEN TO NEW IDEAS'],
    ['EL SIGUIENTE GRAN PROYECTO EMPIEZA CON UNA CONVERSACIÓN.', 'THE NEXT GREAT PROJECT STARTS WITH A CONVERSATION.'],
    ['CONSTRUYAMOS', 'LET’S BUILD'],
    ['ALGO', 'SOMETHING'],
    ['INCREÍBLE.', 'INCREDIBLE.'],
    ['Busco colaborar en proyectos donde pueda aportar ideas, compartir conocimientos y ayudar a resolver problemas.', 'I’m open to collaborating on projects where I can contribute ideas, share knowledge, and help solve problems.'],
    ['¿Tienes una idea? Démosle forma juntos.', 'Have a project in mind? I’d love to hear about it.'],
    ['Canales de contacto', 'Ways to get in touch'],
    ['Correo electrónico', 'Email'],
    ['Próximamente', 'Coming soon'],
    ['Ver perfil', 'View profile'],
    ['Enviar correo', 'Send email'],
    ['Ver repositorio ↗', 'View repository ↗'],
    ['Volver al inicio', 'Back to top'],
    ['Brandon Delgadillo Arellano. Desarrollo Full Stack y ciberseguridad en formación. Creando, aprendiendo y construyendo juntos.', 'Brandon Delgadillo Arellano. Full-stack developer and cybersecurity student. Explore my skills, projects, and interests in web development and security.']
  ];
  const translations = new Map(pairs);
  for (let n = 1; n <= 6; n++) {
    translations.set('0' + n + ' / CONOCIMIENTOS ESTUDIADOS', '0' + n + ' / AREAS OF STUDY');
  }

  const messages = {
    'skills.more': { es: 'Todos los conocimientos', en: 'Explore all skills' },
    'projects.note': { es: 'Estoy construyendo mis primeros proyectos. Aquí compartiré el proceso, los resultados y el código.', en: 'I’m building my first projects. I’ll share the process, results, and source code here.' }
  };
  const bindings = [];
  function bind(original, update) {
    const key = original.trim();
    if (translations.has(key)) {
      bindings.push(en => update(en ? original.replace(key, translations.get(key)) : original));
    }
  }
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    bind(node.data, value => { node.data = value; });
  }
  for (const attr of ['alt', 'aria-label', 'content']) {
    for (const element of document.querySelectorAll('[' + attr + ']')) {
      bind(element.getAttribute(attr), value => element.setAttribute(attr, value));
    }
  }
  const button = document.querySelector('#language-toggle');
  function show(language) {
    const english = language === 'en';
    document.documentElement.lang = english ? 'en' : 'es';
    bindings.forEach(update => update(english));
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const message = messages[element.dataset.i18n];
      if (message) element.textContent = message[english ? 'en' : 'es'];
    });
    document.querySelector('#menu-toggle').setAttribute('aria-label', english ? 'Navigation menu' : 'Menú de navegación');
    button.setAttribute('aria-checked', String(english));
    button.setAttribute('aria-label', english ? 'English language' : 'Idioma inglés');

  }
  let language = 'es';
  try { language = localStorage.getItem('portfolio-language') || 'es'; } catch {}
  show(language);
  button.hidden = false;
  function select(next) {
    if (next === document.documentElement.lang) return;
    show(next);
    try { localStorage.setItem('portfolio-language', next); } catch {}
  }

  let startX = null;
  let dragged = false;
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    startX = event.clientX;
    dragged = false;
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointerup', event => {
    if (startX === null || !event.isPrimary) return;
    const distance = event.clientX - startX;
    startX = null;
    if (Math.abs(distance) < 8) return;
    dragged = true;
    select(distance > 0 ? 'en' : 'es');
  });
  button.addEventListener('pointercancel', () => { startX = null; dragged = false; });
  button.addEventListener('click', event => {
    if (!dragged || event.detail === 0) select(document.documentElement.lang === 'es' ? 'en' : 'es');
    dragged = false;
  });
})();
