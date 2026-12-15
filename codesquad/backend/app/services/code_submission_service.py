
from datetime import datetime, timezone

from app.schemas.test_cases import ChallengeEvaluationRequest
from app.services.testcase_evaluator import evaluate_challenge

from app.services.code_submission_repository import (
    CodeSubmissionRepositoryError,
    code_submission_repository,
)


class CodeSubmissionServiceError(Exception):
    """Raised when the code submission workflow fails."""


async def submit_and_evaluate(
    request: ChallengeEvaluationRequest,
    user_id: str,
) -> dict:

    repository = code_submission_repository

    # 1. Verify that the challenge exists and is active.
    is_active = await repository.verify_active_challenge(
        request.challenge_id
    )

    if not is_active:
        raise CodeSubmissionServiceError(
            "Challenge does not exist or is not active."
        )

    # 2. Save the student's code before evaluation.
    submission = await repository.create_submission(
        challenge_id=request.challenge_id,
        user_id=user_id,
        language=request.language.value,
        source_code=request.source_code,
    )

    submission_id = submission["id"]

    try:
        # 3. Execute public and hidden test cases.
        evaluation = await evaluate_challenge(request)

        # 4. Determine final evaluation status.
        final_status = (
            "accepted"
            if evaluation.all_passed
            else "rejected"
        )

        # 5. Persist evaluation results.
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
        # Mark the record if evaluation or result persistence fails.
        try:
            await repository.update_submission(
                submission_id=submission_id,
                updates={
                    "status": "evaluation_error",
                    "earned_points": 0,
                    "evaluated_at": (
                        datetime.now(timezone.utc).isoformat()
                    ),
                },
            )
        except Exception:
            pass

        raise
