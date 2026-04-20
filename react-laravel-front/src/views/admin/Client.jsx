import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { Link, Outlet } from "react-router-dom";
import { useStateContext } from "../../context/ContextProvider.jsx";
import '../../styles.css';
export default function Client() {
  const [users, setUsers] = useState([]);
  const [allergens, setAllergens] = useState([]);
  const [allergens_users, setAllergensUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const { setNotification } = useStateContext()

  useEffect(() => {
    getClients();
    getAllergen();
    getAllergen_Users();
  }, [])

  const onDeleteClick = user => {
    if (!window.confirm("Вы уверены, что хотите удалить этого пользователя?")) {
      return
    }
    axiosClient.delete(`/users/${user.id}`)
      .then(() => {
        setNotification('Пользователь был успешно удален')
        getClients()
      })
  }

  const getClients = () => {
    setLoading(true)
    axiosClient.get('/users')
      .then(({ data }) => {
        setLoading(false)
        setUsers(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const getAllergen = () => {
    setLoading(true);
    axiosClient.get('/allergens')
      .then(({ data }) => {
        setLoading(false);
        setAllergens(data.data);
      })
      .catch(() => {
        setLoading(false);
      });
  }

  const getAllergen_Users = () => {
    setLoading(true);
    axiosClient.get('/allergen_user')
      .then(({ data }) => {
        setLoading(false);
        setAllergensUsers(data.data);
      })
      .catch(() => {
        setLoading(false);
      });
  }


  const getAllergenIdsByUsers = (userId) => {
    return allergens_users.filter(au => au.id_user === userId).map(au => au.id_allergen).join(', ');
  };

  const getNameAllergenByIds = (allergensId) => {
    if (!allergensId) return '';
    const idArray = allergensId.split(', ').map(Number);
    return allergens.filter(a => idArray.includes(a.id)).map(a => a.name).join(', ');
  };

  return (
    <div className="dishes-table">
      <div className="table-header">
        <h1>Клиенты</h1>
        <Link to="new" className="btn btn-primary">
          Добавить нового клиента
        </Link>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Имя</th>
            <th>Телефон</th>
            <th>Email</th>
            <th>Роль</th>
            <th>Аллергены (ID)</th>
            <th>Аллергены (Названия)</th>
            <th>Дата создания</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="9" className="loading">
                Загрузка...
              </td>
            </tr>
          ) : (
            users.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.name}</td>
                <td>{u.phone_number}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td className="ids-list">{getAllergenIdsByUsers(u.id)}</td>
                <td className="names-list">
                  {getNameAllergenByIds(getAllergenIdsByUsers(u.id))}
                </td>
                <td>{new Date(u.created_at).toLocaleDateString()}</td>
                <td className="actions">
                  <Link to={`${u.id}`} className="btn btn-secondary">
                    Изменить
                  </Link>
                  <button
                    onClick={ev => onDeleteClick(u)}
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
      <main>
        <Outlet />
      </main>
    </div>
  )
}