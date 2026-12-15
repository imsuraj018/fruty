
import httpx

from app.core.config import settings


class CodeSubmissionRepositoryError(Exception):
    """Raised when code submission database operations fail."""


class CodeSubmissionRepository:

    def __init__(self):
        self.base_url = settings.SUPABASE_URL.rstrip("/")
        self.table_url = f"{self.base_url}/rest/v1/code_submissions"

    def _get_headers(self):
        if not settings.SUPABASE_SERVICE_ROLE_KEY:
            raise CodeSubmissionRepositoryError(
                "Supabase service role key is not configured."
            )

        return {
            "apikey": settings.SUPABASE_SERVICE_ROLE_KEY,
            "Authorization": (
                f"Bearer {settings.SUPABASE_SERVICE_ROLE_KEY}"
            ),
            "Content-Type": "application/json",
        }

    async def verify_active_challenge(
        self,
        challenge_id: str,
    ) -> bool:
        url = f"{self.base_url}/rest/v1/challenges"

        params = {
            "id": f"eq.{challenge_id}",
            "is_active": "eq.true",
            "select": "id",
            "limit": "1",
        }

        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.get(
                    url,
                    headers=self._get_headers(),
                    params=params,
                )

                response.raise_for_status()
                data = response.json()

                return bool(data)

        except httpx.HTTPError as exc:
            raise CodeSubmissionRepositoryError(
                "Unable to verify challenge."
            ) from exc

    async def create_submission(
        self,
        challenge_id: str,
        user_id: str,
        language: str,
        source_code: str,
    ) -> dict:

        payload = {
            "challenge_id": challenge_id,
            "user_id": user_id,
            "language": language,
            "source_code": source_code,
            "status": "evaluating",
        }

        headers = {
            **self._get_headers(),
            "Prefer": "return=representation",
        }

        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.post(
                    self.table_url,
                    headers=headers,
                    json=payload,
                )

                response.raise_for_status()
                data = response.json()

                if not data:
                    raise CodeSubmissionRepositoryError(
                        "Submission was not returned by Supabase."
                    )

                return data[0]

        except httpx.HTTPError as exc:
            raise CodeSubmissionRepositoryError(
                "Unable to save code submission."
            ) from exc

    async def update_submission(
        self,
        submission_id: str,
        updates: dict,
    ) -> dict:

        url = self.table_url

        params = {
            "id": f"eq.{submission_id}",
            "select": "*",
        }

        headers = {
            **self._get_headers(),
            "Prefer": "return=representation",
        }

        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.patch(
                    url,
                    headers=headers,
                    params=params,
                    json=updates,
                )

                response.raise_for_status()
                data = response.json()

                if not data:
                    raise CodeSubmissionRepositoryError(
                        "Submission update returned no record."
                    )

                return data[0]

        except httpx.HTTPError as exc:
            raise CodeSubmissionRepositoryError(
                "Unable to update code submission."
            ) from exc


code_submission_repository = CodeSubmissionRepository()
