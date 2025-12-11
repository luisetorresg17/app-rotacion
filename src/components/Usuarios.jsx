import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [combinaciones, setCombinaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    rut_dni: '',
    cargo: '',
    id_combinacion: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const { data: usuariosData } = await supabase.from('usuario').select('*');
      const { data: combinacionesData } = await supabase.from('combinacion').select('*');
      setUsuarios(usuariosData || []);
      setCombinaciones(combinacionesData || []);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('usuario').insert([
        {
          ...formData,
          activo: 1,
          id_combinacion: formData.id_combinacion ? parseInt(formData.id_combinacion) : null,
        },
      ]);
      if (error) throw error;
      await loadData();
      setFormData({ nombre: '', rut_dni: '', cargo: '', id_combinacion: '' });
      setShowForm(false);
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const toggleActivo = async (id, activo) => {
    try {
      const { error } = await supabase
        .from('usuario')
        .update({ activo: activo ? 0 : 1 })
        .eq('id_usuario', id);
      if (error) throw error;
      await loadData();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  if (loading) return <div className="text-center py-8">Cargando...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Usuarios</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          {showForm ? 'Cancelar' : '+ Nuevo Usuario'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-6 rounded-lg mb-6 space-y-4">
          <input
            type="text"
            placeholder="Nombre"
            value={formData.nombre}
            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="text"
            placeholder="RUT/DNI"
            value={formData.rut_dni}
            onChange={(e) => setFormData({ ...formData, rut_dni: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="text"
            placeholder="Cargo"
            value={formData.cargo}
            onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <select
            value={formData.id_combinacion}
            onChange={(e) => setFormData({ ...formData, id_combinacion: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Seleccionar combinación</option>
            {combinaciones.map((combo) => (
              <option key={combo.id_combinacion} value={combo.id_combinacion}>
                {combo.nombre}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition font-semibold"
          >
            Guardar
          </button>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="px-4 py-3 font-semibold">Nombre</th>
              <th className="px-4 py-3 font-semibold">RUT/DNI</th>
              <th className="px-4 py-3 font-semibold">Cargo</th>
              <th className="px-4 py-3 font-semibold">Combinación</th>
              <th className="px-4 py-3 font-semibold">Estado</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.id_usuario} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{usuario.nombre}</td>
                <td className="px-4 py-3">{usuario.rut_dni}</td>
                <td className="px-4 py-3">{usuario.cargo}</td>
                <td className="px-4 py-3">
                  {combinaciones.find((c) => c.id_combinacion === usuario.id_combinacion)?.nombre || '-'}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleActivo(usuario.id_usuario, usuario.activo)}
                    className={`px-3 py-1 rounded text-white text-xs font-semibold ${
                      usuario.activo ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-400 hover:bg-gray-500'
                    } transition`}
                  >
                    {usuario.activo ? 'Activo' : 'Inactivo'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
