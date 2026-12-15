
from app.schemas.execution import CodeExecutionRequest
from app.schemas.test_cases import (
    ChallengeEvaluationRequest,
    ChallengeEvaluationResponse,
    TestCaseResult,
)

from app.services.execution_runner import run_and_wait
from app.services.test_case_repository import (
    test_case_repository,
    TestCaseRepositoryError,
)


def normalize_output(value: str | None) -> str:
    if value is None:
        return ""

    return "\n".join(
        line.rstrip()
        for line in value.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    ).rstrip("\n")


async def evaluate_challenge(
    request: ChallengeEvaluationRequest,
) -> ChallengeEvaluationResponse:

    test_cases = await test_case_repository.get_challenge_test_cases(
        request.challenge_id
    )

    if not test_cases:
        raise TestCaseRepositoryError(
            "No test cases are configured for this challenge."
        )

    results = []
    earned_points = 0
    total_points = sum(case.points for case in test_cases)
    passed_count = 0

    for case in test_cases:

        execution_request = CodeExecutionRequest(
            language=request.language,
            source_code=request.source_code,
            stdin=case.input,
            cpu_time_limit=2,
            memory_limit=128000,
        )

        execution = await run_and_wait(execution_request)

        status = (
            execution.status.description
            if execution.status
            else "Unknown"
        )

        actual_output = normalize_output(execution.stdout)
        expected_output = normalize_output(case.expected_output)

        passed = (
            status == "Accepted"
            and actual_output == expected_output
        )

        if passed:
            passed_count += 1
            earned_points += case.points

        results.append(
            TestCaseResult(
                test_case_id=case.id,
                passed=passed,
                status="Passed" if passed else status
                    if status != "Accepted" else "Wrong Answer",
                is_hidden=case.is_hidden,
                actual_output=(
                    None if case.is_hidden else execution.stdout
                ),
                expected_output=(
                    None if case.is_hidden else case.expected_output
                ),
            )
        )

    failed_count = len(test_cases) - passed_count

    return ChallengeEvaluationResponse(
        challenge_id=request.challenge_id,
        total_test_cases=len(test_cases),
        passed_test_cases=passed_count,
        failed_test_cases=failed_count,
        earned_points=earned_points,
        total_points=total_points,
        all_passed=failed_count == 0,
        results=results,
    )
