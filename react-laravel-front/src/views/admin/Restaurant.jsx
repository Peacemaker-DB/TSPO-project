import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { Link, Outlet } from "react-router-dom";
import { useStateContext } from "../../context/ContextProvider.jsx";
import '../../styles.css';
export default function Restaurant() {
  const [restaurant, setRestaurant] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(false);
  const { setNotification } = useStateContext()

  useEffect(() => {
    getRestaurants();
    getDishes();
  }, [])

  const onDeleteClick = user => {
    if (!window.confirm("Вы уверены, что хотите удалить этот Ресторан?")) {
      return
    }
    axiosClient.delete(`/restaurant/${user.id}`)
      .then(() => {
        setNotification('Ресторан был успешно удален')
        getRestaurants()
      })
  }

  const getRestaurants = () => {
    setLoading(true)
    axiosClient.get('/restaurant')
      .then(({ data }) => {
        setLoading(false)
        setRestaurant(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const getDishes = () => {
    axiosClient.get('/dishes')
      .then(({ data }) => {
        setLoading(false)
        setDishes(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const getDishesIdsByRestaurant = (restaurantId) => {
    return dishes.filter(di => di.id_restaurant === restaurantId).map(di => di.id).join(', ');
  };

  const getNameIngredienByIds = (dishesId) => {
    if (!dishesId) return '';
    const idArray = dishesId.split(', ').map(Number);
    return dishes.filter(a => idArray.includes(a.id)).map(a => a.name).join(', ');
  };

  return (
    <div className="dishes-table">
      <div className="table-header">
        <h1>Рестораны</h1>
        <Link to="new" className="btn btn-primary">
          Добавить новый Ресторан
        </Link>
      </div>

      <main>
        <Outlet />
      </main>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Имя</th>
            <th>Телефон</th>
            <th>Email</th>
            <th>Роль</th>
            <th>Юр. Инф</th>
            <th>Дата создания</th>
            <th>ID Блюд</th>
            <th>Названия блюд</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="10" className="loading">
                Загрузка...
              </td>
            </tr>
          ) : (
            restaurant.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.name}</td>
                <td>{r.phone_number}</td>
                <td>{r.email}</td>
                <td>{r.role}</td>
                <td className="truncate">{r.about}</td>
                <td>{new Date(r.created_at).toLocaleDateString()}</td>
                <td className="ids-list">{getDishesIdsByRestaurant(r.id)}</td>
                <td className="names-list">
                  {getNameIngredienByIds(getDishesIdsByRestaurant(r.id))}
                </td>
                <td className="actions">
                  <Link
                    to={`testSafeD/${r.id}`}
                    className="btn btn-secondary"
                  >
                    Безопасное меню
                  </Link>
                  <Link
                    to={`${r.id}`}
                    className="btn btn-secondary"
                  >
                    Изменить
                  </Link>
                  <button
                    onClick={ev => onDeleteClick(r)}
                    className="btn btn-danger"
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}