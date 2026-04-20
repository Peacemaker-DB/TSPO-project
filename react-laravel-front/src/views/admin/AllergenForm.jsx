import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { useStateContext } from "../../context/ContextProvider.jsx";
import '../../styles.css';

export default function AllergenForm() {
  const navigate = useNavigate();
  const { id, clientID } = useParams();
  const [users, setUsers] = useState([]);
  const [allergens_users, setAllergensUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [allergen, setAllergen] = useState({
    id: null,
    name: '',
  });
  const [errors, setErrors] = useState(null);
  const [loading, setLoading] = useState(false);
  const { setNotification } = useStateContext();

  useEffect(() => {
    getUsers();
    getAllergenUsers();
    if (id) {
      setLoading(true);
      axiosClient.get(`/allergens/${id}`)
        .then(({ data }) => {
          setAllergen(data);
          const allergenUsers = allergens_users
            .filter(au => au.id_allergen === data.id)
            .map(au => au.id_user);
          setSelectedUsers(allergenUsers);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [id]);

  const getUsers = () => {
    setLoading(true);
    axiosClient.get('/user/users')
      .then(({ data }) => {
        setUsers(data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const getAllergenUsers = () => {
    axiosClient.get('/allergen_user')
      .then(({ data }) => {
        setAllergensUsers(data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();

    try {
      let response;
      if (allergen.id) {
        response = await axiosClient.put(`/allergens/${allergen.id}`, allergen);
        setNotification('Аллерген успешно обновлен');
      } else {
        response = await axiosClient.post('/allergens', allergen);
        setNotification('Аллерген успешно создан');
      }

      const allergenId = response.data.data?.id || allergen.id;
      await updateAllergenUsers(allergenId);

      if (clientID) {
        navigate(`/admin/clients/${clientID}`);
      } else {
        navigate('/admin/allergen');
      }
    } catch (err) {
      const response = err.response;
      if (response && response.status === 422) {
        setErrors(response.data.errors);
      }
    }
  };

  const updateAllergenUsers = async (allergenId) => {
    const currentUsers = allergens_users
      .filter(au => au.id_allergen === allergenId)
      .map(au => au.id_user);

    await Promise.all(
      allergens_users
        .filter(au => au.id_allergen === allergenId && !selectedUsers.includes(au.id_user))
        .map(au => axiosClient.delete(`/allergen_user/${au.id}`))
    );

    await Promise.all(
      selectedUsers
        .filter(userId => !currentUsers.includes(userId))
        .map(userId => axiosClient.post('/allergen_user', {
          id_allergen: allergenId,
          id_user: userId
        }))
    );
  };

  const onDeleteClick = (allergenUser) => {
    if (!window.confirm("Вы уверены, что хотите удалить эту связь?")) return;

    axiosClient.delete(`/allergen_user/${allergenUser.id}`)
      .then(() => {
        setAllergensUsers(allergens_users.filter(au => au.id !== allergenUser.id));
        setNotification('Связь успешно удалена');
      });
  };

  const getUserNameById = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Неизвестный пользователь';
  };

  return (
    <>
      {allergen.id && <h1>Обновить аллерген: {allergen.name}</h1>}
      {!allergen.id && <h1>Новый аллерген</h1>}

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
                value={allergen.name}
                onChange={ev => setAllergen({ ...allergen, name: ev.target.value })}
                placeholder="Название аллергена"
                className="input"
              />
            </div>

            <div className="form-group">
              <label>Связанные пользователи:</label>
              <select
                multiple
                value={selectedUsers}
                onChange={e => {
                  const options = Array.from(e.target.selectedOptions);
                  const values = options.map(option => option.value);
                  setSelectedUsers(values);
                }}
                className="input"
                style={{ height: '120px' }}
              >
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name} (ID: {user.id})
                  </option>
                ))}
              </select>
              <small>Для выбора нескольких: Ctrl + клик или Shift + диапазон</small>
            </div>

            <button className="btn btn-primary" style={{ width: '100%' }}>
              Сохранить
            </button>
          </form>
        )}

        {allergen.id && (
          <div className="dishes-table" style={{ marginTop: '2rem' }}>
            <table>
              <thead>
                <tr>
                  <th>ID связи</th>
                  <th>Пользователь</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {allergens_users
                  .filter(au => au.id_allergen === allergen.id)
                  .map(au => (
                    <tr key={au.id}>
                      <td>{au.id}</td>
                      <td>{getUserNameById(au.id_user)} (ID: {au.id_user})</td>
                      <td className="actions">
                        <button
                          onClick={() => onDeleteClick(au)}
                          className="btn btn-danger"
                        >
                          Удалить связь
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}