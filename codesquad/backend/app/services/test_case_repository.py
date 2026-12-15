
import httpx

from app.core.config import settings
from app.schemas.test_cases import ChallengeTestCase


class TestCaseRepositoryError(Exception):
    pass


class TestCaseRepository:

    def __init__(self):
        self.base_url = settings.SUPABASE_URL.rstrip("/")
        self.service_key = settings.SUPABASE_SERVICE_ROLE_KEY

    async def get_challenge_test_cases(
        self,
        challenge_id: str,
    ) -> list[ChallengeTestCase]:

        if not self.base_url or not self.service_key:
            raise TestCaseRepositoryError(
                "Supabase backend configuration is missing."
            )

        url = f"{self.base_url}/rest/v1/challenge_test_cases"

        headers = {
            "apikey": self.service_key,
            "Authorization": f"Bearer {self.service_key}",
            "Content-Type": "application/json",
        }

        params = {
            "select": "id,challenge_id,input,expected_output,is_hidden,points",
            "challenge_id": f"eq.{challenge_id}",
            "order": "created_at.asc",
        }

        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.get(
                    url,
                    headers=headers,
                    params=params,
                )

                response.raise_for_status()
                data = response.json()

                return [
                    ChallengeTestCase(**item)
                    for item in data
                ]

        except httpx.HTTPStatusError as exc:
            raise TestCaseRepositoryError(
                f"Supabase rejected the test-case request: "
                f"{exc.response.text[:300]}"
            ) from exc

        except httpx.RequestError as exc:
            raise TestCaseRepositoryError(
                f"Could not connect to Supabase: {str(exc)}"
            ) from exc

        except (ValueError, TypeError) as exc:
            raise TestCaseRepositoryError(
                f"Invalid test-case data: {str(exc)}"
            ) from exc


test_case_repository = TestCaseRepository()
