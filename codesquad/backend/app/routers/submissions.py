
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    status,
)

from app.core.security import get_current_user_id

from app.schemas.test_cases import ChallengeEvaluationRequest

from app.services.code_submission_service import (
    submit_and_evaluate,
    get_submission_history,
    get_submission_details,
    CodeSubmissionServiceError,
    CodeSubmissionNotFoundError,
)

from app.services.code_submission_repository import (
    CodeSubmissionRepositoryError,
)

from app.services.execution_runner import ExecutionTimeoutError

from app.services.test_case_repository import (
    TestCaseRepositoryError,
)


router = APIRouter(
    prefix="/api/v1/submissions",
    tags=["Code Submissions"],
)


@router.post(
    "/evaluate",
    status_code=status.HTTP_200_OK,
)
async def evaluate_submission(
    request: ChallengeEvaluationRequest,
    user_id: str = Depends(get_current_user_id),
):
    try:
        return await submit_and_evaluate(
            request=request,
            user_id=user_id,
        )

    except CodeSubmissionServiceError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except ExecutionTimeoutError:
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail="Code evaluation timed out.",
        )

    except (
        TestCaseRepositoryError,
        CodeSubmissionRepositoryError,
    ):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to complete submission processing.",
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Code submission evaluation failed.",
        )


@router.get(
    "/history",
    status_code=status.HTTP_200_OK,
)
async def submission_history(
    limit: int = Query(default=20, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    challenge_id: str | None = Query(default=None),
    user_id: str = Depends(get_current_user_id),
):
    try:
        submissions = await get_submission_history(
            user_id=user_id,
            limit=limit,
            offset=offset,
            challenge_id=challenge_id,
        )

        return {
            "items": submissions,
            "limit": limit,
            "offset": offset,
            "count": len(submissions),
        }

    except CodeSubmissionRepositoryError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to retrieve submission history.",
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to retrieve submission history.",
        )


@router.get(
    "/{submission_id}",
    status_code=status.HTTP_200_OK,
)
async def submission_details(
    submission_id: str,
    user_id: str = Depends(get_current_user_id),
):
    try:
        return await get_submission_details(
            submission_id=submission_id,
            user_id=user_id,
        )

    except CodeSubmissionNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )

    except CodeSubmissionRepositoryError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to retrieve submission details.",
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to retrieve submission details.",
        )
