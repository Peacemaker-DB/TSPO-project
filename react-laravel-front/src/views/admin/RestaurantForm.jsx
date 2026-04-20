import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { useStateContext } from "../../context/ContextProvider.jsx";
import '../../styles.css';
export default function RestaurantForm() {
  const navigate = useNavigate();
  let { id } = useParams();
  const [restaurant, setRestaurant] = useState({
    id: null,
    name: '',
    phone_number: '',
    email: '',
    role: 'restaurants',
    about: '',
    password: '',
    password_confirmation: ''
  })
  const [errors, setErrors] = useState(null)
  const [loading, setLoading] = useState(false)
  const { setNotification } = useStateContext()

  useEffect(() => {
    if (id) {
      setLoading(true)
      console.log(id)
      axiosClient.get(`/restaurant/${id}`)
        .then(({ data }) => {
          setLoading(false)
          setRestaurant(data.data)
        })
        .catch(() => {
          setLoading(false)
        })
    }
  }, [id])

  const onSubmit = ev => {
    ev.preventDefault()
    if (restaurant.id) {
      axiosClient.put(`/restaurant/${restaurant.id}`, restaurant)
        .then(() => {
          setNotification('Ресторан был успешно обновлен')
          navigate('/admin/restaurant')
        })
        .catch(err => {
          const response = err.response;
          if (response && response.status === 422) {
            setErrors(response.data.errors)
          }
        })
    } else {
      axiosClient.post('/restaurant', restaurant)
        .then(() => {
          setNotification('Ресторан был успешно создан')
          navigate('/admin/restaurant')
        })
        .catch(err => {
          const response = err.response;
          if (response && response.status === 422) {
            setErrors(response.data.errors)
          }
        })
    }
  }
  return (
    <>
      {restaurant.id && <h1>Обновить Ресторан: {restaurant.name}</h1>}
      {!restaurant.id && <h1>Новый Ресторан</h1>}

      <div className="card animated fadeInDown">
        {loading && <div className="loading">Загрузка...</div>}

        {errors && (
          <div className="alert">
            {Object.keys(errors).map(key => (
              <p key={key}>{errors[key][0]}</p>
            ))}
          </div>
        )}

        {!loading && (
          <form onSubmit={onSubmit} className="auth-form">
            <div className="form-group">
              <input
                value={restaurant.name}
                onChange={ev => setRestaurant({ ...restaurant, name: ev.target.value })}
                placeholder="Название ресторана"
                className="input"
              />
            </div>

            <div className="form-group">
              <input
                value={restaurant.phone_number}
                onChange={ev => setRestaurant({ ...restaurant, phone_number: ev.target.value })}
                placeholder="Номер телефона"
                className="input"
              />
            </div>

            <div className="form-group">
              <input
                value={restaurant.email}
                onChange={ev => setRestaurant({ ...restaurant, email: ev.target.value })}
                placeholder="Email"
                className="input"
              />
            </div>

            <div className="form-group">
              <textarea
                value={restaurant.about}
                onChange={ev => setRestaurant({ ...restaurant, about: ev.target.value })}
                placeholder="Юридическая информация"
                className="input"
                rows="3"
              />
            </div>


            <div className="form-group">
              <select
                value={restaurant.role}
                onChange={ev => setRestaurant({ ...restaurant, role: ev.target.value })}
                className="input"
              >
                <option value="restaurants">Подтверждение</option>
                <option value="no">Отказ</option>
              </select>
            </div>

            <div className="form-group">
              <input
                type="password"
                onChange={ev => setRestaurant({ ...restaurant, password: ev.target.value })}
                placeholder="Пароль"
                className="input"
              />
            </div>

            <div className="form-group">
              <input
                type="password"
                onChange={ev => setRestaurant({ ...restaurant, password_confirmation: ev.target.value })}
                placeholder="Подтверждение пароля"
                className="input"
              />
            </div>

            <button className="btn btn-primary" style={{ width: '100%' }}>
              Сохранить
            </button>
          </form>
        )}
      </div>
    </>
  )
}