
import httpx

from app.core.config import settings


class CodeSubmissionRepositoryError(Exception):
    """Raised when code submission database operations fail."""


class CodeSubmissionRepository:

    HISTORY_FIELDS = (
        "id,challenge_id,user_id,language,status,"
        "total_test_cases,passed_test_cases,earned_points,"
        "execution_time_seconds,memory_used_kb,error_message,"
        "submitted_at,evaluated_at"
    )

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
            "Authorization": f"Bearer {settings.SUPABASE_SERVICE_ROLE_KEY}",
            "Content-Type": "application/json",
        }

    async def verify_active_challenge(self, challenge_id: str) -> bool:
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
                return bool(response.json())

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
                    self.table_url,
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

    async def get_user_submissions(
        self,
        user_id: str,
        limit: int = 20,
        offset: int = 0,
        challenge_id: str | None = None,
    ) -> list[dict]:
        """Return paginated submission history for one user."""

        params = {
            "user_id": f"eq.{user_id}",
            "select": self.HISTORY_FIELDS,
            "order": "submitted_at.desc",
            "limit": str(limit),
            "offset": str(offset),
        }

        if challenge_id:
            params["challenge_id"] = f"eq.{challenge_id}"

        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.get(
                    self.table_url,
                    headers=self._get_headers(),
                    params=params,
                )
                response.raise_for_status()
                data = response.json()

                if not isinstance(data, list):
                    raise CodeSubmissionRepositoryError(
                        "Invalid submission history response."
                    )

                return data

        except httpx.HTTPError as exc:
            raise CodeSubmissionRepositoryError(
                "Unable to retrieve submission history."
            ) from exc

    async def get_user_submission(
        self,
        submission_id: str,
        user_id: str,
    ) -> dict | None:
        """Return one submission only when it belongs to the user."""

        params = {
            "id": f"eq.{submission_id}",
            "user_id": f"eq.{user_id}",
            "select": "*",
            "limit": "1",
        }

        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.get(
                    self.table_url,
                    headers=self._get_headers(),
                    params=params,
                )
                response.raise_for_status()
                data = response.json()

                if not data:
                    return None

                return data[0]

        except httpx.HTTPError as exc:
            raise CodeSubmissionRepositoryError(
                "Unable to retrieve submission details."
            ) from exc


code_submission_repository = CodeSubmissionRepository()
