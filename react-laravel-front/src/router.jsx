import { createBrowserRouter, Navigate } from "react-router-dom";
import DefaultLayout from "./components/DefaultLayout.jsx";
import GuestLayout from "./components/GuestLayout.jsx";
import Login from "./views/Login.jsx";
import NotFound from "./views/NotFound.jsx";
import Signup from "./views/Signup.jsx";
import Client from "./views/admin/Client.jsx";
import ClientForm from "./views/admin/ClientForm.jsx";
import AdminLayout from "./components/AdminLayout.jsx";
import ClientLayout from "./components/ClientLayout.jsx";
import Dishes from "./views/admin/Dishes.jsx";
import Ingredient from "./views/admin/Ingredient.jsx";
import Allergen from "./views/admin/Allergen.jsx";
import DishesForm from "./views/admin/DishesForm.jsx";
import RestaurantForm from "./views/admin/RestaurantForm.jsx";
import Restaurant from "./views/admin/Restaurant.jsx";
import AllergenForm from "./views/admin/AllergenForm.jsx";
import IngredientForm from "./views/admin/IngredientForm.jsx";
import TestSafeD from "./views/admin/TestSafeD.jsx";
import AdminDashboard from "./views/admin/AdminDashboard.jsx";
import { Profiler } from "react";
import ProfileClient from "./views/client/ProfileClient.jsx";
import ProfileClientForm from "./views/client/ProfileClientForm.jsx";
import Dashboard from "./views/client/Dashboard.jsx";
import SafeD from "./views/client/SafeD.jsx";
import ProfileRestaurant from "./views/rerstaurant/ProfileRestaurant.jsx";
import DishesRestaurant from "./views/rerstaurant/DishesRestaurant.jsx";
import DishesFormRestaurant from "./views/rerstaurant/DishesFormRestaurant.jsx";
import IngredientFormRestaurant from "./views/rerstaurant/IngredientFormRestaurant.jsx";
import RestaurantLayout from "./components/RestaurantLayout.jsx";
import NoRegistration from "./views/NoRegistration.jsx";
import ReviewSources from "./views/admin/ReviewSources.jsx";
import AnalysisCriteria from "./views/admin/AnalysisCriteria.jsx";
import RestaurantAnalytics from "./views/admin/RestaurantAnalytics.jsx";
import RestaurantAnalyticsR from "./views/rerstaurant/RestaurantAnalytics.jsx";
import ClientRestaurantReviews from "./views/client/ClientRestaurantReviews.jsx";

const router = createBrowserRouter([
  {
    path: '/',
    element: <DefaultLayout />,
  },
  {
    path: '/restaurant',
    element: <RestaurantLayout />,
    children: [
      {
        path: 'profile',
        element: <ProfileRestaurant />
      },
      {
        path: 'profile/:id',
        element: <ProfileRestaurant key="restaurantCreate" />
      },
      {
        path: 'analytics',
        element: <RestaurantAnalyticsR />
      },
      {
        path: 'dishes',
        element: <DishesRestaurant />
      },
      {
        path: 'dishes/new',
        element: <DishesFormRestaurant key="dishesCreate" />,
        children: [
          {
            path: 'dishes/ingredients/new/:dishesID',
            element: <IngredientFormRestaurant key="ingredientCreate" />
          },
        ]
      },
      {
        path: 'dishes/:id',
        element: <DishesFormRestaurant key="dishesUpdate" />,
        children: [
          {
            path: 'dishes/ingredients/new/:dishesID',
            element: <IngredientFormRestaurant key="ingredientCreate" />
          },
        ]
      },

    ]
  },
  {
    path: '/client',
    element: <ClientLayout />,
    children: [
      {
        path: 'restaurants/:restaurantId/reviews',
        element: <ClientRestaurantReviews />
      },
      {
        path: 'profile',
        element: <ProfileClient />
      },
      {
        path: 'profile/:id',
        element: <ProfileClientForm key="clientsCreate" />
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
        children: [
          {
            path: 'SafeD/:id',
            element: <SafeD />
          },
        ]
      },
    ]
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      {
        path: 'clients',
        element: <Client />
      },
      {
        path: 'clients/new',
        element: <ClientForm key="clientsCreate" />
      },
      {
        path: 'clients/:id',
        element: <ClientForm key="clientsUpdate" />
      },
      {
        path: 'restaurant',
        element: <Restaurant />,
        children: [
          {
            path: 'testSafeD/:id',
            element: <TestSafeD />
          },
        ]
      },
      {
        path: 'restaurant/new',
        element: <RestaurantForm key="rerstaurantsCreate" />
      },
      {
        path: 'restaurant/:id',
        element: <RestaurantForm key="rerstaurantsUpdate" />
      },
      {
        path: 'dishes',
        element: <Dishes />
      },
      {
        path: 'dishes/new',
        element: <DishesForm key="dishesCreate" />,
        children: [
          {
            path: 'dishes/ingredients/new/:dishesID',
            element: <IngredientForm key="ingredientCreate" />
          },
        ]
      },
      {
        path: 'dishes/:id',
        element: <DishesForm key="disheUpdate" />,
        children: [
          {
            path: 'dishes/ingredients/new/:dishesID',
            element: <IngredientForm key="ingredientCreate" />
          },
        ]
      },
      {
        path: 'allergen',
        element: <Allergen />
      },
      {
        path: 'allergen/new',
        element: <AllergenForm key="allergenCreate" />
      },
      {
        path: 'allergen/new/:clientID',
        element: <AllergenForm key="allergenCreate" />
      },
      {
        path: 'allergen/:id',
        element: <AllergenForm key="allergenUpdate" />
      },
      {
        path: 'ingredients',
        element: <Ingredient />
      },
      {
        path: 'ingredients/new',
        element: <IngredientForm key="ingredientCreate" />
      },
      {
        path: 'ingredients/new/:dishesID',
        element: <IngredientForm key="ingredientCreate" />
      },
      {
        path: 'ingredients/:idIng',
        element: <IngredientForm key="ingredientCreate" />
      },
      {
        path: 'review-sources',
        element: <ReviewSources />
      },
      {
        path: 'analytics-criteria',
        element: <AnalysisCriteria />
      },
      {
        path: 'restaurant-analytics',
        element: <RestaurantAnalytics />
      },
      {
        path: 'dashboard',
        element: <AdminDashboard />
      },
    ]
  },
  {
    path: '/',
    element: <GuestLayout />,
    children: [
      {
        path: '/login',
        element: <Login />
      },
      {
        path: '/restaurant/login',
        element: <Login />
      },
      {
        path: '/signup',
        element: <Signup />
      }
    ]
  },
  {
    path: "*",
    element: <NotFound />
  },
  {
    path: "NoReg",
    element: <NoRegistration />
  }
])

export default router;