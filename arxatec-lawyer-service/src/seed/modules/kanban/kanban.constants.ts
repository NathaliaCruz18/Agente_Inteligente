export const KANBAN_SPACES = [
  { name: 'Casos Activos', icon: 'folder' },
  { name: 'Reuniones', icon: 'folder' },
  { name: 'Documentos', icon: 'folder' },
  { name: 'Investigación', icon: 'folder' },
  { name: 'Personal', icon: 'folder' },
];

export const KANBAN_COLUMNS = [
  { title: 'Por hacer', position: 0 },
  { title: 'En progreso', position: 1 },
  { title: 'Hecho', position: 2 },
];

// Tasks for "Casos Activos" space
export const CASOS_ACTIVOS_TASKS = [
  {
    title: 'Revisar documentación del caso',
    description: 'Analizar todos los documentos relevantes para el caso.',
  },
  {
    title: 'Contactar al cliente',
    description: 'Llamar al cliente para obtener más detalles.',
  },
  {
    title: 'Preparar borrador de la demanda',
    description: 'Redactar el primer borrador de la demanda.',
  },
  {
    title: 'Actualizar al cliente sobre el estado del caso',
    description: 'Enviar un informe periódico al cliente sobre los avances.',
  },
  {
    title: 'Asistir a la audiencia preliminar',
    description: 'Representar al cliente en la primera audiencia del caso.',
  },
  {
    title: 'Negociar un acuerdo con la contraparte',
    description: 'Intentar llegar a un acuerdo favorable para el cliente fuera del tribunal.',
  },
];

// Tasks for "Reuniones" space
export const REUNIONES_TASKS = [
  {
    title: 'Agendar reunión con el equipo legal',
    description: 'Coordinar una reunión para discutir la estrategia del caso.',
  },
  {
    title: 'Preparar agenda para reunión con cliente',
    description: 'Organizar los temas a discutir en la próxima reunión.',
  },
  {
    title: 'Confirmar asistencia a reunión',
    description: 'Verificar que todos los participantes puedan asistir.',
  },
  {
    title: 'Enviar resumen de reunión',
    description: 'Redactar y enviar las conclusiones de la reunión.',
  },
  {
    title: 'Coordinar reunión con testigos',
    description: 'Organizar encuentro con testigos clave del caso.',
  },
  {
    title: 'Preparar presentación para reunión',
    description: 'Crear material visual para la presentación del caso.',
  },
];

// Tasks for "Documentos" space
export const DOCUMENTOS_TASKS = [
  {
    title: 'Revisar un contrato comercial',
    description: 'Analizar los términos y condiciones de un contrato para un cliente.',
  },
  {
    title: 'Redactar un acuerdo de confidencialidad',
    description: 'Preparar un contrato de no divulgación para proteger información sensible.',
  },
  {
    title: 'Preparar un testamento',
    description: 'Redactar un testamento según los deseos de un cliente.',
  },
  {
    title: 'Redactar un contrato de arrendamiento',
    description: 'Preparar un contrato de alquiler para un propietario o inquilino.',
  },
  {
    title: 'Organizar documentos del expediente',
    description: 'Clasificar y archivar documentos importantes del caso.',
  },
  {
    title: 'Digitalizar documentos físicos',
    description: 'Convertir documentos en papel a formato digital.',
  },
];

// Tasks for "Investigación" space
export const INVESTIGACION_TASKS = [
  {
    title: 'Investigar jurisprudencia aplicable',
    description: 'Buscar casos y sentencias previas que sirvan de precedente.',
  },
  {
    title: 'Realizar una investigación de activos',
    description: 'Investigar los bienes y activos de la contraparte.',
  },
  {
    title: 'Elaborar lista de testigos',
    description: 'Identificar y listar posibles testigos para el juicio.',
  },
  {
    title: 'Analizar pruebas de la contraparte',
    description: 'Revisar y evaluar las pruebas presentadas por la otra parte.',
  },
  {
    title: 'Contratar a un perito experto',
    description: 'Buscar y contratar a un experto para que testifique en el caso.',
  },
  {
    title: 'Investigar antecedentes de la contraparte',
    description: 'Recopilar información sobre el historial legal de la otra parte.',
  },
];

// Tasks for "Personal" space
export const PERSONAL_TASKS = [
  {
    title: 'Actualizar perfil profesional',
    description: 'Revisar y actualizar información en plataformas profesionales.',
  },
  {
    title: 'Organizar calendario semanal',
    description: 'Planificar las actividades y compromisos de la semana.',
  },
  {
    title: 'Revisar correos pendientes',
    description: 'Responder mensajes importantes en la bandeja de entrada.',
  },
  {
    title: 'Actualizar base de datos de contactos',
    description: 'Mantener actualizada la información de clientes y colegas.',
  },
  {
    title: 'Preparar informe mensual',
    description: 'Elaborar resumen de actividades y casos del mes.',
  },
  {
    title: 'Revisar y archivar documentos antiguos',
    description: 'Organizar y archivar documentos de casos cerrados.',
  },
];
