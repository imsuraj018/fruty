
from datetime import datetime, timezone

from app.schemas.test_cases import ChallengeEvaluationRequest
from app.services.testcase_evaluator import evaluate_challenge

from app.services.code_submission_repository import (
    CodeSubmissionRepositoryError,
    code_submission_repository,
)


class CodeSubmissionServiceError(Exception):
    """Raised when the code submission workflow fails."""


class CodeSubmissionNotFoundError(Exception):
    """Raised when a submission does not exist for the current user."""


async def submit_and_evaluate(
    request: ChallengeEvaluationRequest,
    user_id: str,
) -> dict:

    repository = code_submission_repository

    is_active = await repository.verify_active_challenge(
        request.challenge_id
    )

    if not is_active:
        raise CodeSubmissionServiceError(
            "Challenge does not exist or is not active."
        )

    submission = await repository.create_submission(
        challenge_id=request.challenge_id,
        user_id=user_id,
        language=request.language.value,
        source_code=request.source_code,
    )

    submission_id = submission["id"]

    try:
        evaluation = await evaluate_challenge(request)

        final_status = (
            "accepted"
            if evaluation.all_passed
            else "rejected"
        )

        updates = {
            "status": final_status,
            "total_test_cases": evaluation.total_test_cases,
            "passed_test_cases": evaluation.passed_test_cases,
            "earned_points": (
                evaluation.earned_points
                if evaluation.all_passed
                else 0
            ),
            "evaluated_at": datetime.now(timezone.utc).isoformat(),
        }

        updated_submission = await repository.update_submission(
            submission_id=submission_id,
            updates=updates,
        )

        return {
            "submission_id": submission_id,
            "status": final_status,
            "evaluation": evaluation,
            "submission": updated_submission,
        }

    except Exception:
        try:
            await repository.update_submission(
                submission_id=submission_id,
                updates={
                    "status": "evaluation_error",
                    "earned_points": 0,
                    "evaluated_at": datetime.now(
                        timezone.utc
                    ).isoformat(),
                },
            )
        except Exception:
            pass

        raise


async def get_submission_history(
    user_id: str,
    limit: int = 20,
    offset: int = 0,
    challenge_id: str | None = None,
) -> list[dict]:
    """Retrieve the authenticated user's submission history."""

    return await code_submission_repository.get_user_submissions(
        user_id=user_id,
        limit=limit,
        offset=offset,
        challenge_id=challenge_id,
    )


async def get_submission_details(
    submission_id: str,
    user_id: str,
) -> dict:
    """Retrieve a submission belonging to the authenticated user."""

    submission = await code_submission_repository.get_user_submission(
        submission_id=submission_id,
        user_id=user_id,
    )

    if submission is None:
        raise CodeSubmissionNotFoundError(
            "Submission not found."
        )

    return submission
