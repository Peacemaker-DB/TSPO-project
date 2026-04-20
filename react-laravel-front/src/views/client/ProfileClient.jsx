import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { Link, Outlet } from "react-router-dom";
import { useStateContext } from "../../context/ContextProvider.jsx";
import { jwtDecode } from "jwt-decode";
import '../../styles.css';

export default function ProfileClient() {
  const [allergens, setAllergens] = useState([]);
  const [allergens_users, setAllergensUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const { setNotification } = useStateContext();
  const [userData, setUserData] = useState(null);
  const [user, setUser] = useState({
    id: null,
    name: '',
    phone_number: '',
    email: '',
    role: '',
    password: '',
    password_confirmation: ''
  });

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
      getAllergen();
      getAllergen_Users();
      getUser();
    }
  }, [userData]);

  const onDeleteClick = user => {
    if (!window.confirm("Вы уверены, что хотите удалить свой профиль?")) {
      return;
    }
    axiosClient.delete(`/users/${user}`)
      .then(() => {
        setNotification('Пользователь был успешно удален');
      })
      .catch(error => {
        console.error('Ошибка удаления:', error);
      });
  }

  const getAllergen = () => {
    setLoading(true);
    axiosClient.get(`/user/allergens`)
      .then(({ data }) => {
        setLoading(false);
        setAllergens(data.data);
      })
      .catch(error => {
        setLoading(false);
        console.error('Ошибка загрузки аллергенов:', error);
      });
  }

  const getUser = () => {
    if (!userData) return;

    setLoading(true);
    axiosClient.get(`/user/users/${userData}`)
      .then(({ data }) => {
        setLoading(false);
        setUser(data);
      })
      .catch(error => {
        setLoading(false);
        console.error('Ошибка загрузки пользователя:', error);
      });
  }

  const getAllergen_Users = () => {
    setLoading(true);
    axiosClient.get(`/user/allergen_user`)
      .then(({ data }) => {
        setLoading(false);
        setAllergensUsers(data.data);
      })
      .catch(error => {
        setLoading(false);
        console.error('Ошибка загрузки связей аллергенов:', error);
      });
  }

  const getAllergenIdsByUsers = (userId) => {
    return allergens_users.filter(au => au.id_user === userId)
      .map(au => au.id_allergen)
      .join(', ');
  };

  const getNameAllergenByIds = (allergensId) => {
    if (!allergensId) return '';
    const idArray = allergensId.split(', ').map(Number);
    return allergens.filter(a => idArray.includes(a.id))
      .map(a => a.name)
      .join(', ');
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
              <th>Роль</th>
              <th>Аллергены</th>
              <th>Названия</th>
              <th>Действия</th>
            </tr>
          </thead>
          {loading && (
            <tbody>
              <tr>
                <td colSpan="9" className="text-center">
                  Загрузка...
                </td>
              </tr>
            </tbody>
          )}
          {!loading && (
            <tbody>
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.phone_number}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td className="ids-list">{getAllergenIdsByUsers(user.id)}</td>
                <td className="names-list">
                  {getNameAllergenByIds(getAllergenIdsByUsers(user.id))}
                </td>
                <td>
                  <Link to={`${user.id}`} className="btn btn-secondary">Изменить</Link>
                  <button
                    onClick={ev => onDeleteClick(user.id)}
                    className="btn btn-danger"
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            </tbody>
          )}
        </table>
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  )
}