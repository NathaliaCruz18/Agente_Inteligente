import { USER_STATUS, USER_GENDER } from '../../../types';

export const LAWYER_USER = {
  first_name: 'Dr. Carlos',
  last_name: 'Rodríguez Mendoza',
  email: 'carlos.rodriguez@abogado.com',
  password: 'lawyer123',
  phone: '+51999888777',
  status: USER_STATUS.ACTIVE,
  user_details: {
    gender: USER_GENDER.MALE,
    birth_date: new Date('1985-03-20'),
    dni: '87654321',
    license_number: '48721',
    specialty: 'Derecho Civil, Criminal y Laboral',
    experience: 15,
    biography:
      'Abogado especializado en derecho civil, criminal y laboral con más de 15 años de experiencia. Graduado de la Universidad Nacional Mayor de San Marcos con maestría en Derecho Procesal.',
    linkedin: 'https://linkedin.com/in/carlos-rodriguez-abogado',
    location: {
      country: 'Peru',
      state: 'Lima',
      city: 'Miraflores',
      latitude: -12.1111,
      longitude: -77.0222,
      full_address: 'Av. Larco 123, Miraflores, Lima',
      postal_code: '15074'
    }
  },
};

export const EXTRA_LAWYERS = [
  {
    first_name: 'Ana',
    last_name: 'Torres Vega',
    email: 'ana.torres@abogado.com',
    password: 'lawyer123',
    phone: '+51991234567',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1988-05-12'),
      dni: '10293847',
      license_number: 'CAL5001',
      specialty: 'Derecho de Familia',
      experience: 10,
      biography: 'Especialista en casos de familia y divorcios.',
      linkedin: 'https://linkedin.com/in/ana-torres',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'San Isidro',
        latitude: -12.0983,
        longitude: -77.0352,
        full_address: 'Av. Javier Prado 456, San Isidro',
        postal_code: '15046'
      }
    }
  },
  {
    first_name: 'Jorge',
    last_name: 'Chavez Ruiz',
    email: 'jorge.chavez@abogado.com',
    password: 'lawyer123',
    phone: '+51992345678',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1975-08-23'),
      dni: '19283746',
      license_number: 'CAL5002',
      specialty: 'Derecho Penal',
      experience: 20,
      biography: 'Experto en defensa penal y litigios complejos.',
      linkedin: 'https://linkedin.com/in/jorge-chavez',
      location: {
        country: 'Peru',
        state: 'Arequipa',
        city: 'Arequipa',
        latitude: -16.4090,
        longitude: -71.5375,
        full_address: 'Calle Mercaderes 123, Arequipa',
        postal_code: '04001'
      }
    }
  },
  {
    first_name: 'Maria',
    last_name: 'Flores Quispe',
    email: 'maria.flores@abogado.com',
    password: 'lawyer123',
    phone: '+51993456789',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1990-02-15'),
      dni: '23456789',
      license_number: 'CAL5003',
      specialty: 'Derecho Laboral',
      experience: 8,
      biography: 'Asesoría legal en temas laborales y sindicales.',
      linkedin: 'https://linkedin.com/in/maria-flores',
      location: {
        country: 'Peru',
        state: 'La Libertad',
        city: 'Trujillo',
        latitude: -8.1118,
        longitude: -79.0287,
        full_address: 'Jr. Pizarro 456, Trujillo',
        postal_code: '13001'
      }
    }
  },
  {
    first_name: 'Luis',
    last_name: 'Garcia Lopez',
    email: 'luis.garcia@abogado.com',
    password: 'lawyer123',
    phone: '+51994567890',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1982-11-30'),
      dni: '34567890',
      license_number: 'CAL5004',
      specialty: 'Derecho Tributario',
      experience: 12,
      biography: 'Consultor tributario para empresas y personas naturales.',
      linkedin: 'https://linkedin.com/in/luis-garcia',
      location: {
        country: 'Peru',
        state: 'Cusco',
        city: 'Cusco',
        latitude: -13.5320,
        longitude: -71.9675,
        full_address: 'Av. El Sol 789, Cusco',
        postal_code: '08000'
      }
    }
  },
  {
    first_name: 'Elena',
    last_name: 'Rojas Diaz',
    email: 'elena.rojas@abogado.com',
    password: 'lawyer123',
    phone: '+51995678901',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1987-07-07'),
      dni: '45678901',
      license_number: 'CAL5005',
      specialty: 'Propiedad Intelectual',
      experience: 11,
      biography: 'Protección de marcas y patentes.',
      linkedin: 'https://linkedin.com/in/elena-rojas',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Miraflores',
        latitude: -12.1211,
        longitude: -77.0292,
        full_address: 'Av. Pardo 234, Miraflores',
        postal_code: '15074'
      }
    }
  },
  {
    first_name: 'Pedro',
    last_name: 'Sanchez Cruz',
    email: 'pedro.sanchez@abogado.com',
    password: 'lawyer123',
    phone: '+51996789012',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1980-04-18'),
      dni: '56789012',
      license_number: 'CAL5006',
      specialty: 'Derecho Corporativo',
      experience: 18,
      biography: 'Asesoría a startups y grandes corporaciones.',
      linkedin: 'https://linkedin.com/in/pedro-sanchez',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'San Borja',
        latitude: -12.1070,
        longitude: -76.9980,
        full_address: 'Av. Aviacion 2500, San Borja',
        postal_code: '15036'
      }
    }
  },
  {
    first_name: 'Sofia',
    last_name: 'Mendoza Aliaga',
    email: 'sofia.mendoza@abogado.com',
    password: 'lawyer123',
    phone: '+51997890123',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1992-09-25'),
      dni: '67890123',
      license_number: 'CAL5007',
      specialty: 'Derecho Ambiental',
      experience: 6,
      biography: 'Comprometida con la defensa del medio ambiente.',
      linkedin: 'https://linkedin.com/in/sofia-mendoza',
      location: {
        country: 'Peru',
        state: 'Loreto',
        city: 'Iquitos',
        latitude: -3.7437,
        longitude: -73.2516,
        full_address: 'Jr. Prospero 100, Iquitos',
        postal_code: '16000'
      }
    }
  },
  {
    first_name: 'Ricardo',
    last_name: 'Perez Gomez',
    email: 'ricardo.perez@abogado.com',
    password: 'lawyer123',
    phone: '+51998901234',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1978-12-12'),
      dni: '78901234',
      license_number: 'CAL5008',
      specialty: 'Derecho Civil',
      experience: 22,
      biography: 'Amplia experiencia en contratos y litigios civiles.',
      linkedin: 'https://linkedin.com/in/ricardo-perez',
      location: {
        country: 'Peru',
        state: 'Lambayeque',
        city: 'Chiclayo',
        latitude: -6.7714,
        longitude: -79.8409,
        full_address: 'Av. Balta 500, Chiclayo',
        postal_code: '14000'
      }
    }
  },
  {
    first_name: 'Lucia',
    last_name: 'Vargas Rios',
    email: 'lucia.vargas@abogado.com',
    password: 'lawyer123',
    phone: '+51999012345',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1989-06-30'),
      dni: '89012345',
      license_number: 'CAL5009',
      specialty: 'Derecho Administrativo',
      experience: 9,
      biography: 'Experta en procedimientos administrativos sancionadores.',
      linkedin: 'https://linkedin.com/in/lucia-vargas',
      location: {
        country: 'Peru',
        state: 'Piura',
        city: 'Piura',
        latitude: -5.1945,
        longitude: -80.6328,
        full_address: 'Av. Grau 300, Piura',
        postal_code: '20000'
      }
    }
  },
  {
    first_name: 'Miguel',
    last_name: 'Castillo Soto',
    email: 'miguel.castillo@abogado.com',
    password: 'lawyer123',
    phone: '+51990123456',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1983-03-03'),
      dni: '90123456',
      license_number: 'CAL5010',
      specialty: 'Derecho Constitucional',
      experience: 14,
      biography: 'Defensa de derechos fundamentales y acciones de amparo.',
      linkedin: 'https://linkedin.com/in/miguel-castillo',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Santiago de Surco',
        latitude: -12.1350,
        longitude: -76.9950,
        full_address: 'Av. Caminos del Inca 200, Surco',
        postal_code: '15038'
      }
    }
  },
  {
    first_name: 'Carmen',
    last_name: 'Salas Moran',
    email: 'carmen.salas@abogado.com',
    password: 'lawyer123',
    phone: '+51981234567',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1991-10-10'),
      dni: '11223344',
      license_number: 'CAL5011',
      specialty: 'Derecho Internacional',
      experience: 7,
      biography: 'Especialista en tratados y convenios internacionales.',
      linkedin: 'https://linkedin.com/in/carmen-salas',
      location: {
        country: 'Peru',
        state: 'Callao',
        city: 'Callao',
        latitude: -12.0560,
        longitude: -77.1180,
        full_address: 'Av. Saenz Pena 400, Callao',
        postal_code: '07001'
      }
    }
  },
  {
    first_name: 'Roberto',
    last_name: 'Fernandez Diaz',
    email: 'roberto.fernandez@abogado.com',
    password: 'lawyer123',
    phone: '+51982345678',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1976-01-20'),
      dni: '22334455',
      license_number: 'CAL5012',
      specialty: 'Derecho Minero',
      experience: 24,
      biography: 'Asesoría legal para empresas mineras y energéticas.',
      linkedin: 'https://linkedin.com/in/roberto-fernandez',
      location: {
        country: 'Peru',
        state: 'Cajamarca',
        city: 'Cajamarca',
        latitude: -7.1638,
        longitude: -78.5003,
        full_address: 'Jr. Amazonas 500, Cajamarca',
        postal_code: '06000'
      }
    }
  },
  {
    first_name: 'Patricia',
    last_name: 'Guzman Tello',
    email: 'patricia.guzman@abogado.com',
    password: 'lawyer123',
    phone: '+51983456789',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1993-05-15'),
      dni: '33445566',
      license_number: 'CAL5013',
      specialty: 'Derecho Digital',
      experience: 5,
      biography: 'Abogada experta en ciberseguridad y protección de datos.',
      linkedin: 'https://linkedin.com/in/patricia-guzman',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Barranco',
        latitude: -12.1490,
        longitude: -77.0210,
        full_address: 'Av. Pedro de Osma 100, Barranco',
        postal_code: '15063'
      }
    }
  },
  {
    first_name: 'Fernando',
    last_name: 'Ramos Solis',
    email: 'fernando.ramos@abogado.com',
    password: 'lawyer123',
    phone: '+51984567890',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1981-08-08'),
      dni: '44556677',
      license_number: 'CAL5014',
      specialty: 'Derecho Inmobiliario',
      experience: 16,
      biography: 'Gestión de proyectos inmobiliarios y saneamiento de predios.',
      linkedin: 'https://linkedin.com/in/fernando-ramos',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Magdalena',
        latitude: -12.0910,
        longitude: -77.0690,
        full_address: 'Av. Brasil 3500, Magdalena',
        postal_code: '15086'
      }
    }
  },
  {
    first_name: 'Isabel',
    last_name: 'Paredes Vera',
    email: 'isabel.paredes@abogado.com',
    password: 'lawyer123',
    phone: '+51985678901',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1986-11-22'),
      dni: '55667788',
      license_number: 'CAL5015',
      specialty: 'Derecho Comercial',
      experience: 13,
      biography: 'Asesoría en fusiones y adquisiciones.',
      linkedin: 'https://linkedin.com/in/isabel-paredes',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Lince',
        latitude: -12.0860,
        longitude: -77.0350,
        full_address: 'Av. Arequipa 2000, Lince',
        postal_code: '15046'
      }
    }
  },
  {
    first_name: 'Diego',
    last_name: 'Vega Castro',
    email: 'diego.vega@abogado.com',
    password: 'lawyer123',
    phone: '+51986789012',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1984-02-28'),
      dni: '66778899',
      license_number: 'CAL5016',
      specialty: 'Derecho Penal',
      experience: 17,
      biography: 'Litigante en casos penales de alto perfil.',
      linkedin: 'https://linkedin.com/in/diego-vega',
      location: {
        country: 'Peru',
        state: 'Junin',
        city: 'Huancayo',
        latitude: -12.0651,
        longitude: -75.2049,
        full_address: 'Calle Real 800, Huancayo',
        postal_code: '12000'
      }
    }
  },
  {
    first_name: 'Rosa',
    last_name: 'Silva Espinoza',
    email: 'rosa.silva@abogado.com',
    password: 'lawyer123',
    phone: '+51987890123',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1994-04-14'),
      dni: '77889900',
      license_number: 'CAL5017',
      specialty: 'Derecho de Familia',
      experience: 4,
      biography: 'Conciliaciones extrajudiciales y tenencia.',
      linkedin: 'https://linkedin.com/in/rosa-silva',
      location: {
        country: 'Peru',
        state: 'Ica',
        city: 'Ica',
        latitude: -14.0678,
        longitude: -75.7286,
        full_address: 'Av. Municipalidad 120, Ica',
        postal_code: '11000'
      }
    }
  },
  {
    first_name: 'Javier',
    last_name: 'Ortiz Morales',
    email: 'javier.ortiz@abogado.com',
    password: 'lawyer123',
    phone: '+51988901234',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1979-09-09'),
      dni: '88990011',
      license_number: 'CAL5018',
      specialty: 'Derecho Laboral',
      experience: 19,
      biography: 'Defensa de trabajadores y negociación colectiva.',
      linkedin: 'https://linkedin.com/in/javier-ortiz',
      location: {
        country: 'Peru',
        state: 'Tacna',
        city: 'Tacna',
        latitude: -18.0066,
        longitude: -70.2463,
        full_address: 'Av. Bolognesi 550, Tacna',
        postal_code: '23000'
      }
    }
  },
  {
    first_name: 'Camila',
    last_name: 'Nuñez Prado',
    email: 'camila.nunez@abogado.com',
    password: 'lawyer123',
    phone: '+51989012345',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1995-12-01'),
      dni: '99001122',
      license_number: 'CAL5019',
      specialty: 'Derecho Tributario',
      experience: 3,
      biography: 'Asesoría fiscal para emprendedores.',
      linkedin: 'https://linkedin.com/in/camila-nunez',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Jesus Maria',
        latitude: -12.0750,
        longitude: -77.0480,
        full_address: 'Av. Salaverry 1500, Jesus Maria',
        postal_code: '15072'
      }
    }
  },
  {
    first_name: 'Andres',
    last_name: 'Mejia Rios',
    email: 'andres.mejia@abogado.com',
    password: 'lawyer123',
    phone: '+51970123456',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1988-03-25'),
      dni: '00112233',
      license_number: 'CAL5020',
      specialty: 'Propiedad Intelectual',
      experience: 9,
      biography: 'Registro de derechos de autor y marcas.',
      linkedin: 'https://linkedin.com/in/andres-mejia',
      location: {
        country: 'Peru',
        state: 'Ancash',
        city: 'Huaraz',
        latitude: -9.5278,
        longitude: -77.5278,
        full_address: 'Av. Luzuriaga 600, Huaraz',
        postal_code: '02000'
      }
    }
  },
  {
    first_name: 'Gabriela',
    last_name: 'Solis Vega',
    email: 'gabriela.solis@abogado.com',
    password: 'lawyer123',
    phone: '+51971234567',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1991-06-15'),
      dni: '12341234',
      license_number: 'CAL5021',
      specialty: 'Derecho Corporativo',
      experience: 8,
      biography: 'Gobierno corporativo y compliance.',
      linkedin: 'https://linkedin.com/in/gabriela-solis',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'La Molina',
        latitude: -12.0800,
        longitude: -76.9400,
        full_address: 'Av. La Molina 3000, La Molina',
        postal_code: '15024'
      }
    }
  },
  {
    first_name: 'Manuel',
    last_name: 'Cordova Ruiz',
    email: 'manuel.cordova@abogado.com',
    password: 'lawyer123',
    phone: '+51972345678',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1977-10-30'),
      dni: '23452345',
      license_number: 'CAL5022',
      specialty: 'Derecho Ambiental',
      experience: 21,
      biography: 'Evaluación de impacto ambiental y licencias.',
      linkedin: 'https://linkedin.com/in/manuel-cordova',
      location: {
        country: 'Peru',
        state: 'Madre de Dios',
        city: 'Puerto Maldonado',
        latitude: -12.5933,
        longitude: -69.1894,
        full_address: 'Av. Leon Velarde 200, Puerto Maldonado',
        postal_code: '17000'
      }
    }
  },
  {
    first_name: 'Natalia',
    last_name: 'Paz Soldan',
    email: 'natalia.paz@abogado.com',
    password: 'lawyer123',
    phone: '+51973456789',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1990-01-05'),
      dni: '34563456',
      license_number: 'CAL5023',
      specialty: 'Derecho Civil',
      experience: 10,
      biography: 'Sucesiones y testamentos.',
      linkedin: 'https://linkedin.com/in/natalia-paz',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Pueblo Libre',
        latitude: -12.0760,
        longitude: -77.0650,
        full_address: 'Av. Bolivar 1200, Pueblo Libre',
        postal_code: '15084'
      }
    }
  },
  {
    first_name: 'Hector',
    last_name: 'Salinas Cruz',
    email: 'hector.salinas@abogado.com',
    password: 'lawyer123',
    phone: '+51974567890',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1985-07-20'),
      dni: '45674567',
      license_number: 'CAL5024',
      specialty: 'Derecho Administrativo',
      experience: 15,
      biography: 'Contrataciones con el Estado.',
      linkedin: 'https://linkedin.com/in/hector-salinas',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'San Miguel',
        latitude: -12.0830,
        longitude: -77.0900,
        full_address: 'Av. La Marina 2500, San Miguel',
        postal_code: '15087'
      }
    }
  },
  {
    first_name: 'Veronica',
    last_name: 'Tello Castro',
    email: 'veronica.tello@abogado.com',
    password: 'lawyer123',
    phone: '+51975678901',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1988-12-18'),
      dni: '56785678',
      license_number: 'CAL5025',
      specialty: 'Derecho Constitucional',
      experience: 11,
      biography: 'Litigio ante el Tribunal Constitucional.',
      linkedin: 'https://linkedin.com/in/veronica-tello',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Lima',
        latitude: -12.0464,
        longitude: -77.0428,
        full_address: 'Jr. Carabaya 500, Lima',
        postal_code: '15001'
      }
    }
  },
  {
    first_name: 'Oscar',
    last_name: 'Benavides Lopez',
    email: 'oscar.benavides@abogado.com',
    password: 'lawyer123',
    phone: '+51976789012',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1974-05-10'),
      dni: '67896789',
      license_number: 'CAL5026',
      specialty: 'Derecho Internacional',
      experience: 25,
      biography: 'Arbitraje internacional y comercio exterior.',
      linkedin: 'https://linkedin.com/in/oscar-benavides',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Miraflores',
        latitude: -12.1150,
        longitude: -77.0300,
        full_address: 'Av. Benavides 1000, Miraflores',
        postal_code: '15074'
      }
    }
  },
  {
    first_name: 'Daniela',
    last_name: 'Carrillo Perez',
    email: 'daniela.carrillo@abogado.com',
    password: 'lawyer123',
    phone: '+51977890123',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1996-08-02'),
      dni: '78907890',
      license_number: 'CAL5027',
      specialty: 'Derecho Minero',
      experience: 2,
      biography: 'Seguridad y salud ocupacional en minería.',
      linkedin: 'https://linkedin.com/in/daniela-carrillo',
      location: {
        country: 'Peru',
        state: 'Moquegua',
        city: 'Moquegua',
        latitude: -17.1930,
        longitude: -70.9310,
        full_address: 'Calle Moquegua 100, Moquegua',
        postal_code: '18000'
      }
    }
  },
  {
    first_name: 'Felipe',
    last_name: 'Gomez Silva',
    email: 'felipe.gomez@abogado.com',
    password: 'lawyer123',
    phone: '+51978901234',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1980-11-15'),
      dni: '89018901',
      license_number: 'CAL5028',
      specialty: 'Derecho Digital',
      experience: 18,
      biography: 'Delitos informáticos y prueba digital.',
      linkedin: 'https://linkedin.com/in/felipe-gomez',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'San Borja',
        latitude: -12.0950,
        longitude: -76.9990,
        full_address: 'Av. San Borja Norte 500, San Borja',
        postal_code: '15036'
      }
    }
  },
  {
    first_name: 'Mariana',
    last_name: 'Lozano Ruiz',
    email: 'mariana.lozano@abogado.com',
    password: 'lawyer123',
    phone: '+51979012345',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1989-02-22'),
      dni: '90129012',
      license_number: 'CAL5029',
      specialty: 'Derecho Inmobiliario',
      experience: 9,
      biography: 'Contratos de arrendamiento y compraventa.',
      linkedin: 'https://linkedin.com/in/mariana-lozano',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Surquillo',
        latitude: -12.1120,
        longitude: -77.0120,
        full_address: 'Av. Angamos 1500, Surquillo',
        postal_code: '15038'
      }
    }
  },
  {
    first_name: 'Victor',
    last_name: 'Huaman Quispe',
    email: 'victor.huaman@abogado.com',
    password: 'lawyer123',
    phone: '+51960123456',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1983-09-30'),
      dni: '01230123',
      license_number: 'CAL5030',
      specialty: 'Derecho Comercial',
      experience: 14,
      biography: 'Reestructuración patrimonial y quiebras.',
      linkedin: 'https://linkedin.com/in/victor-huaman',
      location: {
        country: 'Peru',
        state: 'Puno',
        city: 'Puno',
        latitude: -15.8402,
        longitude: -70.0219,
        full_address: 'Jr. Lima 400, Puno',
        postal_code: '21000'
      }
    }
  },
  {
    first_name: 'Andrea',
    last_name: 'Chavez Flores',
    email: 'andrea.chavez@abogado.com',
    password: 'lawyer123',
    phone: '+51961234567',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1993-04-12'),
      dni: '12345670',
      license_number: 'CAL5031',
      specialty: 'Derecho Penal',
      experience: 5,
      biography: 'Asistencia legal a víctimas de violencia.',
      linkedin: 'https://linkedin.com/in/andrea-chavez',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Chorrillos',
        latitude: -12.1700,
        longitude: -77.0200,
        full_address: 'Av. Huaylas 1000, Chorrillos',
        postal_code: '15064'
      }
    }
  },
  {
    first_name: 'Raul',
    last_name: 'Soto Vargas',
    email: 'raul.soto@abogado.com',
    password: 'lawyer123',
    phone: '+51962345678',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1975-06-25'),
      dni: '23456781',
      license_number: 'CAL5032',
      specialty: 'Derecho de Familia',
      experience: 20,
      biography: 'Adopciones y tutela.',
      linkedin: 'https://linkedin.com/in/raul-soto',
      location: {
        country: 'Peru',
        state: 'San Martin',
        city: 'Tarapoto',
        latitude: -6.4883,
        longitude: -76.3603,
        full_address: 'Jr. Jimenez Pimentel 300, Tarapoto',
        postal_code: '22000'
      }
    }
  },
  {
    first_name: 'Jimena',
    last_name: 'Castillo Diaz',
    email: 'jimena.castillo@abogado.com',
    password: 'lawyer123',
    phone: '+51963456789',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1992-10-08'),
      dni: '34567892',
      license_number: 'CAL5033',
      specialty: 'Derecho Laboral',
      experience: 6,
      biography: 'Seguridad social y pensiones.',
      linkedin: 'https://linkedin.com/in/jimena-castillo',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Breña',
        latitude: -12.0550,
        longitude: -77.0450,
        full_address: 'Av. Venezuela 800, Breña',
        postal_code: '15082'
      }
    }
  },
  {
    first_name: 'Gustavo',
    last_name: 'Morales Ruiz',
    email: 'gustavo.morales@abogado.com',
    password: 'lawyer123',
    phone: '+51964567890',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1982-01-14'),
      dni: '45678903',
      license_number: 'CAL5034',
      specialty: 'Derecho Tributario',
      experience: 16,
      biography: 'Auditorías tributarias y reclamaciones.',
      linkedin: 'https://linkedin.com/in/gustavo-morales',
      location: {
        country: 'Peru',
        state: 'Ucayali',
        city: 'Pucallpa',
        latitude: -8.3791,
        longitude: -74.5539,
        full_address: 'Jr. Tarapaca 500, Pucallpa',
        postal_code: '25000'
      }
    }
  },
  {
    first_name: 'Lorena',
    last_name: 'Salazar Mendoza',
    email: 'lorena.salazar@abogado.com',
    password: 'lawyer123',
    phone: '+51965678901',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1987-03-22'),
      dni: '56789014',
      license_number: 'CAL5035',
      specialty: 'Propiedad Intelectual',
      experience: 12,
      biography: 'Derechos de autor en la industria musical.',
      linkedin: 'https://linkedin.com/in/lorena-salazar',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Barranco',
        latitude: -12.1520,
        longitude: -77.0230,
        full_address: 'Av. Grau 500, Barranco',
        postal_code: '15063'
      }
    }
  },
  {
    first_name: 'Pablo',
    last_name: 'Rios Vega',
    email: 'pablo.rios@abogado.com',
    password: 'lawyer123',
    phone: '+51966789012',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1979-07-30'),
      dni: '67890125',
      license_number: 'CAL5036',
      specialty: 'Derecho Corporativo',
      experience: 19,
      biography: 'Financiamiento de proyectos y mercado de valores.',
      linkedin: 'https://linkedin.com/in/pablo-rios',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'San Isidro',
        latitude: -12.0960,
        longitude: -77.0280,
        full_address: 'Calle Las Begonias 400, San Isidro',
        postal_code: '15046'
      }
    }
  },
  {
    first_name: 'Monica',
    last_name: 'Espinoza Cruz',
    email: 'monica.espinoza@abogado.com',
    password: 'lawyer123',
    phone: '+51967890123',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1994-11-05'),
      dni: '78901236',
      license_number: 'CAL5037',
      specialty: 'Derecho Ambiental',
      experience: 5,
      biography: 'Gestión de residuos y normativa ambiental.',
      linkedin: 'https://linkedin.com/in/monica-espinoza',
      location: {
        country: 'Peru',
        state: 'Ayacucho',
        city: 'Ayacucho',
        latitude: -13.1631,
        longitude: -74.2237,
        full_address: 'Jr. 28 de Julio 100, Ayacucho',
        postal_code: '05000'
      }
    }
  },
  {
    first_name: 'Sergio',
    last_name: 'Alvarez Solis',
    email: 'sergio.alvarez@abogado.com',
    password: 'lawyer123',
    phone: '+51968901234',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1984-05-18'),
      dni: '89012347',
      license_number: 'CAL5038',
      specialty: 'Derecho Civil',
      experience: 15,
      biography: 'Responsabilidad civil y daños.',
      linkedin: 'https://linkedin.com/in/sergio-alvarez',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'La Victoria',
        latitude: -12.0650,
        longitude: -77.0150,
        full_address: 'Av. Iquitos 1000, La Victoria',
        postal_code: '15033'
      }
    }
  },
  {
    first_name: 'Valeria',
    last_name: 'Torres Morales',
    email: 'valeria.torres@abogado.com',
    password: 'lawyer123',
    phone: '+51969012345',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1991-08-25'),
      dni: '90123458',
      license_number: 'CAL5039',
      specialty: 'Derecho Administrativo',
      experience: 8,
      biography: 'Derecho urbanístico y municipal.',
      linkedin: 'https://linkedin.com/in/valeria-torres',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Santiago de Surco',
        latitude: -12.1250,
        longitude: -77.0000,
        full_address: 'Av. Velasco Astete 1500, Surco',
        postal_code: '15038'
      }
    }
  },
  {
    first_name: 'Cesar',
    last_name: 'Romero Silva',
    email: 'cesar.romero@abogado.com',
    password: 'lawyer123',
    phone: '+51950123456',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1978-12-02'),
      dni: '01234569',
      license_number: 'CAL5040',
      specialty: 'Derecho Constitucional',
      experience: 22,
      biography: 'Derechos humanos y derecho internacional humanitario.',
      linkedin: 'https://linkedin.com/in/cesar-romero',
      location: {
        country: 'Peru',
        state: 'Huanuco',
        city: 'Huanuco',
        latitude: -9.9306,
        longitude: -76.2422,
        full_address: 'Jr. General Prado 600, Huanuco',
        postal_code: '10000'
      }
    }
  },
  {
    first_name: 'Julia',
    last_name: 'Medina Castro',
    email: 'julia.medina@abogado.com',
    password: 'lawyer123',
    phone: '+51951234567',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1986-02-14'),
      dni: '12345671',
      license_number: 'CAL5041',
      specialty: 'Derecho Internacional',
      experience: 14,
      biography: 'Inmigración y extranjería.',
      linkedin: 'https://linkedin.com/in/julia-medina',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Miraflores',
        latitude: -12.1180,
        longitude: -77.0320,
        full_address: 'Calle Schell 300, Miraflores',
        postal_code: '15074'
      }
    }
  },
  {
    first_name: 'Alberto',
    last_name: 'Vela Ruiz',
    email: 'alberto.vela@abogado.com',
    password: 'lawyer123',
    phone: '+51952345678',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1983-06-20'),
      dni: '23456782',
      license_number: 'CAL5042',
      specialty: 'Derecho Minero',
      experience: 17,
      biography: 'Conflictos sociales y negociación comunitaria.',
      linkedin: 'https://linkedin.com/in/alberto-vela',
      location: {
        country: 'Peru',
        state: 'Pasco',
        city: 'Cerro de Pasco',
        latitude: -10.6833,
        longitude: -76.2667,
        full_address: 'Av. Daniel Alcides Carrion 100, Cerro de Pasco',
        postal_code: '19000'
      }
    }
  },
  {
    first_name: 'Beatriz',
    last_name: 'Leon Paz',
    email: 'beatriz.leon@abogado.com',
    password: 'lawyer123',
    phone: '+51953456789',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1995-09-10'),
      dni: '34567893',
      license_number: 'CAL5043',
      specialty: 'Derecho Digital',
      experience: 4,
      biography: 'Comercio electrónico y fintech.',
      linkedin: 'https://linkedin.com/in/beatriz-leon',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'San Isidro',
        latitude: -12.0920,
        longitude: -77.0330,
        full_address: 'Calle Miguel Dasso 150, San Isidro',
        postal_code: '15046'
      }
    }
  },
  {
    first_name: 'Eduardo',
    last_name: 'Cabrera Solis',
    email: 'eduardo.cabrera@abogado.com',
    password: 'lawyer123',
    phone: '+51954567890',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1981-12-05'),
      dni: '45678904',
      license_number: 'CAL5044',
      specialty: 'Derecho Inmobiliario',
      experience: 18,
      biography: 'Propiedad horizontal y juntas de propietarios.',
      linkedin: 'https://linkedin.com/in/eduardo-cabrera',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Surquillo',
        latitude: -12.1150,
        longitude: -77.0150,
        full_address: 'Av. Tomas Marsano 800, Surquillo',
        postal_code: '15038'
      }
    }
  },
  {
    first_name: 'Claudia',
    last_name: 'Aguilar Mendoza',
    email: 'claudia.aguilar@abogado.com',
    password: 'lawyer123',
    phone: '+51955678901',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1989-03-30'),
      dni: '56789015',
      license_number: 'CAL5045',
      specialty: 'Derecho Comercial',
      experience: 10,
      biography: 'Franquicias y distribución.',
      linkedin: 'https://linkedin.com/in/claudia-aguilar',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'San Borja',
        latitude: -12.1000,
        longitude: -76.9900,
        full_address: 'Av. San Luis 2000, San Borja',
        postal_code: '15037'
      }
    }
  },
  {
    first_name: 'Renzo',
    last_name: 'Zapata Cruz',
    email: 'renzo.zapata@abogado.com',
    password: 'lawyer123',
    phone: '+51956789012',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1985-08-15'),
      dni: '67890126',
      license_number: 'CAL5046',
      specialty: 'Derecho Penal',
      experience: 15,
      biography: 'Delitos económicos y lavado de activos.',
      linkedin: 'https://linkedin.com/in/renzo-zapata',
      location: {
        country: 'Peru',
        state: 'Tumbes',
        city: 'Tumbes',
        latitude: -3.5669,
        longitude: -80.4515,
        full_address: 'Av. Tumbes 300, Tumbes',
        postal_code: '24000'
      }
    }
  },
  {
    first_name: 'Silvia',
    last_name: 'Reyes Castro',
    email: 'silvia.reyes@abogado.com',
    password: 'lawyer123',
    phone: '+51957890123',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1993-01-20'),
      dni: '78901237',
      license_number: 'CAL5047',
      specialty: 'Derecho de Familia',
      experience: 6,
      biography: 'Violencia familiar y medidas de protección.',
      linkedin: 'https://linkedin.com/in/silvia-reyes',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Comas',
        latitude: -11.9350,
        longitude: -77.0500,
        full_address: 'Av. Tupac Amaru 3000, Comas',
        postal_code: '15311'
      }
    }
  },
  {
    first_name: 'Martin',
    last_name: 'Gallardo Ruiz',
    email: 'martin.gallardo@abogado.com',
    password: 'lawyer123',
    phone: '+51958901234',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1976-11-10'),
      dni: '89012348',
      license_number: 'CAL5048',
      specialty: 'Derecho Laboral',
      experience: 23,
      biography: 'Auditoría laboral y compliance.',
      linkedin: 'https://linkedin.com/in/martin-gallardo',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Lince',
        latitude: -12.0880,
        longitude: -77.0380,
        full_address: 'Av. Arenales 2000, Lince',
        postal_code: '15046'
      }
    }
  },
  {
    first_name: 'Pilar',
    last_name: 'Herrera Solis',
    email: 'pilar.herrera@abogado.com',
    password: 'lawyer123',
    phone: '+51959012345',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.FEMALE,
      birth_date: new Date('1990-05-25'),
      dni: '90123459',
      license_number: 'CAL5049',
      specialty: 'Derecho Tributario',
      experience: 9,
      biography: 'Precios de transferencia y fiscalidad internacional.',
      linkedin: 'https://linkedin.com/in/pilar-herrera',
      location: {
        country: 'Peru',
        state: 'Lima',
        city: 'Miraflores',
        latitude: -12.1100,
        longitude: -77.0350,
        full_address: 'Av. Angamos Oeste 500, Miraflores',
        postal_code: '15074'
      }
    }
  },
  {
    first_name: 'Gonzalo',
    last_name: 'Navarro Diaz',
    email: 'gonzalo.navarro@abogado.com',
    password: 'lawyer123',
    phone: '+51940123456',
    status: USER_STATUS.ACTIVE,
    user_details: {
      gender: USER_GENDER.MALE,
      birth_date: new Date('1984-09-15'),
      dni: '01234560',
      license_number: 'CAL5050',
      specialty: 'Propiedad Intelectual',
      experience: 14,
      biography: 'Variedades vegetales y conocimientos tradicionales.',
      linkedin: 'https://linkedin.com/in/gonzalo-navarro',
      location: {
        country: 'Peru',
        state: 'Cusco',
        city: 'Urubamba',
        latitude: -13.3060,
        longitude: -72.1160,
        full_address: 'Av. Ferrocarril 200, Urubamba',
        postal_code: '08661'
      }
    }
  }
];
