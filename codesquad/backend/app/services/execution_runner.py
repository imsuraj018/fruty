
import asyncio
import time

from app.core.config import settings
from app.schemas.execution import (
    CodeExecutionRequest,
    CodeExecutionResponse,
)
from app.services.judge0_service import judge0_service


class ExecutionTimeoutError(Exception):
    """Raised when code execution exceeds the polling deadline."""


async def run_and_wait(
    request: CodeExecutionRequest,
) -> CodeExecutionResponse:

    token = await judge0_service.create_submission(request)

    start_time = time.monotonic()

    while True:
        result = await judge0_service.get_submission(token)

        if result.status is None:
            raise RuntimeError(
                "Judge0 returned an execution result without a status."
            )

        # Judge0 status 1 = In Queue
        # Judge0 status 2 = Processing
        if result.status.id not in (1, 2):
            return result

        elapsed = time.monotonic() - start_time

        if elapsed >= settings.JUDGE0_MAX_WAIT_SECONDS:
            raise ExecutionTimeoutError(
                f"Execution did not finish within "
                f"{settings.JUDGE0_MAX_WAIT_SECONDS} seconds. "
                f"Submission token: {token}"
            )

        await asyncio.sleep(settings.JUDGE0_POLL_INTERVAL)
