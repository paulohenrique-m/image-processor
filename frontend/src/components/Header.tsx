import { useConnection } from '../hooks/useConnection';

export function Header() {
  const connected = useConnection();

  return (
    <header className="header">
      <div>
        <h1 className="header__title">Image Processor</h1>
        <p className="header__subtitle">Redimensionamento e compressão de imagens em fila</p>
      </div>
      <span className={`connection ${connected ? 'connection--on' : 'connection--off'}`}>
        <span className="dot" aria-hidden="true" />
        {connected ? 'Conectado' : 'Desconectado'}
      </span>
    </header>
  );
}
