import { MongoClient } from 'mongodb'

const URI = 'mongodb://127.0.0.1:27018/cookr-e2e'

export function correoUnico(prefijo = 'e2e'): string {
  return `${prefijo}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}@cookr.dev`
}

async function conBD<T>(fn: (db: import('mongodb').Db) => Promise<T>): Promise<T> {
  const cliente = new MongoClient(URI)
  try {
    await cliente.connect()
    return await fn(cliente.db())
  } finally {
    await cliente.close()
  }
}

export function tokenDeVerificacion(correo: string): Promise<string> {
  return conBD(async (db) => {
    const usuario = await db.collection('usuarios').findOne({ correo })
    if (!usuario) throw new Error(`No existe el usuario ${correo} en la base E2E`)

    const token = await db
      .collection('tokens')
      .findOne({ userId: usuario._id, tipo: 'verificacion' }, { sort: { creadoEn: -1 } })

    if (!token) throw new Error(`No hay token de verificación para ${correo}`)
    return token.token as string
  })
}

export function contarRecetasDe(correo: string): Promise<number> {
  return conBD(async (db) => {
    const usuario = await db.collection('usuarios').findOne({ correo })
    if (!usuario) return 0
    return db.collection('recetas').countDocuments({ autorId: usuario._id })
  })
}

export const CONTRASENA_E2E = 'Test1234'
// bcrypt de CONTRASENA_E2E. Va precalculado porque el frontend no tiene bcryptjs.
const HASH_CONTRASENA_E2E = '$2a$04$t5NdDl.kMcjRV.hqWiJPwOvXT7J8QUz/qZ6URbNDCHyFl1J7ViOkm'

// Inserta el usuario directamente en vez de registrarlo por la interfaz: el limitador
// de registro corta a los 5 por IP y hora, y flujoPrincipal.spec.ts ya gasta 2.
export function crearUsuarioVerificado(opciones: { perfilCompleto?: boolean; alergias?: string[] } = {}): Promise<string> {
  return conBD(async (db) => {
    const correo = correoUnico('login')
    await db.collection('usuarios').insertOne({
      nombre: 'Visitante E2E',
      correo,
      contrasena: HASH_CONTRASENA_E2E,
      rol: 'usuario',
      proveedor: 'local',
      cuentaVerificada: true,
      perfilCompleto: opciones.perfilCompleto ?? true,
      alergias: opciones.alergias ?? [],
      preferencias: [],
      recetasGuardadas: [],
      seguidos: [],
      seguidores: [],
      despensa: [],
      fechaRegistro: new Date(),
    })
    return correo
  })
}

export function crearRecetaPublicada(titulo: string, cambios: { pasos?: string[] } = {}): Promise<string> {
  return conBD(async (db) => {
    const { insertedId: autorId } = await db.collection('usuarios').insertOne({
      nombre: 'Autora E2E',
      correo: correoUnico('autora'),
      proveedor: 'local',
      cuentaVerificada: true,
      perfilCompleto: true,
      alergias: [],
      preferencias: [],
    })

    const { insertedId } = await db.collection('recetas').insertOne({
      autorId,
      titulo,
      descripcion: 'Una receta que cualquiera puede leer sin haber iniciado sesión.',
      imagenUrl: '',
      fotoFuente: 'usuario',
      fotoCredito: null,
      tiempo: '20 min',
      dificultad: 'Fácil',
      porciones: 2,
      categorias: [],
      ingredientes: [{ nombre: 'Patata', cantidad: 300, unidad: 'g' }],
      pasos: ['Pelar las patatas, cortarlas finas y freírlas a fuego suave.'],
      alergenos: [],
      macros: { calorias: 200, proteinas: 4, carbos: 30, grasas: 8 },
      likes: [],
      numComentarios: 0,
      esEvento: false,
      fechaPublicacion: new Date(),
      ...cambios,
    })

    return insertedId.toHexString()
  })
}
