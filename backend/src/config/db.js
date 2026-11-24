import mongoose from 'mongoose';

const conectarDB = async () => {
  try {
    const conexion = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Atlas conectado exitosamente: ${conexion.connection.host}`);
    console.log(`📂 Base de datos activa: ${conexion.connection.name}`);
  } catch (error) {
    console.error(`❌ Error al conectar con MongoDB Atlas: ${error.message}`);
    process.exit(1); // Detiene el servidor si falla la base de datos
  }
};

export default conectarDB;