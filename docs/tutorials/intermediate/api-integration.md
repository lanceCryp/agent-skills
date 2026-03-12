---
sidebar_position: 2
---

# API Integration Tutorial

Learn to build Agent Skills that integrate with external APIs.

## What You'll Build

A weather skill that:
- Fetches real weather data from an API
- Handles errors gracefully
- Returns formatted weather information

## Prerequisites

- Complete the [Hello World tutorial](/docs/tutorials/beginner/hello-world-skill)
- OpenWeatherMap API key (free)

## Step 1: Get API Key

Sign up at [openweathermap.org](https://openweathermap.org/api) to get a free API key.

## Step 2: Create Project

```bash
mkdir weather-skill
cd weather-skill
pnpm init
pnpm add @anthropic-ai/sdk dotenv
pnpm add -D typescript @types/node
```

## Step 3: Set Up Environment

Create `.env`:

```
OPENWEATHER_API_KEY=your-api-key-here
```

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true
  },
  "include": ["src/**/*"]
}
```

## Step 4: Create the Weather Skill

Create `src/weather-skill.ts`:

```typescript
import 'dotenv/config';

interface WeatherInput {
  location: string;
  units?: string;
}

interface WeatherOutput {
  location: string;
  temperature: number;
  condition: string;
  humidity: number;
  units: string;
}

interface OpenWeatherResponse {
  main: { temp: number; humidity: number };
  weather: [{ description: string }];
  name: string;
}

export const weatherSkill = {
  name: "get_weather",
  description: "Get current weather for a location",

  inputSchema: {
    type: "object" as const,
    properties: {
      location: {
        type: "string",
        description: "City name (e.g., 'London', 'Tokyo', 'New York')"
      },
      units: {
        type: "string",
        description: "Temperature units: metric (Celsius) or imperial (Fahrenheit)",
        enum: ["metric", "imperial", "standard"]
      }
    },
    required: ["location"]
  },

  handler: async (input: WeatherInput): Promise<WeatherOutput> => {
    const { location, units = "metric" } = input;
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
      throw new Error("OPENWEATHER_API_KEY not configured");
    }

    // Build API URL
    const url = new URL("https://api.openweathermap.org/data/2.5/weather");
    url.searchParams.set("q", location);
    url.searchParams.set("appid", apiKey);
    url.searchParams.set("units", units);

    // Fetch weather data
    const response = await fetch(url.toString(), {
      signal: AbortSignal.timeout(10000) // 10 second timeout
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`Location not found: ${location}`);
      }
      throw new Error(`Weather API error: ${response.status}`);
    }

    const data: OpenWeatherResponse = await response.json();

    const unitSymbols: Record<string, string> = {
      metric: "°C",
      imperial: "°F",
      standard: "K"
    };

    return {
      location: data.name,
      temperature: Math.round(data.main.temp),
      condition: data.weather[0].description,
      humidity: data.main.humidity,
      units: unitSymbols[units] || "°C"
    };
  }
};
```

## Step 5: Create Main File

Create `src/index.ts`:

```typescript
import 'dotenv/config';
import { weatherSkill } from './weather-skill';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

const tool = {
  name: weatherSkill.name,
  description: weatherSkill.description,
  input_schema: weatherSkill.inputSchema
};

async function main() {
  console.log('Weather Skill Demo');
  console.log('==================\n');

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    tools: [tool],
    messages: [
      { role: 'user', content: 'What is the weather in Tokyo?' }
    ]
  });

  // Process tool use
  for (const content of response.content) {
    if (content.type === 'tool_use') {
      console.log('Tool called:', content.name);
      console.log('Input:', content.input);

      const result = await weatherSkill.handler(content.input as any);
      console.log('Result:', result);
    }
  }
}

main().catch(console.error);
```

## Step 6: Run the Skill

```bash
# Build
pnpm build

# Run
pnpm start
```

## Expected Output

```
Weather Skill Demo
==================

Tool called: get_weather
Input: { location: "Tokyo", units: "metric" }
Result: {
  location: "Tokyo",
  temperature: 22,
  condition: "clear sky",
  humidity: 65,
  units: "°C"
}
```

## Adding More Features

### Add Weather Forecast

```typescript
async function getForecast(location: string, days: number = 3) {
  const url = new URL("https://api.openweathermap.org/data/2.5/forecast");
  url.searchParams.set("q", location);
  url.searchParams.set("appid", process.env.OPENWEATHER_API_KEY!);

  const response = await fetch(url.toString());
  const data = await response.json();

  // Process forecast data
  return data.list.slice(0, days).map((item: any) => ({
    date: item.dt_txt,
    temp: Math.round(item.main.temp),
    condition: item.weather[0].description
  }));
}
```

### Add Caching

```typescript
const cache = new Map<string, { data: any; expiry: number }>();

async function getCachedWeather(location: string) {
  const cached = cache.get(location);

  if (cached && cached.expiry > Date.now()) {
    return { ...cached.data, fromCache: true };
  }

  const data = await weatherSkill.handler({ location });
  cache.set(location, {
    data,
    expiry: Date.now() + 30 * 60 * 1000 // 30 minutes
  });

  return { ...data, fromCache: false };
}
```

## Error Handling Best Practices

```typescript
export const weatherSkill = {
  // ... config

  handler: async (input: WeatherInput) => {
    try {
      // Validate input
      if (!input.location || input.location.trim() === '') {
        throw new Error("Location is required");
      }

      // Fetch with timeout
      const response = await fetch(url, {
        signal: AbortSignal.timeout(10000)
      });

      // Handle specific errors
      if (response.status === 404) {
        return { error: `Location "${input.location}" not found` };
      }

      if (response.status === 429) {
        return { error: "Rate limit exceeded. Try again later." };
      }

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      return await response.json();

    } catch (error) {
      if (error instanceof AbortSignal.timeout) {
        return { error: "Request timeout. Please try again." };
      }
      throw error;
    }
  }
};
```

## Testing

```typescript
import { describe, it, expect } from 'vitest';
import { weatherSkill } from './weather-skill';

describe('weatherSkill', () => {
  it('should return weather for valid location', async () => {
    const result = await weatherSkill.handler({ location: 'London' });
    expect(result).toHaveProperty('temperature');
    expect(result).toHaveProperty('condition');
  });

  it('should throw for invalid location', async () => {
    await expect(
      weatherSkill.handler({ location: 'InvalidCity123' })
    ).rejects.toThrow();
  });
});
```

## Next Steps

- [Multi-Agent Systems](/docs/tutorials/advanced/multi-agent-systems)
- [Best Practices](/docs/resources/best-practices)
