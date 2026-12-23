// Scripts para busca de cidades

const stateSelect = document.getElementById('state');
const cityInput = document.getElementById('city');
const citiesList = document.getElementById('cities');
const cityError = document.getElementById('city-error');

const INVALID_CITY_MESSAGE = 'Escolha uma cidade da lista.';
const EMPTY_CITY_MESSAGE = 'Informe a cidade.';

const citiesCache = {};
let currentCities = [];

function normalizeCityText(text) {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function findCity(text) {
    const target = normalizeCityText(text);
    return currentCities.find((name) => normalizeCityText(name) === target);
}

function showCityError(message) {
    cityError.textContent = message;
    cityError.hidden = false;
    cityInput.classList.add('has-error');
}

function clearCityError() {
    cityError.textContent = '';
    cityError.hidden = true;
    cityInput.classList.remove('has-error');
}

function updateCityValidity() {
    const typed = cityInput.value.trim();
    if (typed && !findCity(typed)) {
        cityInput.setCustomValidity(INVALID_CITY_MESSAGE);
    } else {
        cityInput.setCustomValidity('');
    }
}

function setCityFieldState(placeholder, enabled) {
    cityInput.placeholder = placeholder;
    cityInput.disabled = !enabled;
}

function fillCitySuggestions(names) {
    const options = names.map((name) => {
        const option = document.createElement('option');
        option.value = name;
        return option;
    });
    citiesList.replaceChildren(...options);
}

async function loadCities(stateCode) {
    currentCities = [];
    fillCitySuggestions([]);
    cityInput.value = '';
    clearCityError();
    updateCityValidity();

    if (!stateCode) {
        setCityFieldState('Selecione uma UF primeiro', false);
        return;
    }

    setCityFieldState('Carregando cidades...', false);

    if (!citiesCache[stateCode]) {
        try {
            const url = `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${stateCode}/municipios?orderBy=nome`;
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Error ${response.status}`);
            const municipalities = await response.json();
            citiesCache[stateCode] = municipalities.map((municipality) => municipality.nome);
        } catch (error) {
            console.error('Não foi possível carregar as cidades:', error);
            if (stateSelect.value === stateCode) {
                setCityFieldState('Não foi possível carregar as cidades', false);
            }
            return;
        }
    }

    if (stateSelect.value === stateCode) {
        currentCities = citiesCache[stateCode];
        fillCitySuggestions(currentCities);
        setCityFieldState(cityInput.dataset.readyPlaceholder || 'Digite para filtrar a cidade', true);
    }
}

stateSelect.addEventListener('change', () => loadCities(stateSelect.value));

cityInput.addEventListener('input', () => {
    clearCityError();
    updateCityValidity();
});

cityInput.addEventListener('change', () => {
    const typed = cityInput.value.trim();
    const city = typed ? findCity(typed) : null;

    if (city) cityInput.value = city;
    updateCityValidity();

    if (typed && !city) {
        showCityError(INVALID_CITY_MESSAGE);
    } else {
        clearCityError();
    }
});

cityInput.addEventListener('invalid', () => {
    showCityError(cityInput.value.trim() ? INVALID_CITY_MESSAGE : EMPTY_CITY_MESSAGE);
});

loadCities(stateSelect.value);