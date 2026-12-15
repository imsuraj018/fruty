
from typing import Optional

from pydantic import BaseModel, Field

from app.schemas.execution import CodeLanguage


class ChallengeEvaluationRequest(BaseModel):
    challenge_id: str = Field(min_length=1, max_length=100)
    language: CodeLanguage
    source_code: str = Field(min_length=1, max_length=50000)


class ChallengeTestCase(BaseModel):
    id: str
    challenge_id: str
    input: str
    expected_output: str
    is_hidden: bool = False
    points: int = 1


class TestCaseResult(BaseModel):
    test_case_id: str
    passed: bool
    status: str
    is_hidden: bool

    # Hidden test details must never be returned to the frontend.
    actual_output: Optional[str] = None
    expected_output: Optional[str] = None


class ChallengeEvaluationResponse(BaseModel):
    challenge_id: str
    total_test_cases: int
    passed_test_cases: int
    failed_test_cases: int
    earned_points: int
    total_points: int
    all_passed: bool
    results: list[TestCaseResult]
