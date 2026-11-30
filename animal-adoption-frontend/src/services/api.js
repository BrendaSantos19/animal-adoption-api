const API_URL = import.meta.env.VITE_API_URL;

export async function getAnimals() {
  const response = await fetch(`${API_URL}/animals`);

  if (!response.ok) {
    throw new Error('Erro ao obter animais');
  }

  const data = await response.json();

  return data;
}