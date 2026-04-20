import { Link, useNavigate, useOutletContext } from "react-router-dom";
import axiosClient from "../axios-client.js";
import { createRef } from "react";
import { useStateContext } from "../context/ContextProvider.jsx";
import { useState } from "react";
import '../styles.css';

export default function Login() {
  const { userType } = useOutletContext();
  const emailRef = createRef();
  const passwordRef = createRef();
  const [restaurantCode] = useState('');
  const { setUser, setToken } = useStateContext();
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  const onSubmit = ev => {
    ev.preventDefault();

    const payload = {
      email: emailRef.current.value,
      password: passwordRef.current.value,
      ...(userType === 'restaurant' && { restaurant_code: restaurantCode })
    };

    const loginUrl = userType === 'restaurant' ? '/restaurant/login' : '/user/login';

    axiosClient.post(loginUrl, payload)
      .then(({ data }) => {
        let userData
        if (userType === 'restaurant') {
          userData = {
            ...data.restaurant
          };
        } else {
          userData = {
            ...data.user
          };
        }

        setUser(userData);
        setToken(data.access_token);
        switch (userData.role) {
          case 'admin': navigate('/admin/dashboard'); break;
          case 'user': navigate('/client/profile'); break;
          case 'restaurants': navigate('/restaurant/dishes'); break;
          default: navigate('/NoReg');
        }
      })
      .catch((err) => {
        const response = err.response;
        if (response && response.status === 422) {
          setMessage(response.data.message);
        }
      });
  }

  return (
    <div className="auth-form">
      <form onSubmit={onSubmit}>
        <h1>{userType === 'restaurant' ? 'Вход для ресторанов' : 'Вход для клиентов'}</h1>
        {message && (
          <div className="alert">
            <p>{message}</p>
          </div>
        )}

        <div className="form-group">
          <input
            ref={emailRef}
            type="email"
            placeholder="Email"
            required
          />
        </div>

        <div className="form-group">
          <input
            ref={passwordRef}
            type="password"
            placeholder="Пароль"
            required
          />
        </div>

        <button className="btn btn-primary" style={{ width: '100%' }}>
          {userType === 'restaurant' ? 'Войти как ресторан' : 'Войти'}
        </button>

        <div className="switch-links">
          <p>
            Нет аккаунта?{' '}
            <Link to={"/signup"}>
              {userType === 'restaurant' ? 'Зарегистрировать ресторан' : 'Создать аккаунт'}
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}