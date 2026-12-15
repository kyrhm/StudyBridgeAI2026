import os, uuid, hashlib
from datetime import datetime, timezone
from dotenv import load_dotenv
from fastapi import Header, HTTPException
from sqlalchemy import create_engine, Column, String, JSON
from sqlalchemy.orm import declarative_base, Session

if os.getenv("STUDY_TEST") != "1":
    load_dotenv()
Base = declarative_base()
engine = create_engine(
    os.getenv("DATABASE_URL", "sqlite:///study.db"),
    connect_args={"check_same_thread": False},
)


class Record(Base):
    __tablename__ = "records"
    id = Column(String, primary_key=True, default=lambda: uuid.uuid4().hex)
    owner = Column(String, index=True)
    kind = Column(String)
    doc = Column(String, index=True)
    data = Column(JSON)
    date = Column(String, default=lambda: datetime.now(timezone.utc).isoformat())

    def public(self):
        return dict(id=self.id, date=self.date, doc=self.doc, **self.data)


Base.metadata.create_all(engine)


def database():
    with Session(engine, expire_on_commit=False) as db:
        yield db


def guest(x_session: str = Header(pattern="^[a-f0-9]{64}$")):
    return hashlib.sha256(x_session.encode()).hexdigest()


def records(db, user, kind):
    return (
        db.query(Record).filter_by(owner=user, kind=kind).order_by(Record.date.desc())
    )


def get(db, user, kind, id):
    r = records(db, user, kind).filter_by(id=id).first()
    if not r:
        raise HTTPException(404, "Item unavailable")
    return r


def save(db, user, kind, data, doc=None):
    r = Record(owner=user, kind=kind, data=data, doc=doc)
    db.add(r)
    db.commit()
    return r
