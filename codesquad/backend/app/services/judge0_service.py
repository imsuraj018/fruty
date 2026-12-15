
import httpx

from app.core.config import settings
from app.schemas.execution import (
    CodeExecutionRequest,
    CodeExecutionResponse,
    ExecutionStatus,
    LANGUAGE_IDS,
)


class Judge0ServiceError(Exception):
    """Raised when Judge0 API communication fails."""


class Judge0Service:

    def __init__(self):
        self.base_url = settings.JUDGE0_BASE_URL.rstrip("/")

    def _get_headers(self):
        headers = {
            "Content-Type": "application/json",
        }

        if settings.JUDGE0_API_KEY:
            headers["X-RapidAPI-Key"] = settings.JUDGE0_API_KEY

        if settings.JUDGE0_API_HOST:
            headers["X-RapidAPI-Host"] = settings.JUDGE0_API_HOST

        return headers

    async def create_submission(
        self,
        request: CodeExecutionRequest,
    ) -> str:
        language_id = LANGUAGE_IDS[request.language]

        payload = {
            "source_code": request.source_code,
            "language_id": language_id,
            "stdin": request.stdin,
            "cpu_time_limit": request.cpu_time_limit,
            "memory_limit": request.memory_limit,
        }

        url = f"{self.base_url}/submissions"

        try:
            async with httpx.AsyncClient(
                timeout=settings.JUDGE0_REQUEST_TIMEOUT
            ) as client:
                response = await client.post(
                    url,
                    params={
                        "base64_encoded": "false",
                        "wait": "false",
                    },
                    json=payload,
                    headers=self._get_headers(),
                )

                response.raise_for_status()
                data = response.json()

                token = data.get("token")

                if not token:
                    raise Judge0ServiceError(
                        "Judge0 did not return a submission token."
                    )

                return token

        except httpx.HTTPStatusError as exc:
            raise Judge0ServiceError(
                f"Judge0 rejected the submission: "
                f"{exc.response.text[:500]}"
            ) from exc

        except httpx.RequestError as exc:
            raise Judge0ServiceError(
                f"Could not connect to Judge0: {str(exc)}"
            ) from exc

    async def get_submission(
        self,
        token: str,
    ) -> CodeExecutionResponse:

        url = f"{self.base_url}/submissions/{token}"

        try:
            async with httpx.AsyncClient(
                timeout=settings.JUDGE0_REQUEST_TIMEOUT
            ) as client:
                response = await client.get(
                    url,
                    params={"base64_encoded": "false"},
                    headers=self._get_headers(),
                )

                response.raise_for_status()
                data = response.json()

                status_data = data.get("status")

                status = None
                if status_data:
                    status = ExecutionStatus(
                        id=status_data.get("id"),
                        description=status_data.get(
                            "description", "Unknown"
                        ),
                    )

                return CodeExecutionResponse(
                    token=token,
                    status=status,
                    stdout=data.get("stdout"),
                    stderr=data.get("stderr"),
                    compile_output=data.get("compile_output"),
                    time=data.get("time"),
                    memory=data.get("memory"),
                    message=data.get("message"),
                )

        except httpx.HTTPStatusError as exc:
            raise Judge0ServiceError(
                f"Judge0 result request failed: "
                f"{exc.response.text[:500]}"
            ) from exc

        except httpx.RequestError as exc:
            raise Judge0ServiceError(
                f"Could not retrieve Judge0 result: {str(exc)}"
            ) from exc


judge0_service = Judge0Service()
