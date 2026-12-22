// Endereço da API em ambiente de desenvolvimento
const LOCAL_API_URL = 'http://127.0.0.1:8000/api';

// Endereço da API alojada no Alwaysdata
const PRODUCTION_API_URL = 'https://novolar-api.alwaysdata.net/api';

// Seleciona o endereço da API de acordo com o ambiente
const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? PRODUCTION_API_URL : LOCAL_API_URL);
  
export async function getAnimals() {
  const response = await fetch(`${API_URL}/animals`);

  if (!response.ok) {
    throw new Error('Erro ao obter animais');
  }

  const data = await response.json();

  return data;
}

export async function getAnimal(id) {
  const response = await fetch(`${API_URL}/animals/${id}`);

  if (!response.ok) {
    throw new Error('Erro ao obter animal');
  }

  return response.json();
}

export async function login(email, password) {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  if (!response.ok) {
    throw new Error('Credenciais inválidas');
  }

  return response.json();
}

export async function register(name, email, phone, password, passwordConfirmation) {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      email,
      phone,
      password,
      password_confirmation: passwordConfirmation,
    }),
  });

  if (!response.ok) {
    throw new Error('Erro ao registar utilizador');
  }

  return response.json();
}

// Obter os dados do utilizador autenticado
export async function getProfile(token) {
  const response = await fetch(`${API_URL}/me`, {
    method: 'GET',

    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    throw new Error('Sessão expirada. Inicia sessão novamente.');
  }

  if (!response.ok) {
    throw new Error('Não foi possível carregar o perfil.');
  }

  const data = await response.json();

  return data.data;
}

// Terminar sessão do utilizador
export async function logout(token) {
  const response = await fetch(`${API_URL}/logout`, {
    method: 'POST',

    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  // Se o token já não for válido, podemos limpar a sessão local
  if (response.status === 401) {
    return;
  }

  if (!response.ok) {
    throw new Error('Não foi possível terminar a sessão.');
  }
}