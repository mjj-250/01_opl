from __future__ import annotations

import os
from collections.abc import Generator

from fastapi import Depends, FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker

from .database import Base, prepare_sqlite_path
from .models import DemoItem
from .schemas import DemoItemCreate, DemoItemOut, DemoItemUpdate


def create_app(database_url: str | None = None) -> FastAPI:
    """Create an isolated app instance, allowing tests to supply their own database."""
    url = database_url or os.getenv("OPL_DATABASE_URL", "sqlite:///./data/opl_demo.db")
    prepare_sqlite_path(url)

    engine_options = {}
    if url.startswith("sqlite"):
        engine_options["connect_args"] = {"check_same_thread": False}
    engine = create_engine(url, **engine_options)
    session_factory = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(engine)

    app = FastAPI(
        title="OPL Personal OS Demo API",
        version="0.1.0",
        description="Independent sample CRUD API; existing frontend data remains mocked.",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    def get_db() -> Generator[Session, None, None]:
        db = session_factory()
        try:
            yield db
        finally:
            db.close()

    @app.get("/api/health", tags=["system"])
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/api/demo-items", response_model=list[DemoItemOut], tags=["demo items"])
    def list_demo_items(db: Session = Depends(get_db)) -> list[DemoItem]:
        return list(db.scalars(select(DemoItem).order_by(DemoItem.id)).all())

    @app.post(
        "/api/demo-items",
        response_model=DemoItemOut,
        status_code=status.HTTP_201_CREATED,
        tags=["demo items"],
    )
    def create_demo_item(
        payload: DemoItemCreate,
        db: Session = Depends(get_db),
    ) -> DemoItem:
        item = DemoItem(**payload.model_dump())
        db.add(item)
        db.commit()
        db.refresh(item)
        return item

    @app.patch("/api/demo-items/{item_id}", response_model=DemoItemOut, tags=["demo items"])
    def update_demo_item(
        item_id: int,
        payload: DemoItemUpdate,
        db: Session = Depends(get_db),
    ) -> DemoItem:
        item = db.get(DemoItem, item_id)
        if item is None:
            raise HTTPException(status_code=404, detail="Demo item not found")

        changes = payload.model_dump(exclude_unset=True)
        for field, value in changes.items():
            setattr(item, field, value)
        db.commit()
        db.refresh(item)
        return item

    @app.delete(
        "/api/demo-items/{item_id}",
        status_code=status.HTTP_204_NO_CONTENT,
        tags=["demo items"],
    )
    def delete_demo_item(item_id: int, db: Session = Depends(get_db)) -> Response:
        item = db.get(DemoItem, item_id)
        if item is None:
            raise HTTPException(status_code=404, detail="Demo item not found")
        db.delete(item)
        db.commit()
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    return app


app = create_app()
