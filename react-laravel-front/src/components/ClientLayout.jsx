import { useState, useEffect } from 'react';
import { Link, Navigate, Outlet } from "react-router-dom";
import { useStateContext } from "../context/ContextProvider.jsx";
import axiosClient from "../axios-client.js";
import '../styles.css';

export default function ClientLayout() {
  const { token, setUser, setToken, notification } = useStateContext();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.pageYOffset > 200);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!token) {
    return <Navigate to="/login" />;
  }

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const onLogout = ev => {
    ev.preventDefault();

    axiosClient.post('/user/logout')
      .then(() => {
        setUser({});
        setToken(null);
      });
  };

  return (
    <div id="guestLayout">
      <header className="main-header">
        <h1 className="slocan">Web-сервис агрегации ресторанов и блюд для аллергиков</h1>

        <div className="user-type-switcher">
          <button className="user-type-btn" onClick={onLogout}>Выйти</button>
        </div>
      </header>

      <div className="admin-layout">
        <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <h2>Меню клиента</h2>

          <nav>
            <Link to="/client/dashboard">Рестораны</Link>
            <Link to="/client/profile">Профиль</Link>
          </nav>
        </aside>

        <button className="sidebar-toggle" onClick={toggleSidebar} aria-label="Меню">☰</button>

        <div className="table-wrapper">
          <div className="admin-main">
            <main>
              <Outlet />
            </main>
          </div>

          {notification && <div className="notification">{notification}</div>}

          <button
            className={`scroll-to-top ${showScrollTop ? 'visible' : ''}`}
            onClick={scrollToTop}
            aria-label="Наверх"
          >
            ↑
          </button>
        </div>
      </div>

      <footer className="main-footer">
        <p>© 2025 Web-сервис агрегации ресторанов и блюд для аллергиков.</p>
        <p>Борисов Денис Александрович, ИКБО-02-21</p>
      </footer>
    </div>
  );
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Авторизоваться как клиент.

2. Открыть:
   http://localhost:3000/client/dashboard

3. В левом меню должно быть:
   - Рестораны
   - Профиль

4. Важно:
   class заменён на className.
   Это исправляет React-предупреждение.
*/