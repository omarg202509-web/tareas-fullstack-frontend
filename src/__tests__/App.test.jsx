// src/__tests__/App.test.jsx
import { render, screen } from '@testing-library/react';
import App from '../App';

describe('App Component', () => {
  it('renders the main title correctly', () => {
    render(<App />);
    
    // Busca el título por texto (usa el texto exacto que tengas en tu h1)
    const titleElement = screen.getByText(/Lista de Tareas - Práctica Full-Stack/i);
    
    expect(titleElement).toBeInTheDocument();
    expect(titleElement).toHaveClass('text-4xl'); // ejemplo si usas Tailwind
  });

  it('shows loading message when loading is true', () => {
    render(<App />); // En tu código, loading inicia en true
    
    const loadingText = screen.getByText(/Cargando tareas.../i);
    expect(loadingText).toBeInTheDocument();
  });
});