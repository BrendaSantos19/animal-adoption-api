import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Footer from '../components/Footer';
import Navbar from '../components/Navbar';

import Home from '../pages/Home';
import Animals from '../pages/Animals';
import AnimalDetails from '../pages/AnimalDetails';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Profile from '../pages/Profile';
import NotFound from '../pages/NotFound';

function AppRouter() {
  return (
    <BrowserRouter>

      <a className="skip-link" href="#conteudo">
        Saltar para o conteúdo
      </a>

      <Navbar />

      <main id="conteudo">

        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/animals" element={<Animals />} />

          <Route
            path="/animals/:id"
            element={<AnimalDetails />}
          />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route path="/perfil" element={<Profile />} />

          <Route path="*" element={<NotFound />} />
        </Routes>

      </main>

      <Footer />

    </BrowserRouter>
  );
}

export default AppRouter;