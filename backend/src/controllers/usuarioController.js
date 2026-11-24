import bcrypt from 'bcryptjs';
import Usuario from '../models/Usuario.js';

// 1. LISTAR USUARIOS (Con filtro opcional por rol para DataTables: ?rol=CLIENTE o ?rol=ENTRENADOR)
export const listarUsuarios = async (req, res) => {
  try {
    const filtro = {};
    if (req.query.rol) {
      filtro.rol = req.query.rol;
    }

    const usuarios = await Usuario.find(filtro)
      .select('-password')
      .populate('ficha_tecnica.entrenador_asignado', 'nombres apellidos email telefono perfil_entrenador.especialidad')
      .sort({ createdAt: -1 });

    res.json({
      ok: true,
      total: usuarios.length,
      usuarios
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener la lista de usuarios', error: error.message });
  }
};

// 2. VER DETALLE COMPLETO DE UN USUARIO (Para el botón "Ver" / Modal Ficha Técnica)
export const obtenerUsuarioPorId = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id)
      .select('-password')
      .populate('ficha_tecnica.entrenador_asignado', 'nombres apellidos email telefono perfil_entrenador');

    if (!usuario) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado' });
    }

    res.json({ ok: true, usuario });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al consultar el detalle del usuario', error: error.message });
  }
};

// 3. CREAR USUARIO DESDE EL PANEL ADMIN (Para el botón "+ Nuevo Usuario / Entrenador")
export const crearUsuarioAdmin = async (req, res) => {
  try {
    const { email, ci, password, ficha_tecnica, rol } = req.body;

    const existe = await Usuario.findOne({ $or: [{ email }, { ci }] });
    if (existe) {
      return res.status(400).json({ ok: false, mensaje: 'El correo o CI ya está registrado.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordEncriptada = await bcrypt.hash(password || 'Moose2026', salt);

    let datosFicha = ficha_tecnica || {};
    if (datosFicha.peso_kg && datosFicha.altura_cm) {
      const altM = datosFicha.altura_cm / 100;
      datosFicha.imc = Number((datosFicha.peso_kg / (altM * altM)).toFixed(2));
    }

    const nuevoUsuario = new Usuario({
      ...req.body,
      password: passwordEncriptada,
      estado: req.body.estado || (rol === 'CLIENTE' ? 'PENDIENTE_ASIGNACION' : 'ACTIVO'),
      ficha_tecnica: datosFicha
    });

    await nuevoUsuario.save();
    const respuesta = nuevoUsuario.toObject();
    delete respuesta.password;

    res.status(201).json({
      ok: true,
      mensaje: 'Usuario creado correctamente por el Administrador',
      usuario: respuesta
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al crear usuario', error: error.message });
  }
};

// 4. EDITAR USUARIO (Para el botón "Editar" en DataTables)
export const actualizarUsuario = async (req, res) => {
  try {
    const datosActualizar = { ...req.body };

    // Si se envía una nueva contraseña, encriptarla; si viene vacía, no sobrescribir
    if (datosActualizar.password && datosActualizar.password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      datosActualizar.password = await bcrypt.hash(datosActualizar.password, salt);
    } else {
      delete datosActualizar.password;
    }

    // Recalcular IMC si se actualizan peso y altura
    if (datosActualizar.ficha_tecnica?.peso_kg && datosActualizar.ficha_tecnica?.altura_cm) {
      const altM = datosActualizar.ficha_tecnica.altura_cm / 100;
      datosActualizar.ficha_tecnica.imc = Number(
        (datosActualizar.ficha_tecnica.peso_kg / (altM * altM)).toFixed(2)
      );
    }

    const usuarioActualizado = await Usuario.findByIdAndUpdate(
      req.params.id,
      datosActualizar,
      { new: true, runValidators: true }
    ).select('-password');

    if (!usuarioActualizado) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado' });
    }

    res.json({
      ok: true,
      mensaje: 'Datos actualizados correctamente',
      usuario: usuarioActualizado
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar usuario', error: error.message });
  }
};

// 5. ASIGNAR ENTRENADOR A UN CLIENTE (Flujo clave del Administrador)
export const asignarEntrenador = async (req, res) => {
  try {
    const { clienteId } = req.params;
    const { entrenadorId, horario_acordado } = req.body;

    const cliente = await Usuario.findById(clienteId);
    const entrenador = await Usuario.findById(entrenadorId);

    if (!cliente || cliente.rol !== 'CLIENTE') {
      return res.status(404).json({ ok: false, mensaje: 'Cliente no válido.' });
    }
    if (!entrenador || entrenador.rol !== 'ENTRENADOR') {
      return res.status(404).json({ ok: false, mensaje: 'Entrenador no válido.' });
    }

    // Asignar entrenador y cambiar estado del cliente a ACTIVO
    cliente.ficha_tecnica.entrenador_asignado = entrenador._id;
    if (horario_acordado) {
      cliente.ficha_tecnica.disponibilidad_cliente = horario_acordado;
    }
    cliente.estado = 'ACTIVO';

    await cliente.save();

    const clientePopulado = await Usuario.findById(clienteId)
      .select('-password')
      .populate('ficha_tecnica.entrenador_asignado', 'nombres apellidos email telefono perfil_entrenador.especialidad');

    res.json({
      ok: true,
      mensaje: `Entrenador ${entrenador.nombres} asignado exitosamente a ${cliente.nombres}`,
      cliente: clientePopulado
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al asignar entrenador', error: error.message });
  }
};

// 6. ELIMINAR USUARIO (Para el botón "Eliminar" en DataTables)
export const eliminarUsuario = async (req, res) => {
  try {
    const usuario = await Usuario.findByIdAndDelete(req.params.id);
    if (!usuario) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado' });
    }

    res.json({
      ok: true,
      mensaje: `Usuario ${usuario.nombres} ${usuario.apellidos} eliminado permanentemente.`
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar usuario', error: error.message });
  }
};