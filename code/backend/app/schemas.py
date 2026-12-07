from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class DemoItemCreate(BaseModel):
    title: str = Field(min_length=1)
    note: str | None = None
    completed: bool = False

    @field_validator("title")
    @classmethod
    def normalize_title(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("title must not be blank")
        return value


class DemoItemUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1)
    note: str | None = None
    completed: bool | None = None

    @field_validator("title")
    @classmethod
    def normalize_title(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        if not value:
            raise ValueError("title must not be blank")
        return value

    @model_validator(mode="after")
    def reject_explicit_null_non_nullable_fields(self) -> "DemoItemUpdate":
        for field in ("title", "completed"):
            if field in self.model_fields_set and getattr(self, field) is None:
                raise ValueError(f"{field} cannot be null")
        return self


class DemoItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    note: str | None
    completed: bool
