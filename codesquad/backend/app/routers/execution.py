
from fastapi import APIRouter, HTTPException, Path

from app.schemas.execution import (
    CodeExecutionRequest,
    CodeExecutionResponse,
    ExecutionStatus,
)
from app.services.judge0_service import (
    judge0_service,
    Judge0ServiceError,
)
from app.services.execution_runner import (
    run_and_wait,
    ExecutionTimeoutError,
)

router = APIRouter(
    prefix="/api/v1/execution",
    tags=["Code Execution"],
)


@router.post(
    "/run",
    response_model=CodeExecutionResponse,
)
async def run_code(request: CodeExecutionRequest):

    try:
        token = await judge0_service.create_submission(request)

        return CodeExecutionResponse(
            token=token,
            status=ExecutionStatus(
                id=1,
                description="In Queue",
            ),
        )

    except Judge0ServiceError as exc:
        raise HTTPException(
            status_code=502,
            detail=str(exc),
        ) from exc


@router.post(
    "/run-and-wait",
    response_model=CodeExecutionResponse,
)
async def run_code_and_wait(request: CodeExecutionRequest):

    try:
        return await run_and_wait(request)

    except ExecutionTimeoutError as exc:
        raise HTTPException(
            status_code=504,
            detail=str(exc),
        ) from exc

    except Judge0ServiceError as exc:
        raise HTTPException(
            status_code=502,
            detail=str(exc),
        ) from exc

    except RuntimeError as exc:
        raise HTTPException(
            status_code=502,
            detail=str(exc),
        ) from exc


@router.get(
    "/{token}",
    response_model=CodeExecutionResponse,
)
async def get_execution_result(
    token: str = Path(min_length=1, max_length=128),
):

    try:
        return await judge0_service.get_submission(token)

    except Judge0ServiceError as exc:
        raise HTTPException(
            status_code=502,
            detail=str(exc),
        ) from exc
