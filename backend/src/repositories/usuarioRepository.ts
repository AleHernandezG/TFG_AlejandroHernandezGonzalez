import { Types } from "mongoose";
import { IUsuario } from "../types/usuario";
import { IUsuarioDoc, Usuario } from "../models/usuarioMongo";

interface DatosCrearUsuario {
  nombre: string;
  correo: string;
  contrasena?: string;
  foto?: string;
  cuentaVerificada?: boolean;
  proveedor: "local" | "google";
  googleId?: string;
}

interface DatosCompletarPerfil {
  alergias: string[];
  preferencias: string[];
}

interface DatosActualizarPreferencias {
  alergias: string[];
  preferencias: string[];
}

export const usuarioRepository = {
  crear: (datos: DatosCrearUsuario): Promise<IUsuarioDoc> =>
    Usuario.create(datos),

  buscarPorCorreo: (correo: string): Promise<IUsuarioDoc | null> =>
    Usuario.findOne({ correo }),

  buscarPorGoogleId: (googleId: string): Promise<IUsuarioDoc | null> =>
    Usuario.findOne({ googleId }),

  buscarPorCorreoConContrasena: (correo: string): Promise<IUsuarioDoc | null> =>
    Usuario.findOne({ correo }).select("+contrasena nombre correo foto rol perfilCompleto cuentaVerificada"),

  buscarPorId: (id: string): Promise<IUsuarioDoc | null> =>
    Usuario.findById(id),

  existePorCorreo: async (correo: string): Promise<boolean> =>
    !!(await Usuario.exists({ correo })),

  actualizarVerificacion: (id: string): Promise<IUsuarioDoc | null> =>
    Usuario.findByIdAndUpdate(id, { cuentaVerificada: true }, { returnDocument: "after" }),

  actualizarContrasena: (id: string, contrasenaHash: string): Promise<IUsuarioDoc | null> =>
    Usuario.findByIdAndUpdate(id, { contrasena: contrasenaHash }, { returnDocument: "after" }),

  vincularGoogle: (
    id: string,
    datos: { googleId: string; foto?: string },
  ): Promise<IUsuarioDoc | null> =>
    Usuario.findByIdAndUpdate(
      id,
      {
        googleId: datos.googleId,
        ...(datos.foto ? { foto: datos.foto } : {}),
      },
      { returnDocument: "after" },
    ),

  completarPerfil: (id: string, datos: DatosCompletarPerfil): Promise<IUsuarioDoc | null> =>
    Usuario.findByIdAndUpdate(
      id,
      { alergias: datos.alergias, preferencias: datos.preferencias, perfilCompleto: true },
      { returnDocument: "after" },
    ),

  buscarPerfilPorId: (id: string): Promise<IUsuarioDoc | null> =>
    Usuario.findById(id).select("nombre correo foto alergias preferencias proveedor"),

  async obtenerAlergias(id: string): Promise<string[]> {
    if (!Types.ObjectId.isValid(id)) return [];
    const usuario = await Usuario.findById(id).select("alergias").lean().exec();
    return (usuario?.alergias as string[] | undefined) ?? [];
  },

  actualizarPreferencias: (
    id: string,
    datos: DatosActualizarPreferencias,
  ): Promise<IUsuarioDoc | null> =>
    Usuario.findByIdAndUpdate(
      id,
      { alergias: datos.alergias, preferencias: datos.preferencias },
      { returnDocument: "after" },
    ).select("nombre correo foto alergias preferencias proveedor"),

  buscarPorIdConContrasena: (id: string): Promise<IUsuarioDoc | null> =>
    Usuario.findById(id).select("+contrasena"),

  actualizarFoto: (id: string, foto: string): Promise<IUsuarioDoc | null> =>
    Usuario.findByIdAndUpdate(id, { foto }, { returnDocument: "after" }).select("foto"),

  async findDestacados(
    limite: number,
    usuarioId?: string,
  ): Promise<{ id: string; nombre: string; foto: string | null; seguidores: number; siguiendo: boolean }[]> {
    const usuarios = await Usuario.find({ perfilCompleto: true })
      .select("nombre foto seguidores")
      .lean()
      .exec();

    return usuarios
      .map((u) => ({
        id: (u._id as Types.ObjectId).toString(),
        nombre: u.nombre,
        foto: (u.foto as string | undefined) ?? null,
        seguidores: ((u.seguidores as Types.ObjectId[] | undefined) ?? []).length,
        siguiendo: usuarioId
          ? ((u.seguidores as Types.ObjectId[] | undefined) ?? []).some(
              (id) => id.toString() === usuarioId,
            )
          : false,
      }))
      .filter((u) => u.id !== usuarioId)
      .sort((a, b) => b.seguidores - a.seguidores)
      .slice(0, limite);
  },

  async toggleSeguir(
    seguidorId: string,
    seguidoId: string,
  ): Promise<{ siguiendo: boolean }> {
    if (!Types.ObjectId.isValid(seguidorId) || !Types.ObjectId.isValid(seguidoId)) {
      throw Object.assign(new Error("Usuario no encontrado"), { status: 404 });
    }
    if (seguidorId === seguidoId) {
      throw Object.assign(new Error("No puedes seguirte a ti mismo"), { status: 400 });
    }

    const seguidoObjId = new Types.ObjectId(seguidoId);
    const seguidorObjId = new Types.ObjectId(seguidorId);

    if (!(await Usuario.exists({ _id: seguidoObjId }))) {
      throw Object.assign(new Error("Usuario no encontrado"), { status: 404 });
    }

    // La verdad es `seguidos` del que sigue, y se alterna en una sola operación atómica.
    // Con findById + save, dos llamadas a la vez chocaban en la versión del documento (500)
    // y podían dejar escrito un lado de la relación y el otro no.
    const seguidos = { $ifNull: ["$seguidos", []] };
    const seguidor = await Usuario.findByIdAndUpdate(
      seguidorObjId,
      [
        {
          $set: {
            seguidos: {
              $cond: [
                { $in: [seguidoObjId, seguidos] },
                { $filter: { input: seguidos, cond: { $ne: ["$$this", seguidoObjId] } } },
                { $concatArrays: [seguidos, [seguidoObjId]] },
              ],
            },
          },
        },
      ],
      { returnDocument: "after", updatePipeline: true, projection: { seguidos: 1 } },
    )
      .lean()
      .exec();

    if (!seguidor) {
      throw Object.assign(new Error("Usuario no encontrado"), { status: 404 });
    }

    // `seguidores` del otro se copia de esa verdad. Se relee después de escribir porque otra
    // llamada puede haberla cambiado entre medias; quien escribe el último deja los dos lados iguales.
    const sigueAhora = async () =>
      (await Usuario.exists({ _id: seguidorObjId, seguidos: seguidoObjId })) !== null;

    let reflejado = await sigueAhora();
    for (let intento = 0; intento < 5; intento++) {
      await Usuario.updateOne(
        { _id: seguidoObjId },
        reflejado
          ? { $addToSet: { seguidores: seguidorObjId } }
          : { $pull: { seguidores: seguidorObjId } },
      ).exec();
      const actual = await sigueAhora();
      if (actual === reflejado) break;
      reflejado = actual;
    }

    const siguiendo = (seguidor.seguidos as Types.ObjectId[]).some((id) => id.equals(seguidoObjId));
    return { siguiendo };
  },

  async obtenerDespensa(
    usuarioId: string,
  ): Promise<Array<{ nombre: string; cantidad: number; unidad: string }> | null> {
    const usuario = await Usuario.findById(usuarioId).select("despensa").lean().exec();
    if (!usuario) return null;
    return (usuario.despensa as Array<{ nombre: string; cantidad: number; unidad: string }> | undefined) ?? [];
  },
};

export type { IUsuario };
