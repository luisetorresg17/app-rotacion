import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function Rotacion() {
  const [asignaciones, setAsignaciones] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const { data: asignacionesData } = await supabase
        .from('asignacion_turno')
        .select('*, usuario(*), turno(*)')
        .eq('fecha', selectedDate);

      const { data: usuariosData } = await supabase
        .from('usuario')
        .select('*')
        .eq('activo', 1);

      const { data: turnosData } = await supabase.from('turno').select('*');

      setAsignaciones(asignacionesData || []);
      setUsuarios(usuariosData || []);
      setTurnos(turnosData || []);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignTurno = async (usuarioId, turnoId) => {
    try {
      const existing = asignaciones.find((a) => a.id_usuario === usuarioId);

      if (existing) {
        const { error } = await supabase
          .from('asignacion_turno')
          .update({ id_turno: turnoId })
          .eq('id_asignacion', existing.id_asignacion);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('asignacion_turno').insert([
          {
            id_usuario: usuarioId,
            fecha: selectedDate,
            id_turno: turnoId,
          },
        ]);
        if (error) throw error;
      }
      await loadData();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleRemoveAsignacion = async (asignacionId) => {
    try {
      const { error } = await supabase
        .from('asignacion_turno')
        .delete()
        .eq('id_asignacion', asignacionId);
      if (error) throw error;
      await loadData();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  if (loading) return <div className="text-center py-8">Cargando...</div>;

  return (
    <div>
      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Seleccionar fecha
        </label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Rotación para {new Date(selectedDate).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Usuarios</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {usuarios.map((usuario) => {
              const asignacion = asignaciones.find((a) => a.id_usuario === usuario.id_usuario);
              const turno = asignacion ? turnos.find((t) => t.id_turno === asignacion.id_turno) : null;

              return (
                <div
                  key={usuario.id_usuario}
                  className="bg-white p-3 rounded border flex items-center justify-between"
                  style={{ borderLeftColor: turno?.color || '#e5e7eb', borderLeftWidth: '4px' }}
                >
                  <div>
                    <p className="font-semibold text-sm text-gray-900">{usuario.nombre}</p>
                    <p className="text-xs text-gray-600">{usuario.cargo}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {turno && (
                      <button
                        onClick={() => handleRemoveAsignacion(asignacion.id_asignacion)}
                        className="text-red-500 hover:text-red-700 font-semibold text-sm"
                      >
                        ✕
                      </button>
                    )}
                    <select
                      value={asignacion?.id_turno || ''}
                      onChange={(e) => handleAssignTurno(usuario.id_usuario, parseInt(e.target.value))}
                      className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Sin turno</option>
                      {turnos.map((turno) => (
                        <option key={turno.id_turno} value={turno.id_turno}>
                          {turno.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Resumen de Turnos</h3>
          <div className="space-y-3">
            {turnos.map((turno) => {
              const count = asignaciones.filter((a) => a.id_turno === turno.id_turno).length;
              const assignedUsers = asignaciones
                .filter((a) => a.id_turno === turno.id_turno)
                .map((a) => usuarios.find((u) => u.id_usuario === a.id_usuario));

              return (
                <div
                  key={turno.id_turno}
                  className="bg-white p-4 rounded border"
                  style={{ borderLeftColor: turno.color, borderLeftWidth: '4px' }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900">{turno.nombre}</h4>
                    <span className="bg-gray-200 text-gray-900 px-2 py-1 rounded text-xs font-bold">
                      {count} persona{count !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-2">
                    {turno.hora_inicio} - {turno.hora_fin}
                  </p>
                  <div className="space-y-1">
                    {assignedUsers.map((usuario) => (
                      <p key={usuario.id_usuario} className="text-xs text-gray-700">
                        • {usuario.nombre}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
