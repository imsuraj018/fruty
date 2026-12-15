
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class CodeLanguage(str, Enum):
    CPP = "cpp"
    PYTHON = "python"
    JAVA = "java"
    JAVASCRIPT = "javascript"


# Judge0 language IDs.
# Verify available IDs with your Judge0 provider.
LANGUAGE_IDS = {
    CodeLanguage.CPP: 54,
    CodeLanguage.PYTHON: 71,
    CodeLanguage.JAVA: 62,
    CodeLanguage.JAVASCRIPT: 63,
}


class CodeExecutionRequest(BaseModel):
    language: CodeLanguage
    source_code: str = Field(
        min_length=1,
        max_length=50000,
    )
    stdin: str = Field(
        default="",
        max_length=10000,
    )

    cpu_time_limit: float = Field(
        default=2.0,
        ge=1.0,
        le=5.0,
    )
    memory_limit: int = Field(
        default=128000,
        ge=32768,
        le=256000,
    )


class ExecutionStatus(BaseModel):
    id: Optional[int] = None
    description: str


class CodeExecutionResponse(BaseModel):
    token: str
    status: Optional[ExecutionStatus] = None

    stdout: Optional[str] = None
    stderr: Optional[str] = None
    compile_output: Optional[str] = None

    time: Optional[str] = None
    memory: Optional[int] = None

    message: Optional[str] = None
