import { useState } from 'react';
import { Outlet } from 'react-router-dom';

export default function GuestLayout() {
  const [userType, setUserType] = useState('client');

  return (
    <div id="guestLayout">
      <header className="main-header">
        <h1 className="slocan">Web-сервис агрегации ресторанов и блюд для аллергиков</h1>
        <div className="user-type-switcher">
          <button
            className={`user-type-btn ${userType === 'client' ? 'active' : ''}`}
            onClick={() => setUserType('client')}
            type="button"
          >
            Вход для клиентов
          </button>

          <button
            className={`user-type-btn ${userType === 'restaurant' ? 'active' : ''}`}
            onClick={() => setUserType('restaurant')}
            type="button"
          >
            Вход для ресторанов
          </button>
        </div>
      </header>

      <main className="main-content">
        <Outlet context={{ userType }} />
      </main>

      <footer className="main-footer">
        <p>© 2025 Web-сервис агрегации ресторанов и блюд для аллергиков. </p>
        <p>Автор Борисов Денис Александрович ИКБО-02-21</p>
      </footer>
    </div>
  );
}