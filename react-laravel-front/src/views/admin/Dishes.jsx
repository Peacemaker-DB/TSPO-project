import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { Link, Outlet } from "react-router-dom";
import { useStateContext } from "../../context/ContextProvider.jsx";
import '../../styles.css';
function DishesTable() {
  const [dishes, setDishes] = useState([]);
  const [restaurants, setRestaurans] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [dishes_ingredients, setDishesIngredients] = useState([]);
  const [loading, setLoading] = useState(false);
  const { setNotification } = useStateContext()

  useEffect(() => {
    getDishes();
    console.log(dishes)
    getRestaurans();
    getIngredients();
    getDishesIngredients();
  }, [])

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

  const getRestaurans = () => {
    setLoading(true)
    axiosClient.get('/restaurant')
      .then(({ data }) => {
        setLoading(false)
        setRestaurans(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const getIngredients = () => {
    axiosClient.get('/ingredients')
      .then(({ data }) => {
        setLoading(false)
        setIngredients(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const getDishesIngredients = () => {
    axiosClient.get('/dishes_ingredients')
      .then(({ data }) => {
        setLoading(false)
        setDishesIngredients(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const onDeleteClick = dish => {
    if (!window.confirm("Вы уверены, что хотите удалить это блюдо?")) {
      return
    }
    console.log(String(dish));
    axiosClient.delete(`/dishes/${dish}`)
      .then(() => {
        setNotification('Блюдо был успешно удалено')
        getDishes();
      })
  }

  const getIngredientIdsByDish = (dishId) => {
    return dishes_ingredients.filter(di => di.id_dishes === dishId).map(di => di.id_ingredients).join(', ');
  };

  const getNameIngredienByIds = (ingredienId) => {
    if (!ingredienId) return '';
    const idArray = ingredienId.split(', ').map(Number);
    return ingredients.filter(a => idArray.includes(a.id)).map(a => a.name).join(', ');
  };

  return (
    <div className="dishes-table">
      <div className="table-header">
        <h1>Блюда и Связи с Ингредиентами</h1>
        <Link to="new" className="btn btn-primary">
          Добавить новое Блюдо
        </Link>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Название</th>
            <th>Тип</th>
            <th>Описание</th>
            <th>Цена</th>
            <th>Наличие</th>
            <th>Картинка</th>
            <th>ID Ресторана</th>
            <th>Название Ресторана</th>
            <th>ID Ингредиентов</th>
            <th>Названия Ингредиентов</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="12" className="loading">
                Загрузка...
              </td>
            </tr>
          ) : (
            dishes.map(dish => {
              const restaurant = restaurants.find(r => r.id === dish.id_restaurant);
              return (
                <tr key={dish.id}>
                  <td>{dish.id}</td>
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
                  <td>{dish.id_restaurant}</td>
                  <td>{restaurant?.name || "Неизвестно"}</td>
                  <td className="ids-list">
                    {getIngredientIdsByDish(dish.id)}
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
              );
            })
          )}
        </tbody>
      </table>

      <main>
        <Outlet />
      </main>
    </div>
  );


}
export default DishesTable;