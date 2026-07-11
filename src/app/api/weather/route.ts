import { NextResponse } from "next/server";
import { describeWeatherCode } from "@/lib/weather-codes";

type GeocodingResult = {
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
};

export type WeatherResponse = {
  location: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  description: string;
  emoji: string;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim();

  if (!city) {
    return NextResponse.json(
      { error: "Please provide a city name." },
      { status: 400 }
    );
  }

  try {
    // 1. Geocode the city name -> coordinates.
    const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
    geoUrl.searchParams.set("name", city);
    geoUrl.searchParams.set("count", "1");
    geoUrl.searchParams.set("language", "en");
    geoUrl.searchParams.set("format", "json");

    const geoRes = await fetch(geoUrl, { cache: "no-store" });
    if (!geoRes.ok) {
      throw new Error(`Geocoding request failed (${geoRes.status})`);
    }
    const geoData = (await geoRes.json()) as { results?: GeocodingResult[] };
    const place = geoData.results?.[0];

    if (!place) {
      return NextResponse.json(
        { error: `I couldn't find a city called "${city}".` },
        { status: 404 }
      );
    }

    // 2. Fetch current weather for the resolved coordinates.
    const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
    forecastUrl.searchParams.set("latitude", String(place.latitude));
    forecastUrl.searchParams.set("longitude", String(place.longitude));
    forecastUrl.searchParams.set(
      "current",
      "temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code"
    );
    forecastUrl.searchParams.set("timezone", "auto");

    const forecastRes = await fetch(forecastUrl, { cache: "no-store" });
    if (!forecastRes.ok) {
      throw new Error(`Forecast request failed (${forecastRes.status})`);
    }
    const forecastData = (await forecastRes.json()) as {
      current?: {
        temperature_2m: number;
        relative_humidity_2m: number;
        apparent_temperature: number;
        wind_speed_10m: number;
        weather_code: number;
      };
    };

    const current = forecastData.current;
    if (!current) {
      throw new Error("Weather data was unavailable.");
    }

    const { description, emoji } = describeWeatherCode(current.weather_code);
    const locationParts = [place.name, place.admin1, place.country].filter(
      Boolean
    );

    const payload: WeatherResponse = {
      location: locationParts.join(", "),
      temperature: Math.round(current.temperature_2m),
      apparentTemperature: Math.round(current.apparent_temperature),
      humidity: Math.round(current.relative_humidity_2m),
      windSpeed: Math.round(current.wind_speed_10m),
      description,
      emoji,
    };

    return NextResponse.json(payload);
  } catch (err) {
    console.error("Weather lookup failed:", err);
    return NextResponse.json(
      { error: "Something went wrong fetching the weather. Please try again." },
      { status: 500 }
    );
  }
}
