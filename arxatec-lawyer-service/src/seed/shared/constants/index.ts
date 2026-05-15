export const SEED_CONFIG = {
  DEFAULT_PASSWORD: 'password123',
  BCRYPT_ROUNDS: 10,
} as const;

export const CLIENT_CASES_LIST = [
  {
    title: 'Divorcio contencioso',
    status: 'open',
    category: 'family',
    urgency: 'high',
    description: 'Proceso de divorcio con disputa de bienes',
  },
  {
    title: 'Pensión alimenticia',
    status: 'open',
    category: 'family',
    urgency: 'high',
    description: 'Solicitud de pensión alimenticia para menores',
  },
  {
    title: 'Custodia de menores',
    status: 'open',
    category: 'family',
    urgency: 'medium',
    description: 'Disputa por custodia compartida',
  },
  {
    title: 'Despido injustificado',
    status: 'open',
    category: 'labor',
    urgency: 'high',
    description: 'Reclamación por despido sin causa justa',
  },
  {
    title: 'Accidente laboral',
    status: 'open',
    category: 'labor',
    urgency: 'medium',
    description: 'Indemnización por accidente en el trabajo',
  },
] as const;

export const LAWYER_CASES_LIST = [
  {
    title: 'Demanda por incumplimiento contractual',
    status: 'in_progress',
    category: 'civil',
    urgency: 'high',
    description: 'Cliente demanda a empresa por incumplimiento de contrato de servicios',
  },
  {
    title: 'Defensa en juicio laboral',
    status: 'open',
    category: 'labor',
    urgency: 'high',
    description: 'Defensa de trabajador en proceso de despido arbitrario',
  },
  {
    title: 'Divorcio por mutuo acuerdo',
    status: 'in_progress',
    category: 'family',
    urgency: 'medium',
    description: 'Trámite de divorcio consensuado con liquidación de bienes',
  },
] as const;

export const CONTACTS_LIST = [
  {
    full_name: 'María González Rodríguez',
    email: 'maria.gonzalez@email.com',
    phone: '+51987654321',
    dni: '12345678',
  },
  {
    full_name: 'Carlos Mendoza Silva',
    email: 'carlos.mendoza@email.com',
    phone: '+51987654322',
    dni: '23456789',
  },
  {
    full_name: 'Ana Patricia Flores',
    email: 'ana.flores@email.com',
    phone: '+51987654323',
    dni: '34567890',
  },
] as const;
