import jwt from 'jsonwebtoken';
import Usuario from '../models/Usuario.js';

// 1. Verificar que el usuario envió un Token válido
export const verificarToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Acceso denegado. No se proporcionó un token de sesión.'
      });
    }

    const token = authHeader.split(' ')[1];
    const decodificado = jwt.verify(token, process.env.JWT_SECRET);

    // Buscar al usuario actual en la base de datos (sin su contraseña)
    const usuario = await Usuario.findById(decodificado.id).select('-password');
    if (!usuario) {
      return res.status(401).json({
        ok: false,
        mensaje: 'El usuario asociado a este token ya no existe.'
      });
    }

    req.usuario = usuario; // Guardamos los datos del usuario en la petición
    next(); // Continuar hacia el controlador
  } catch (error) {
    return res.status(401).json({
      ok: false,
      mensaje: 'Token inválido o expirado. Inicia sesión nuevamente.'
    });
  }
};

// 2. Verificar roles permitidos (Ej: permitirRoles('ADMIN', 'ENTRENADOR'))
export const permitirRoles = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        ok: false,
        mensaje: `Acceso prohibido. Se requiere rol: ${rolesPermitidos.join(' o ')}.`
      });
    }
    next();
  };
};