import { useState, useEffect } from 'react';
import { Link, Navigate, Outlet } from "react-router-dom";
import { useStateContext } from "../context/ContextProvider.jsx";
import axiosClient from "../axios-client.js";
import '../styles.css';

export default function RestaurantLayout() {
  const { user, token, setUser, setToken, notification } = useStateContext();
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

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };


  if (!token) {
    return <Navigate to="/restaurant/login" />
  }

  const onLogout = ev => {
    ev.preventDefault()

    axiosClient.post('/restaurant/logout')
      .then(() => {
        setUser({})
        setToken(null)
      })
  }

  return (
    <div id="guestLayout">
      <header className="main-header">
        <h1 className="slocan">Web-сервис агрегации ресторанов и блюд для аллергиков</h1>
        <div className="user-type-switcher">
          <span style={{ color: 'var(--text)' }}>{user.name}</span>
          <a onClick={onLogout} className="logout-link">Выйти</a>
        </div>
      </header>

      <div className="admin-layout">
        <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <h2 style={{ marginBottom: '20px', color: 'var(--white)' }}>Меню ресторана</h2>
          <nav>
            <Link to="/restaurant/dishes">Блюда</Link>
            <Link to="/restaurant/analytics">Аналитика отзывов</Link>
            <Link to="/restaurant/profile">Профиль</Link>
          </nav>
        </aside>
        <button className="sidebar-toggle" onClick={toggleSidebar}>☰</button>
        <div class="table-wrapper">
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
          >↑</button>
        </div>
      </div>

      <footer className="main-footer">
        <p>© 2025 Web-сервис агрегации ресторанов и блюд для аллергиков. </p>
        <p>Автор Борисов Денис Александрович ИКБО-02-21</p>
      </footer>
    </div>
  )
}/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Авторизоваться как ресторан.

2. Открыть:
   http://localhost:3000/restaurant/dishes

3. В левом меню должна появиться ссылка:
   Аналитика отзывов

4. При нажатии должен открываться маршрут:
   /restaurant/analytics

5. Важно:
   class заменён на className, потому что в React используется className.
*/