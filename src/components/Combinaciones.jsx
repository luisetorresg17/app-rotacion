import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function Combinaciones() {
  const [combinaciones, setCombinaciones] = useState([]);
  const [detalles, setDetalles] = useState([]);
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedCombo, setSelectedCombo] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
  });
  const [detalleForm, setDetalleForm] = useState({
    dia_ciclo: '',
    id_turno: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const { data: combos } = await supabase.from('combinacion').select('*');
      const { data: turns } = await supabase.from('turno').select('*');
      const { data: dets } = await supabase.from('detalle_combinacion').select('*');
      setCombinaciones(combos || []);
      setTurnos(turns || []);
      setDetalles(dets || []);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('combinacion').insert([formData]);
      if (error) throw error;
      await loadData();
      setFormData({ nombre: '', descripcion: '' });
      setShowForm(false);
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleAddDetalle = async (e) => {
    e.preventDefault();
    if (!selectedCombo) return;
    try {
      const { error } = await supabase.from('detalle_combinacion').insert([
        {
          id_combinacion: selectedCombo.id_combinacion,
          dia_ciclo: parseInt(detalleForm.dia_ciclo),
          id_turno: parseInt(detalleForm.id_turno),
        },
      ]);
      if (error) throw error;
      setDetalleForm({ dia_ciclo: '', id_turno: '' });
      await loadData();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const deleteDetalle = async (id) => {
    try {
      const { error } = await supabase
        .from('detalle_combinacion')
        .delete()
        .eq('id_detalle', id);
      if (error) throw error;
      await loadData();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  if (loading) return <div className="text-center py-8">Cargando...</div>;

  const selectedDetalles = detalles.filter((d) => d.id_combinacion === selectedCombo?.id_combinacion);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Combinaciones</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          {showForm ? 'Cancelar' : '+ Nueva Combinación'}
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
          <textarea
            placeholder="Descripción"
            value={formData.descripcion}
            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition font-semibold"
          >
            Guardar
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Combinaciones</h3>
          <div className="space-y-2">
            {combinaciones.map((combo) => (
              <button
                key={combo.id_combinacion}
                onClick={() => setSelectedCombo(combo)}
                className={`w-full text-left p-3 rounded-lg border transition ${
                  selectedCombo?.id_combinacion === combo.id_combinacion
                    ? 'bg-blue-50 border-blue-500'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="font-semibold">{combo.nombre}</p>
                <p className="text-sm text-gray-600">{combo.descripcion}</p>
              </button>
            ))}
          </div>
        </div>

        {selectedCombo && (
          <div>
            <h3 className="text-lg font-semibold mb-4 text-gray-900">Detalles</h3>
            <form onSubmit={handleAddDetalle} className="bg-gray-50 p-4 rounded-lg mb-4 space-y-3">
              <input
                type="number"
                placeholder="Día del ciclo"
                min="1"
                value={detalleForm.dia_ciclo}
                onChange={(e) => setDetalleForm({ ...detalleForm, dia_ciclo: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <select
                value={detalleForm.id_turno}
                onChange={(e) => setDetalleForm({ ...detalleForm, id_turno: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Seleccionar turno</option>
                {turnos.map((turno) => (
                  <option key={turno.id_turno} value={turno.id_turno}>
                    {turno.nombre}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition font-semibold"
              >
                Agregar
              </button>
            </form>

            <div className="space-y-2">
              {selectedDetalles.map((detalle) => (
                <div key={detalle.id_detalle} className="bg-white p-3 rounded border flex justify-between items-center">
                  <span className="text-sm">
                    Día {detalle.dia_ciclo} - {turnos.find((t) => t.id_turno === detalle.id_turno)?.nombre}
                  </span>
                  <button
                    onClick={() => deleteDetalle(detalle.id_detalle)}
                    className="text-red-500 hover:text-red-700 text-sm font-semibold"
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
