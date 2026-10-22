import os
from pathlib import Path
from abc import ABC, abstractmethod

from dotenv import load_dotenv
from google import genai
from openai import OpenAI


# Load environment variables from D:\Learnos\.env
PROJECT_ROOT = Path(__file__).resolve().parents[3]
load_dotenv(PROJECT_ROOT / ".env")


class AIProvider(ABC):
    """Base class for AI providers."""

    @abstractmethod
    def generate(self, prompt: str) -> str:
        """Generate a text response from the AI provider."""
        pass


class GeminiProvider(AIProvider):
    """Google Gemini AI provider."""

    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise RuntimeError(
                "GEMINI_API_KEY is missing. "
                "Please add it to D:\\Learnos\\.env"
            )

        self.client = genai.Client(api_key=api_key)

        # Uses the model configured in .env.
        # Defaults to Gemini 3.5 Flash Lite.
        self.model = os.getenv(
            "GEMINI_MODEL",
            "gemini-3.5-flash-lite",
        )

    def generate(self, prompt: str) -> str:
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config={
                    "max_output_tokens": 1500,
                },
            )

            if not response.text:
                raise RuntimeError(
                    "Gemini returned an empty response."
                )

            return response.text.strip()

        except Exception as exc:
            raise RuntimeError(
                f"Gemini generation failed using model "
                f"'{self.model}': {exc}"
            ) from exc


class OpenAIProvider(AIProvider):
    """OpenAI AI provider."""

    def __init__(self):
        api_key = os.getenv("OPENAI_API_KEY")

        if not api_key:
            raise RuntimeError(
                "OPENAI_API_KEY is missing. "
                "Please add it to D:\\Learnos\\.env"
            )

        self.client = OpenAI(api_key=api_key)

        self.model = os.getenv(
            "OPENAI_MODEL",
            "gpt-4.1-mini",
        )

    def generate(self, prompt: str) -> str:
        try:
            response = self.client.responses.create(
                model=self.model,
                input=prompt,
            )

            if not response.output_text:
                raise RuntimeError(
                    "OpenAI returned an empty response."
                )

            return response.output_text.strip()

        except Exception as exc:
            raise RuntimeError(
                f"OpenAI generation failed using model "
                f"'{self.model}': {exc}"
            ) from exc


def get_ai_provider() -> AIProvider:
    """Return the configured AI provider."""

    provider = os.getenv(
        "AI_PROVIDER",
        "gemini",
    ).strip().lower()

    if provider == "gemini":
        return GeminiProvider()

    if provider == "openai":
        return OpenAIProvider()

    raise RuntimeError(
        f"Unsupported AI provider: '{provider}'. "
        "Choose 'gemini' or 'openai'."
    )

