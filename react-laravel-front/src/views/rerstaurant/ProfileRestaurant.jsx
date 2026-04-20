import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { useStateContext } from "../../context/ContextProvider.jsx";
import { jwtDecode } from "jwt-decode";
import '../../styles.css';

export default function ProfileRestaurant() {
  const [loading, setLoading] = useState(false);
  const { setNotification } = useStateContext();
  const [userData, setUserData] = useState(null);
  const [restaurant, setRestaurant] = useState({
    id: null,
    name: '',
    phone_number: '',
    email: '',
    role: '',
    about: '',
    password: '',
    password_confirmation: ''
  })

  useEffect(() => {
    const token = localStorage.getItem('ACCESS_TOKEN');

    if (!token) {
      return;
    }

    try {
      const decodedToken = jwtDecode(token);
      setUserData(decodedToken.sub);
    } catch (e) {
    }
  }, []);

  useEffect(() => {
    if (userData) {
      getRestaurants();
    }
  }, [userData]);


  const getRestaurants = () => {
    setLoading(true)
    axiosClient.get(`/restaurant/restaurant/${userData}`)
      .then(({ data }) => {
        setLoading(false)
        setRestaurant(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }


  const handleDeleteRestaurant = () => {
    if (!window.confirm('Вы уверены, что хотите удалить профиль ресторана? Это действие необратимо.')) {
      return;
    }

    axiosClient.delete(`/restaurant/restaurant/${restaurant.id}`)
      .then(() => {
        setNotification('Профиль ресторана удалён');
        window.location.href = '/';
      })
      .catch(() => {
        setNotification('Ошибка при удалении ресторана');
      });
  };

  return (
    <div className="dishes-table">
      <div>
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

              <tr key={restaurant.id}>
                <td>{restaurant.name}</td>
                <td>{restaurant.phone_number}</td>
                <td>{restaurant.email}</td>
                <td>{restaurant.about}</td>
                <td><button
                  onClick={handleDeleteRestaurant}
                  className="btn btn-danger mt-4"
                >
                  Удалить профиль ресторана
                </button></td>
              </tr>
            </tbody>
          }
        </table>
      </div>
    </div>
  )
}