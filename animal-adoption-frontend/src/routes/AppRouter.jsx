import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router-dom';

import Footer from '../components/Footer';
import Navbar from '../components/Navbar';

import ProtectedRoute, {
  GuestRoute,
} from './ProtectedRoute';

import Home from '../pages/Home';
import Animals from '../pages/Animals';
import AnimalDetails from '../pages/AnimalDetails';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Profile from '../pages/Profile';
import MyApplications from '../pages/MyApplications';
import ApplicationForm from '../pages/ApplicationForm';
import NotFound from '../pages/NotFound';

function AppRouter() {
  return (
    <BrowserRouter>

      {/* Acessibilidade através do teclado */}
      <a className="skip-link" href="#conteudo">
        Saltar para o conteúdo
      </a>

      <Navbar />

      <main id="conteudo">

        <Routes>

          {/* Rotas públicas */}

          <Route
            path="/"
            element={<Home />}
          />

          <Route
            path="/animals"
            element={<Animals />}
          />

          <Route
            path="/animals/:id"
            element={<AnimalDetails />}
          />

          {/* Rotas exclusivas para visitantes */}

          <Route element={<GuestRoute />}>

            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />

          </Route>

          {/* Rotas protegidas para utilizadores autenticados */}

          <Route element={<ProtectedRoute />}>

            <Route
              path="/perfil"
              element={<Profile />}
            />

          </Route>

          {/* Rotas exclusivas para adotantes */}

          <Route element={<ProtectedRoute roles={['adopter']} />}>

            <Route
              path="/minhas-candidaturas"
              element={<MyApplications />}
            />

            <Route
              path="/candidatura/:id"
              element={<ApplicationForm />}
            />

          </Route>

          {/* Página não encontrada */}

          <Route
            path="*"
            element={<NotFound />}
          />

        </Routes>

      </main>

      <Footer />

    </BrowserRouter>
  );
}

export default AppRouter;