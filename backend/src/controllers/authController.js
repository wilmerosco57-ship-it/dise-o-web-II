import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Usuario from '../models/Usuario.js';

// Función auxiliar para generar el Token JWT
const generarToken = (usuario) => {
  return jwt.sign(
    { id: usuario._id, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: '8h' } // La sesión dura 8 horas
  );
};

// 1. REGISTRAR USUARIO (Público para Clientes o inicialización)
export const registrarUsuario = async (req, res) => {
  try {
    const {
      nombres,
      apellidos,
      ci,
      email,
      password,
      telefono,
      fecha_nacimiento,
      genero,
      direccion,
      rol,
      preferencias_ui,
      ficha_tecnica,
      perfil_entrenador
    } = req.body;

    // Verificar si ya existe el correo o el CI
    const usuarioExiste = await Usuario.findOne({ $or: [{ email }, { ci }] });
    if (usuarioExiste) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Ya existe un usuario registrado con ese correo electrónico o número de CI.'
      });
    }

    // Encriptar la contraseña antes de guardarla en MongoDB
    const salt = await bcrypt.genSalt(10);
    const passwordEncriptada = await bcrypt.hash(password, salt);

    // Calcular IMC automáticamente si el cliente envió peso y altura
    let datosFicha = ficha_tecnica || {};
    if (datosFicha.peso_kg && datosFicha.altura_cm) {
      const alturaMetros = datosFicha.altura_cm / 100;
      datosFicha.imc = Number((datosFicha.peso_kg / (alturaMetros * alturaMetros)).toFixed(2));
    }

    // Si es ADMIN o ENTRENADOR nace ACTIVO; si es CLIENTE queda PENDIENTE_ASIGNACION
    const rolAsignado = rol || 'CLIENTE';
    const estadoInicial = rolAsignado === 'CLIENTE' ? 'PENDIENTE_ASIGNACION' : 'ACTIVO';

    const nuevoUsuario = new Usuario({
      nombres,
      apellidos,
      ci,
      email,
      password: passwordEncriptada,
      telefono,
      fecha_nacimiento,
      genero,
      direccion,
      rol: rolAsignado,
      estado: estadoInicial,
      preferencias_ui: preferencias_ui || {},
      ficha_tecnica: datosFicha,
      perfil_entrenador: perfil_entrenador || {}
    });

    await nuevoUsuario.save();

    // Quitamos la contraseña de la respuesta por seguridad
    const usuarioRespuesta = nuevoUsuario.toObject();
    delete usuarioRespuesta.password;

    res.status(201).json({
      ok: true,
      mensaje: 'Usuario registrado exitosamente en MOOSE',
      token: generarToken(nuevoUsuario),
      usuario: usuarioRespuesta
    });

  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error al registrar el usuario',
      error: error.message
    });
  }
};

// 2. INICIAR SESIÓN (Login)
export const loginUsuario = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscar usuario por correo
    const usuario = await Usuario.findOne({ email });
    if (!usuario) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Credenciales incorrectas (correo no encontrado).'
      });
    }

    // Verificar si la cuenta está inactiva
    if (usuario.estado === 'INACTIVO') {
      return res.status(403).json({
        ok: false,
        mensaje: 'Tu cuenta se encuentra desactivada. Contacta al administrador de MOOSE.'
      });
    }

    // Comparar contraseña ingresada con la encriptada en MongoDB
    const passwordValida = await bcrypt.compare(password, usuario.password);
    if (!passwordValida) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales incorrectas (contraseña inválida).'
      });
    }

    // Registrar fecha y hora de último acceso
    usuario.ultimo_acceso = new Date();
    await usuario.save();

    const usuarioRespuesta = usuario.toObject();
    delete usuarioRespuesta.password;

    res.json({
      ok: true,
      mensaje: `Bienvenido a MOOSE, ${usuario.nombres}`,
      token: generarToken(usuario),
      usuario: usuarioRespuesta
    });

  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error en el servidor al iniciar sesión',
      error: error.message
    });
  }
};