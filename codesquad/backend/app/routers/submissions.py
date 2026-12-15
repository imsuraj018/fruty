
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import get_current_user_id

from app.schemas.test_cases import (
    ChallengeEvaluationRequest,
)

from app.services.code_submission_service import (
    submit_and_evaluate,
    CodeSubmissionServiceError,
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
        result = await submit_and_evaluate(
            request=request,
            user_id=user_id,
        )

        return result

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
