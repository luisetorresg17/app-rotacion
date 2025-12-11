import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function Turnos() {
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    hora_inicio: '',
    hora_fin: '',
    color: '#3b82f6',
  });

  useEffect(() => {
    loadTurnos();
  }, []);

  const loadTurnos = async () => {
    setLoading(true);
    try {
      const { data } = await supabase.from('turno').select('*').order('id_turno');
      setTurnos(data || []);
    } catch (err) {
      console.error('Error loading turnos:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('turno').insert([formData]);
      if (error) throw error;
      await loadTurnos();
      setFormData({ nombre: '', hora_inicio: '', hora_fin: '', color: '#3b82f6' });
      setShowForm(false);
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const deleteTurno = async (id) => {
    if (confirm('¿Estás seguro?')) {
      try {
        const { error } = await supabase.from('turno').delete().eq('id_turno', id);
        if (error) throw error;
        await loadTurnos();
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }
  };

  if (loading) return <div className="text-center py-8">Cargando...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Turnos</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          {showForm ? 'Cancelar' : '+ Nuevo Turno'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-6 rounded-lg mb-6 space-y-4">
          <input
            type="text"
            placeholder="Nombre del turno"
            value={formData.nombre}
            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <input
              type="time"
              value={formData.hora_inicio}
              onChange={(e) => setFormData({ ...formData, hora_inicio: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="time"
              value={formData.hora_fin}
              onChange={(e) => setFormData({ ...formData, hora_fin: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              className="w-12 h-10 border border-gray-300 rounded-lg cursor-pointer"
            />
            <span className="text-gray-600">Color del turno</span>
          </div>
          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition font-semibold"
          >
            Guardar
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {turnos.map((turno) => (
          <div key={turno.id_turno} className="border rounded-lg p-4" style={{ borderLeftColor: turno.color, borderLeftWidth: '4px' }}>
            <h3 className="font-bold text-lg text-gray-900">{turno.nombre}</h3>
            <p className="text-gray-600">
              {turno.hora_inicio} - {turno.hora_fin}
            </p>
            <div className="flex gap-2 mt-4">
              <div
                className="w-6 h-6 rounded"
                style={{ backgroundColor: turno.color }}
              />
              <button
                onClick={() => deleteTurno(turno.id_turno)}
                className="ml-auto bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition text-sm"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
