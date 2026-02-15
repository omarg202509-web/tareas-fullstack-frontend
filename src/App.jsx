import { useState, useEffect } from 'react';

function App() {
  const [tareas, setTareas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [nuevoTitulo, setNuevoTitulo] = useState('');
  const [nuevaDescripcion, setNuevaDescripcion] = useState('');
  const [creando, setCreando] = useState(false);
  const [formError, setFormError] = useState('');

  const cargarTareas = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('http://localhost:8080/api/tareas');
      if (!res.ok) throw new Error('Error al cargar');
      const data = await res.json();
      setTareas(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarTareas();
  }, []);

  const agregarTarea = async (e) => {
    e.preventDefault();
    if (!nuevoTitulo.trim()) {
      setFormError('El título es obligatorio');
      return;
    }
    setFormError('');
    setCreando(true);
    try {
      const res = await fetch('http://localhost:8080/api/tareas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titulo: nuevoTitulo, descripcion: nuevaDescripcion, completada: false }),
      });
      if (!res.ok) throw new Error('Error al crear');
      const nueva = await res.json();
      setTareas([...tareas, nueva]);
      setNuevoTitulo('');
      setNuevaDescripcion('');
    } catch (err) {
      setError(err.message);
    } finally {
      setCreando(false);
    }
  };

  const toggleCompletada = async (id, nuevoEstado) => {
    const tarea = tareas.find(t => t.id === id);
    if (!tarea) return;
    try {
      const res = await fetch(`http://localhost:8080/api/tareas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titulo: tarea.titulo, descripcion: tarea.descripcion, completada: nuevoEstado }),
      });
      if (!res.ok) throw new Error('Error al actualizar');
      const actualizada = await res.json();
      setTareas(tareas.map(t => t.id === id ? actualizada : t));
    } catch (err) {
      setError(err.message);
    }
  };

  const eliminarTarea = async (id) => {
    if (!confirm('¿Eliminar?')) return;
    try {
      const res = await fetch(`http://localhost:8080/api/tareas/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar');
      setTareas(tareas.filter(t => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8">
          <h1 className="text-4xl font-bold text-center drop-shadow-md">
            Lista de Tareas - Práctica Full-Stack
          </h1>
        </div>

        {/* Formulario */}
        <div className="p-8 border-b border-gray-200">
          <form onSubmit={agregarTarea} className="space-y-5">
            <input
              type="text"
              placeholder="Título de la tarea (obligatorio)"
              value={nuevoTitulo}
              onChange={(e) => setNuevoTitulo(e.target.value)}
              className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400 shadow-sm"
            />
            <textarea
              placeholder="Descripción (opcional)"
              value={nuevaDescripcion}
              onChange={(e) => setNuevaDescripcion(e.target.value)}
              rows={4}
              className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400 shadow-sm resize-y"
            />
            <button
              type="submit"
              disabled={creando || !nuevoTitulo.trim()}
              className={`w-full py-4 px-6 rounded-xl text-white font-semibold text-lg transition-all duration-200 shadow-md ${
                creando || !nuevoTitulo.trim()
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
              }`}
            >
              {creando ? 'Creando...' : 'Agregar Tarea'}
            </button>
            {formError && <p className="text-red-600 text-center font-medium">{formError}</p>}
          </form>
        </div>

        {/* Lista */}
        <div className="p-8">
          {loading && <p className="text-center text-blue-600 text-xl font-medium animate-pulse">Cargando tareas...</p>}
          {error && <p className="text-center text-red-600 text-xl font-bold">Error: {error}</p>}

          {!loading && !error && (
            <>
              {tareas.length === 0 ? (
                <p className="text-center text-gray-500 text-xl py-12">No hay tareas aún. ¡Agrega una arriba!</p>
              ) : (
                <ul className="space-y-6">
                  {tareas.map((tarea) => (
                    <li
                      key={tarea.id}
                      className={`p-6 rounded-xl border shadow-md transition-all duration-300 hover:shadow-xl hover:scale-[1.02] ${
                        tarea.completada ? 'bg-green-50 border-green-300' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                        <div className="flex-1">
                          <h3 className={`text-xl font-semibold ${tarea.completada ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                            {tarea.titulo}
                          </h3>
                          {tarea.descripcion && <p className="text-gray-700 mt-2">{tarea.descripcion}</p>}
                        </div>
                        <span className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
                          tarea.completada ? 'bg-green-200 text-green-800' : 'bg-yellow-200 text-yellow-800'
                        }`}>
                          {tarea.completada ? 'Completada' : 'Pendiente'}
                        </span>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          onClick={() => toggleCompletada(tarea.id, !tarea.completada)}
                          className={`px-6 py-3 rounded-xl text-white font-medium transition-colors duration-200 ${
                            tarea.completada
                              ? 'bg-green-600 hover:bg-green-700'
                              : 'bg-yellow-500 hover:bg-yellow-600'
                          }`}
                        >
                          {tarea.completada ? 'Desmarcar' : 'Completar'}
                        </button>
                        <button
                          onClick={() => eliminarTarea(tarea.id)}
                          className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors duration-200"
                        >
                          Eliminar
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;