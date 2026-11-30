const API_URL = import.meta.env.VITE_API_URL;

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