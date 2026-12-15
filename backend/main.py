from fastapi import FastAPI, Request, Depends, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from typing import Annotated
import pymupdf
from models import *
from ai import Options, generate, BaseModel, Field
import demo
import catalog

app = FastAPI(title="StudyBridge AI")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("FRONTEND_ORIGIN", "http://localhost:5173").split(","),
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type", "X-Session"],
)
from fastapi.responses import JSONResponse


@app.middleware("http")
async def body_limit(request: Request, call_next):
    if request.method == "POST":
        size = request.headers.get("content-length", "")
        limit = 11 * 1024 * 1024 if request.url.path == "/api/documents" else 48000
        if not size.isdecimal() or len(size) > 12 or int(size) > limit:
            return JSONResponse({"detail": "Missing length or request too large"}, 413)
    return await call_next(request)


DB = Annotated[Session, Depends(database)]
User = Annotated[str, Depends(guest)]


@app.get("/api/documents")
def listing(db: DB, user: User):
    return dict(
        ai=bool(os.getenv("OPENAI_API_KEY")),
        documents=[
            dict(
                id=r.id,
                date=r.date,
                title=r.data["title"],
                demo=r.data["demo"],
                count=len(r.data["pages"]),
            )
            for r in records(db, user, "document")
        ],
    )


@app.post("/api/demo")
def campus(db: DB, user: User, course: str = "network"):
    if course not in {"network", *catalog.catalog}:
        raise HTTPException(404, "Unknown demo")
    for r in records(db, user, "document"):
        if r.data["demo"] and r.data.get("course", "network") == course:
            return r.public()
    return save(
        db, user, "document", catalog.content(course) if course != "network" else dict(title="Campus networks", pages=demo.pages, demo=True)
    ).public()


@app.post("/api/documents")
def upload(
    db: DB,
    user: User,
    file: UploadFile | None = File(None),
    title: str = Form("Notes", max_length=180),
    text: str = Form(""),
):
    if file:
        raw = file.file.read(10485761)
        if len(raw) > 10485760:
            raise HTTPException(413, "Maximum 10 MB")
        if not raw.startswith(b"%PDF-") or not (file.filename or "").lower().endswith(
            ".pdf"
        ):
            raise HTTPException(422, "Choose a PDF")
        title = file.filename[:180]
        try:
            with pymupdf.open(stream=raw, filetype="pdf") as pdf:
                if pdf.needs_pass or len(pdf) > 200:
                    raise ValueError()
                pages = [p.get_text(sort=True).strip() for p in pdf]
        except Exception:
            raise HTTPException(422, "Invalid, locked or over 200 pages")
    else:
        pages = [text.strip()]
    if not any(pages):
        raise HTTPException(422, "No readable text. Scans require OCR.")
    if sum(map(len, pages)) > 500000:
        raise HTTPException(413, "Maximum 500,000 characters")
    for existing in records(db, user, "document"):
        if not existing.data["demo"] and existing.data["pages"] == pages:
            raise HTTPException(409, "Already imported · " + existing.data["title"])
    return save(
        db, user, "document", dict(title=title, pages=pages, demo=False)
    ).public()


@app.get("/api/documents/{id}")
def document(id: str, db: DB, user: User):
    return get(db, user, "document", id).public()


@app.delete("/api/documents/{id}")
def remove(id: str, db: DB, user: User):
    r = get(db, user, "document", id)
    db.query(Record).filter_by(owner=user, doc=id).delete()
    db.delete(r)
    db.commit()
    return True


@app.post("/api/documents/{id}/summary")
@app.post("/api/documents/{id}/explain")
def summary(id: str, o: Options, db: DB, user: User, request: Request):
    o.focus = []
    o.question = ""
    o.history = []
    o.kind = request.url.path.split("/")[-1]
    doc = get(db, user, "document", id)
    key = o.model_dump()
    if not doc.data["demo"]:
        for row in records(db, user, "sheet").filter_by(doc=id):
            if row.data["options"] == key:
                return row.data["sheet"]
    result = generate(doc.data, o, user)
    if not doc.data["demo"]:
        save(db, user, "sheet", dict(options=key, sheet=result), id)
    return result


class Rename(BaseModel):
    title: str = Field(min_length=1, max_length=180, pattern=r"\S")


@app.post("/api/documents/{id}/rename")
def rename(id: str, body: Rename, db: DB, user: User):
    doc = get(db, user, "document", id)
    doc.data = {**doc.data, "title": body.title.strip()}
    db.commit()
    return doc.public()


@app.post("/api/documents/{id}/quiz")
def quiz(id: str, o: Options, db: DB, user: User):
    o.kind = "quiz"
    o.question = ""
    o.history = []
    doc = get(db, user, "document", id).data
    if doc["demo"] and o.page and o.count > 5:
        raise HTTPException(422, "Choose 5 questions for one demo page.")
    items = generate(doc, o, user)
    r = save(db, user, "quiz", dict(items=items, level=o.level), id)
    return dict(
        id=r.id,
        items=[dict(question=q["question"], options=q["options"]) for q in items],
    )


class Answers(BaseModel):
    answers: list[int] = Field(max_length=20)


@app.post("/api/quiz/{id}/submit")
def submit(id: str, a: Answers, db: DB, user: User):
    r = get(db, user, "quiz", id)
    items = r.data["items"]
    if len(a.answers) != len(items) or any(x not in range(-1, 4) for x in a.answers):
        raise HTTPException(422, "Answer every question")
    score = sum(x == q["correct"] for x, q in zip(a.answers, items))
    r.data = dict(
        **r.data,
        answers=a.answers,
        score=score,
        percent=round(100 * score / len(items))
    )
    r.kind = "result"
    r.date = datetime.now(timezone.utc).isoformat()
    db.commit()
    return r.public()


@app.get("/api/stats")
def stats(db: DB, user: User):
    results = [r.public() for r in records(db, user, "result")]
    return dict(
        results=results,
        average=(
            round(sum(r["percent"] for r in results) / len(results))
            if results
            else None
        ),
        cards=[r.public() for r in records(db, user, "card")],
    )


from practice import router

app.include_router(router)
dist = Path(__file__).resolve().parents[1] / "frontend" / "dist"
if dist.exists():
    app.mount("/", StaticFiles(directory=dist, html=True), name="web")
