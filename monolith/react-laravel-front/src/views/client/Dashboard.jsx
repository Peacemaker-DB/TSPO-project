import { useState, useEffect } from 'react';
import { Link, Outlet } from "react-router-dom";
import axiosClient from "../../axios-client.js";
import '../../styles.css';

function Dashboard() {
  const [restaurants, setRestaurans] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getRestaurants();
  }, [])
  const getRestaurants = () => {
    setLoading(true)
    axiosClient.get('user/restaurant')
      .then(({ data }) => {
        setLoading(false)
        setRestaurans(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  return (
    <div className="dashboard-container">
      <div className="table-header">
        <h1>Рестораны</h1>
      </div>
      <div>
        <main>
          <Outlet />
        </main>
        <div className="dishes-table">
          <table>

            <thead>
              <tr>
                <th>Имя</th>
                <th>Телефон</th>
                <th>Email</th>
                <th>Юр. Инф</th>
                <th>Действия</th>
              </tr>
            </thead>
            {loading &&
              <tbody>
                <tr>
                  <td colSpan="5" class="text-center">
                    Загрузка...
                  </td>
                </tr>
              </tbody>
            }
            {!loading &&
              <tbody>
                {restaurants.map(u => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.phone_number}</td>
                    <td>{u.email}</td>
                    <td>{u.about}</td>
                    <td className="actions">
                      <Link to={'SafeD/' + u.id} className="btn btn-secondary">Безопасное меню этого ресторана</Link>
                      &nbsp;
                    </td>
                  </tr>
                ))}
              </tbody>
            }
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;