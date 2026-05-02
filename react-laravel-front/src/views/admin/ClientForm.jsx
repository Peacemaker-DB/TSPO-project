import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { useStateContext } from "../../context/ContextProvider.jsx";
import '../../styles.css';
export default function ClientForm() {
  const navigate = useNavigate();
  let { id } = useParams();
  const [allergens, setAllergens] = useState([]);
  const [allergens_users, setAllergensUsers] = useState([]);
  const [selectedAllergens, setSelectedAllergens] = useState([]);
  const [newAllergens, setNewAllergens] = useState({
    name: ''
  });
  const [user, setUser] = useState({
    id: null,
    name: '',
    phone_number: '',
    email: '',
    role: 'user',
    password: '',
    password_confirmation: ''
  })
  const [errors, setErrors] = useState(null)
  const [loading, setLoading] = useState(false)
  const { setNotification } = useStateContext()

  useEffect(() => {
    getAllergen_Users();
    getAllergen();
    setSelectedAllergens([]);
    if (id) {
      setLoading(true)
      axiosClient.get(`/users/${id}`)
        .then(({ data }) => {
          setLoading(false)
          getAllergen_Users();
          getAllergen();
          setUser(data);
          const userAllergens = allergens_users.filter(au => au.id_user === user.id).map(au => au.id_allergen);
          setSelectedAllergens(userAllergens);
        })
        .catch(() => {
          setLoading(false)
        })
    }
  }, [id])


  const getAllergen_Users = () => {
    axiosClient.get('/allergen_user')
      .then(({ data }) => {
        setLoading(false)
        setAllergensUsers(data.data)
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



  const onSubmit = async (ev) => {
    ev.preventDefault()
    let respons;
    console.log(user)
    if (user.id) {
      axiosClient.put(`/users/${user.id}`, user)
        .then(async () => {
          setNotification('Клиент был успешно обновлен')
          const userAllergens = allergens_users.filter(au => au.id_user === user.id);
          await Promise.all(userAllergens.map(au => axiosClient.delete(`/allergen_user/${au.id}`)));
          await Promise.all(selectedAllergens.map(allergenId => axiosClient.post('/allergen_user', {
            id_user: user.id,
            id_allergen: allergenId
          })
          ));
          navigate('/admin/clients')
        })
        .catch(err => {
          const response = err.response;
          if (response && response.status === 422) {
            setErrors(response.data.errors)
          }
        })
    } else {
      axiosClient.post('/users', user)
        .then(async (response) => {
          const createdId = response.data.id;
          await Promise.all(selectedAllergens.map(allergenId => axiosClient.post('/allergen_user', {
            id_user: createdId,
            id_allergen: allergenId
          })
          ));
          setNotification('Клиент был успешно создан')
          navigate('/admin/clients')
        })
        .catch(err => {
          const response = err.response;
          if (response && response.status === 422) {
            setErrors(response.data.errors)
          }
        })
    }
  }

  const onDeleteClick = allergen_user => {
    if (!window.confirm("Вы уверены, что хотите удалить эту связь?")) {
      return
    }
    axiosClient.delete(`/allergen_user/${allergen_user.id}`)
      .then(() => {
        setNotification('Связь был успешно удален')
      })
  }


  const getNameAllergenByIds = (allergensId) => {
    if (!allergensId) return '';
    const idArray = allergensId.split(', ').map(Number);
    return allergens.filter(a => idArray.includes(a.id)).map(a => a.name).join(', ');
  };

  return (
    <>
      {user.id && <h1>Обновить Клиента: {user.name}</h1>}
      {!user.id && <h1>Новый Клиент</h1>}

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
                value={user.name}
                onChange={ev => setUser({ ...user, name: ev.target.value })}
                placeholder="Имя"
                className="input"
              />
            </div>

            <div className="form-group">
              <input
                value={user.phone_number}
                onChange={ev => setUser({ ...user, phone_number: ev.target.value })}
                placeholder="Номер телефона"
                className="input"
              />
            </div>

            <div className="form-group">
              <input
                value={user.email}
                onChange={ev => setUser({ ...user, email: ev.target.value })}
                placeholder="Email"
                className="input"
              />
            </div>

            <div className="form-group">
              <select
                value={user.role}
                onChange={ev => setUser({ ...user, role: ev.target.value })}
                className="input"
              >
                <option value="user">Пользователь</option>
                <option value="admin">Администратор</option>
              </select>
            </div>

            <div className="form-group">
              <input
                type="password"
                onChange={ev => setUser({ ...user, password: ev.target.value })}
                placeholder="Пароль"
                className="input"
              />
            </div>

            <div className="form-group">
              <input
                type="password"
                onChange={ev => setUser({ ...user, password_confirmation: ev.target.value })}
                placeholder="Подтверждение пароля"
                className="input"
              />
            </div>

            <div className="form-group">
              <label>Существующие Аллергены:</label>
              <select
                multiple
                value={selectedAllergens}
                onChange={e => {
                  const options = Array.from(e.target.selectedOptions);
                  const values = options.map(option => option.value);
                  setSelectedAllergens(values);
                }}
                className="input"
                style={{ height: '120px' }}
              >
                {allergens.map(allergen => (
                  <option key={allergen.id} value={allergen.id}>
                    {allergen.name} (ID: {allergen.id})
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

        <div style={{ marginTop: '2rem' }}>
          <Link to={`/admin/allergen/new/${user.id}`} className="btn btn-secondary">
            Добавить новый аллерген
          </Link>
        </div>

        {user.id && (
          <div className="dishes-table" style={{ marginTop: '2rem' }}>
            <table>
              <thead>
                <tr>
                  <th>ID Связи</th>
                  <th>ID Аллергена</th>
                  <th>Название</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {allergens_users
                  .filter(au => au.id_user === user.id)
                  .map(u => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.id_allergen}</td>
                      <td>{getNameAllergenByIds(String(u.id_allergen))}</td>
                      <td className="actions">
                        <button
                          onClick={ev => onDeleteClick(u)}
                          className="btn btn-danger"
                        >
                          Удалить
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
  )
}