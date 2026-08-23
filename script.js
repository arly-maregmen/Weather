const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const loading = document.getElementById("loading");
const error = document.getElementById("error");
const weatherContent = document.getElementById("weatherContent");

const cityName = document.getElementById("cityName");
const dateElement = document.getElementById("date");

const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const weatherIcon = document.getElementById("weatherIcon");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

const forecast = document.getElementById("forecast");

function getWeatherInfo(code) {

    const weather = {

        0: {
            condition: "Clear Sky",
            icon: "☀️"
        },

        1: {
            condition: "Mainly Clear",
            icon: "🌤️"
        },

        2: {
            condition: "Partly Cloudy",
            icon: "⛅"
        },

        3: {
            condition: "Overcast",
            icon: "☁️"
        },

        45: {
            condition: "Fog",
            icon: "🌫️"
        },

        48: {
            condition: "Fog",
            icon: "🌫️"
        },

        51: {
            condition: "Light Drizzle",
            icon: "🌦️"
        },

        53: {
            condition: "Drizzle",
            icon: "🌦️"
        },

        55: {
            condition: "Heavy Drizzle",
            icon: "🌧️"
        },

        61: {
            condition: "Light Rain",
            icon: "🌦️"
        },

        63: {
            condition: "Rain",
            icon: "🌧️"
        },

        65: {
            condition: "Heavy Rain",
            icon: "🌧️"
        },

        71: {
            condition: "Light Snow",
            icon: "🌨️"
        },

        73: {
            condition: "Snow",
            icon: "❄️"
        },

        75: {
            condition: "Heavy Snow",
            icon: "❄️"
        },

        80: {
            condition: "Rain Showers",
            icon: "🌦️"
        },

        81: {
            condition: "Rain Showers",
            icon: "🌧️"
        },

        82: {
            condition: "Heavy Rain Showers",
            icon: "⛈️"
        },

        95: {
            condition: "Thunderstorm",
            icon: "⛈️"
        },

        96: {
            condition: "Thunderstorm with Hail",
            icon: "⛈️"
        },

        99: {
            condition: "Heavy Thunderstorm",
            icon: "⛈️"
        }

    };

    return weather[code] || {
        condition: "Unknown",
        icon: "🌍"
    };
}

async function getCityCoordinates(city) {

    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found.");
    }

    return data.results[0];
}

async function getWeather(latitude, longitude) {

    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to get weather data.");
    }

    return await response.json();
}

function displayWeather(location, data) {

    const current = data.current;

    const info =
        getWeatherInfo(current.weather_code);


    cityName.textContent =
        `${location.name}, ${location.country}`;


    temperature.textContent =
        Math.round(current.temperature_2m);


    condition.textContent =
        info.condition;


    weatherIcon.textContent =
        info.icon;


    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°C`;


    humidity.textContent =
        `${current.relative_humidity_2m}%`;


    wind.textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;


    dateElement.textContent =
        formatDate(current.time);


    displayForecast(data.daily);


    weatherContent.classList.remove("hidden");
}

function formatDate(dateString) {

    const date = new Date(dateString);

    return date.toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        }
    );
}


function displayForecast(daily) {

    forecast.innerHTML = "";


    for (let i = 0; i < daily.time.length; i++) {

        const info =
            getWeatherInfo(
                daily.weather_code[i]
            );


        const date =
            new Date(daily.time[i]);


        const day =
            date.toLocaleDateString(
                "en-US",
                {
                    weekday: "short"
                }
            );


        const card =
            document.createElement("div");


        card.className =
            "forecast-card";


        card.innerHTML = `

            <h3>${day}</h3>

            <div class="icon">
                ${info.icon}
            </div>

            <p>
                ${info.condition}
            </p>

            <div class="temp">
                ${Math.round(
                    daily.temperature_2m_max[i]
                )}°C
            </div>

            <div class="min">
                ${Math.round(
                    daily.temperature_2m_min[i]
                )}°C
            </div>

        `;


        forecast.appendChild(card);
    }
}

async function searchWeather() {

    const city =
        cityInput.value.trim();


    if (!city) {

        showError(
            "Please enter a city name."
        );

        return;
    }


    loading.classList.remove("hidden");

    error.classList.add("hidden");

    weatherContent.classList.add("hidden");


    try {

        const location =
            await getCityCoordinates(city);


        const data =
            await getWeather(
                location.latitude,
                location.longitude
            );


        displayWeather(
            location,
            data
        );


    } catch (err) {

        console.error(err);

        showError(
            err.message ||
            "Something went wrong."
        );


    } finally {

        loading.classList.add("hidden");

    }
}



function showError(message) {

    error.textContent =
        message;

    error.classList.remove("hidden");

    weatherContent.classList.add("hidden");
}


searchBtn.addEventListener(
    "click",
    searchWeather
);


cityInput.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {
            searchWeather();
        }

    }
);


async function loadDefaultWeather() {

    try {

        const location =
            await getCityCoordinates(
                "Manila"
            );


        const data =
            await getWeather(
                location.latitude,
                location.longitude
            );


        displayWeather(
            location,
            data
        );


    } catch (err) {

        console.error(err);

        showError(
            "Unable to load default weather."
        );

    }

}

loadDefaultWeather();