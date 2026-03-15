// Theme toggle (dark / light mode)
(function () {
  const body = document.body;
  const toggleBtn = document.getElementById('theme-toggle');
  const THEME_KEY = 'dashboard-theme';

  function applyTheme(theme) {
    if (theme === 'light') {
      body.classList.add('light');
      toggleBtn.textContent = '☀️';
    } else {
      body.classList.remove('light');
      toggleBtn.textContent = '🌙';
    }
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme || 'dark');

  toggleBtn.addEventListener('click', () => {
    const nextTheme = body.classList.contains('light') ? 'dark' : 'light';
    applyTheme(nextTheme);
    localStorage.setItem(THEME_KEY, nextTheme);
  });
})();

// 1. Random User Generator
(function () {
  const generateBtn = document.getElementById('generate-user-btn');
  const userList = document.getElementById('user-list');
  const loadingEl = document.getElementById('user-loading');

  async function fetchRandomUser() {
    loadingEl.classList.remove('hidden');
    try {
      const res = await fetch('https://randomuser.me/api/');
      if (!res.ok) throw new Error('Failed to fetch user');
      const data = await res.json();
      const user = data.results[0];

      const card = document.createElement('div');
      card.className = 'user-card';
      card.innerHTML = `
        <img class="user-avatar" src="${user.picture.medium}" alt="Profile picture of ${user.name.first}" />
        <div>
          <div class="user-info-main">${user.name.title} ${user.name.first} ${user.name.last}</div>
          <div class="user-email">${user.email}</div>
          <div class="user-country">${user.location.country}</div>
        </div>
      `;

      userList.prepend(card);
    } catch (err) {
      console.error(err);
      alert('Could not fetch user. Please try again.');
    } finally {
      loadingEl.classList.add('hidden');
    }
  }

  generateBtn.addEventListener('click', fetchRandomUser);
})();

// 2. Weather Search using Open-Meteo
(function () {
  const form = document.getElementById('weather-form');
  const cityInput = document.getElementById('city-input');
  const loadingEl = document.getElementById('weather-loading');
  const errorEl = document.getElementById('weather-error');
  const resultEl = document.getElementById('weather-result');

  async function getCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      city
    )}&count=1`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch coordinates');
    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      throw new Error('City not found');
    }
    const place = data.results[0];
    return {
      latitude: place.latitude,
      longitude: place.longitude,
      resolvedName: `${place.name}, ${
        place.country_code || place.country || ''
      }`,
    };
  }

  async function getWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch weather');
    const data = await res.json();
    return data.current_weather;
  }

  function describeWeather(code) {
    const mapping = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      71: 'Slight snow fall',
      73: 'Moderate snow fall',
      75: 'Heavy snow fall',
      95: 'Thunderstorm',
    };
    return mapping[code] || 'Unknown conditions';
  }

  function renderWeather(cityLabel, currentWeather) {
    resultEl.innerHTML = `
      <div class="weather-chip">
        <span>City:</span>
        <span class="value">${cityLabel}</span>
      </div>
      <div class="weather-chip">
        <span>Temp:</span>
        <span class="value">${currentWeather.temperature}°C</span>
      </div>
      <div class="weather-chip">
        <span>Wind:</span>
        <span class="value">${currentWeather.windspeed} km/h</span>
      </div>
      <div class="weather-chip">
        <span>Condition:</span>
        <span class="value">${describeWeather(
          currentWeather.weathercode
        )}</span>
      </div>
    `;
    resultEl.classList.remove('hidden');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const city = cityInput.value.trim();
    if (!city) return;

    loadingEl.classList.remove('hidden');
    errorEl.classList.add('hidden');
    resultEl.classList.add('hidden');

    try {
      const { latitude, longitude, resolvedName } = await getCoordinates(city);
      const currentWeather = await getWeather(latitude, longitude);
      renderWeather(resolvedName, currentWeather);
    } catch (err) {
      console.error(err);
      errorEl.textContent = err.message || 'Failed to fetch weather data.';
      errorEl.classList.remove('hidden');
    } finally {
      loadingEl.classList.add('hidden');
    }
  });
})();

// 3. Dynamic To Do List with localStorage
(function () {
  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const listEl = document.getElementById('todo-list');
  const STORAGE_KEY = 'dashboard-todos';

  let todos = [];

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        todos = parsed;
      }
    } catch (err) {
      console.error('Error loading todos', err);
    }
  }

  function createTodoItemElement(todo) {
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.dataset.id = todo.id;

    li.innerHTML = `
      <div class="todo-left">
        <input type="checkbox" class="todo-checkbox" ${
          todo.completed ? 'checked' : ''
        } />
        <span class="todo-text ${todo.completed ? 'completed' : ''}"></span>
      </div>
      <div class="todo-actions">
        <button class="icon-btn todo-delete-btn" aria-label="Delete task">✕</button>
      </div>
    `;

    const textEl = li.querySelector('.todo-text');
    textEl.textContent = todo.text;

    return li;
  }

  function renderTodos() {
    listEl.innerHTML = '';
    todos.forEach((todo) => {
      listEl.appendChild(createTodoItemElement(todo));
    });
  }

  function addTodo(text) {
    const todo = {
      id: Date.now().toString(),
      text,
      completed: false,
    };
    todos.unshift(todo);
    saveTodos();
    renderTodos();
  }

  function toggleTodo(id) {
    todos = todos.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    saveTodos();
    renderTodos();
  }

  function deleteTodo(id) {
    todos = todos.filter((t) => t.id !== id);
    saveTodos();
    renderTodos();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    addTodo(text);
    input.value = '';
    input.focus();
  });

  listEl.addEventListener('click', (e) => {
    const target = e.target;
    const itemEl = target.closest('.todo-item');
    if (!itemEl) return;
    const id = itemEl.dataset.id;
    if (target.classList.contains('todo-checkbox')) {
      toggleTodo(id);
    } else if (target.classList.contains('todo-delete-btn')) {
      deleteTodo(id);
    }
  });

  loadTodos();
  renderTodos();
})();

// 4. Live Search Filter for products
(function () {
  const searchInput = document.getElementById('product-search-input');
  const listEl = document.getElementById('product-list');

  const products = [
    'Laptop',
    'Phone',
    'Headphones',
    'Keyboard',
    'Mouse',
    'Camera',
    'Smartwatch',
    'Tablet',
    'Speaker',
    'Monitor',
  ];

  function renderProducts() {
    listEl.innerHTML = '';
    products.forEach((name) => {
      const li = document.createElement('li');
      li.textContent = name;
      li.className = 'product-item';
      listEl.appendChild(li);
    });
  }

  function filterProducts(query) {
    const lower = query.toLowerCase();
    const items = listEl.querySelectorAll('.product-item');
    items.forEach((item) => {
      const name = item.textContent.toLowerCase();
      if (!query || name.includes(lower)) {
        item.classList.remove('hidden');
      } else {
        item.classList.add('hidden');
      }
    });
  }

  searchInput.addEventListener('input', (e) => {
    filterProducts(e.target.value);
  });

  renderProducts();
})();

