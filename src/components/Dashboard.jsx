import { useState } from 'react';
import Usuarios from './Usuarios';
import Combinaciones from './Combinaciones';
import Turnos from './Turnos';
import Rotacion from './Rotacion';
import { supabase } from '../lib/supabase';

export default function Dashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('rotacion');

  const tabs = [
    { id: 'rotacion', label: 'Rotación', icon: '📅' },
    { id: 'usuarios', label: 'Usuarios', icon: '👥' },
    { id: 'turnos', label: 'Turnos', icon: '⏰' },
    { id: 'combinaciones', label: 'Combinaciones', icon: '🔄' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Rotación de Personal</h1>
          <button
            onClick={() => {
              supabase.auth.signOut();
              onLogout();
            }}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
          >
            Cerrar Sesión
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-2 mb-8 bg-white rounded-lg shadow p-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          {activeTab === 'rotacion' && <Rotacion />}
          {activeTab === 'usuarios' && <Usuarios />}
          {activeTab === 'turnos' && <Turnos />}
          {activeTab === 'combinaciones' && <Combinaciones />}
        </div>
      </div>
    </div>
  );
}
