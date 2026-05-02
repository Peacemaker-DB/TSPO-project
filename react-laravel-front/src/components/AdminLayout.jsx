import { useState, useEffect } from 'react';
import { Link, Navigate, Outlet } from "react-router-dom";
import { useStateContext } from "../context/ContextProvider.jsx";
import axiosClient from "../axios-client.js";
import '../styles.css';

export default function AdminLayout() {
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

  const { user, token, setToken, notification } = useStateContext();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  if (!token) {
    return <Navigate to="/login" />
  }



  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const onLogout = ev => {
    ev.preventDefault()

    axiosClient.post('/user/logout')
      .then(() => {
        setToken(null)
      })
  }

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <h2>Админ-панель</h2>
        <nav>
          <Link to="/admin/dashboard">Панель управления</Link>
          <Link to="/admin/clients">Пользователи</Link>
          <Link to="/admin/restaurant">Рестораны</Link>
          <Link to="/admin/dishes">Блюда</Link>
          <Link to="/admin/ingredients">Ингредиенты</Link>
          <Link to="/admin/allergen">Аллергены</Link>
          <Link to="/admin/review-sources">Источники отзывов</Link>
          <Link to="/admin/analytics-criteria">Критерии аналитики</Link>
          <Link to="/admin/restaurant-analytics">Аналитика ресторанов</Link>
          <Link to="/">Тест страница</Link>
        </nav>
      </aside>

      <button className="sidebar-toggle" onClick={toggleSidebar}>☰</button>
      <div className="admin-main">
        <header className="admin-header">
          <span style={{ color: 'var(--text)' }}>{user.name}</span>
          <a onClick={onLogout} className="logout-link">Выйти</a>
        </header>
        <div className="table-wrapper">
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
  )
}