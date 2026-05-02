import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { Link, Outlet } from "react-router-dom";
import { useStateContext } from "../../context/ContextProvider.jsx";
import { jwtDecode } from "jwt-decode";
import '../../styles.css';

function DishesRestaurant() {
  const [dishes, setDishes] = useState([]);
  const [userData, setUserData] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [dishesIngredients, setDishesIngredients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ name: '', type: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [hasMore, setHasMore] = useState(true);
  const { setNotification } = useStateContext();

  useEffect(() => {
    const token = localStorage.getItem('ACCESS_TOKEN');
    if (!token) return;
    try {
      const decodedToken = jwtDecode(token);
      setUserData(decodedToken.sub);
    } catch (e) {
      console.error("Ошибка при декодировании токена", e);
    }
  }, []);

  useEffect(() => {
    if (userData) {
      getIngredients();
      getDishesIngredients();
      getDishes(1);
    }
  }, [userData]);

  useEffect(() => {
    if (userData) {
      setCurrentPage(1);
      getDishes(1);
    }
  }, [filters]);

  const getIngredients = () => {
    axiosClient.get('/restaurant/ingredients')
      .then(({ data }) => setIngredients(data.data));
  };

  const getDishesIngredients = () => {
    axiosClient.get('/restaurant/dishes_ingredients')
      .then(({ data }) => setDishesIngredients(data.data));
  };

  const getDishes = async (page = 1) => {
    setLoading(true);
    const params = {
      page,
      id_restaurant: userData,
      per_page: pageSize,
      ...filters
    };

    try {
      const { data } = await axiosClient.get('/restaurant/dishes', { params });
      const newDishes = data.data;
      setDishes(prev => (page === 1 ? newDishes : [...prev, ...newDishes]));
      setHasMore(data.meta.current_page < data.meta.last_page);
    } catch (error) {
      console.error("Ошибка при загрузке блюд", error);
    } finally {
      setLoading(false);
    }
  };

  const onDeleteClick = (dishId) => {
    if (!window.confirm("Вы уверены, что хотите удалить это блюдо?")) return;
    axiosClient.delete(`/restaurant/dishes/${String(dishId)}`)
      .then(() => {
        setNotification('Блюдо успешно удалено');
        getDishes(1);
      });
  };

  const getIngredientIdsByDish = (dishId) => {
    return dishesIngredients
      .filter(di => di.id_dishes === dishId)
      .map(di => di.id_ingredients)
      .join(', ');
  };

  const getNameIngredienByIds = (ingredientIds) => {
    if (!ingredientIds) return '';
    const idArray = ingredientIds.split(', ').map(Number);
    return ingredients
      .filter(a => idArray.includes(a.id))
      .map(a => a.name)
      .join(', ');
  };

  return (
    <div className="dishes-table">
      <div className="table-header">
        <h1>Блюда с Ингредиентами</h1>
        <Link to="new">Добавить новое Блюдо</Link>
      </div>

      <div className="filters-container">
        <input
          type="text"
          placeholder="Фильтр по названию"
          value={filters.name}
          onChange={e => setFilters({ ...filters, name: e.target.value })}
        />
        <input
          type="text"
          placeholder="Фильтр по типу"
          value={filters.type}
          onChange={e => setFilters({ ...filters, type: e.target.value })}
        />
      </div>

      <table>
        <thead>
          <tr>
            <th>Название</th>
            <th>Тип</th>
            <th>Описание</th>
            <th>Цена</th>
            <th>Наличие</th>
            <th>Картинка</th>
            <th>Названия Ингредиентов</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {loading && currentPage === 1 ? (
            <tr><td colSpan="8" className="loading">Загрузка...</td></tr>
          ) : (
            dishes.map(dish => (
              <tr key={dish.id}>
                <td>{dish.name}</td>
                <td>{dish.type}</td>
                <td className="truncate">{dish.description}</td>
                <td className="price-cell">
                  {new Intl.NumberFormat('ru-RU').format(dish.price)}
                </td>
                <td>
                  <span style={{
                    color: dish.stop_list ? '#ff4444' : '#00c851',
                    fontWeight: 500
                  }}>
                    {dish.stop_list ? "Нет в наличии" : "Доступно"}
                  </span>
                </td>
                <td>
                  <div className="image-container">
                    {dish.image ? (
                      <img
                        src={`${process.env.REACT_APP_API_URL}/${dish.image}`}
                        alt={dish.name}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="image-placeholder">
                        Изображение отсутствует
                      </div>
                    )}
                  </div>
                </td>
                <td className="names-list">
                  {getNameIngredienByIds(getIngredientIdsByDish(dish.id))}
                </td>
                <td className="actions">
                  <Link to={`${dish.id}`} className="btn btn-secondary">
                    Изменить
                  </Link>
                  <button
                    onClick={() => onDeleteClick(dish.id)}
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

      {hasMore && (
        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <button
            onClick={() => {
              const nextPage = currentPage + 1;
              getDishes(nextPage);
              setCurrentPage(nextPage);
            }}
            className="load-more-button"
          >
            Показать ещё
          </button>
        </div>
      )}

      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default DishesRestaurant;
