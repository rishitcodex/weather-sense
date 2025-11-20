const axios = require('axios');
require('dotenv').config();

async function FetchAPIdata(city) {
  const data = {};

  const options = {
    method: 'GET',
    url: 'https://weatherapi-com.p.rapidapi.com/current.json',
    params: { q: city },
    headers: {
      'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
      'X-RapidAPI-Host': 'weatherapi-com.p.rapidapi.com'
    }
  };

  try {
    const response = await axios.request(options);

    data.Cloud = response.data.current.cloud;
    data.Time = response.data.location.localtime;
    data.UV = response.data.current.uv;
    data.Temp = response.data.current.temp_c;
    data.FeelsLike = response.data.current.feelslike_c;
    data.Wind = response.data.current.wind_mph;
    data.Pressure = response.data.current.pressure_mb;
    data.Visibility = response.data.current.vis_km;
    data.Gust = response.data.current.gust_mph;
    data.Location = response.data.location.name + ', ' + response.data.location.region + ', ' + response.data.location.country;
    data.Longitude = response.data.location.lon;
    data.Latitude = response.data.location.lat;
    data.WindDeg = response.data.current.wind_degree;
    data.WindDir = response.data.current.wind_dir;
    data.Precipitation = response.data.current.precip_in;
    data.Humidity = response.data.current.humidity;

    return data;  // ✅ legal return inside function
  } catch (error) {
    console.error('Error fetching weather data:', error);
    return { error: 'Failed to fetch weather data' };
  }
}

module.exports = { FetchAPIdata };
