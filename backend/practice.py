from fastapi import APIRouter, Depends
from typing import Annotated, Literal
from datetime import timedelta
from models import *
from ai import BaseModel, Options, Card, generate

router = APIRouter(prefix="/api")
DB = Annotated[Session, Depends(database)]
User = Annotated[str, Depends(guest)]


@router.post("/documents/{id}/tutor")
def tutor(id: str, o: Options, db: DB, user: User):
    if not o.question.strip() or sum(map(len, o.history)) > 4000:
        raise HTTPException(422, "Check question or conversation length")
    o.kind = "tutor"
    return generate(get(db, user, "document", id).data, o, user)


def add(db, user, id, card, level):
    return save(
        db, user, "card", dict(**card, level=level, interval=0, due=0), id
    ).public()


@router.post("/documents/{id}/cards")
def cards(id: str, o: Options, db: DB, user: User):
    o.kind = "cards"
    doc = get(db, user, "document", id).data
    return [add(db, user, id, c, o.level) for c in generate(doc, o, user)]


@router.post("/documents/{id}/manual")
def manual(id: str, c: Card, db: DB, user: User):
    doc = get(db, user, "document", id)
    if not 0 <= c.page <= len(doc.data["pages"]):
        raise HTTPException(422, "Invalid page")
    return add(db, user, id, c.model_dump(), "Personal")


@router.delete("/cards/{id}")
def delete(id: str, db: DB, user: User):
    db.delete(get(db, user, "card", id))
    db.commit()
    return True


@router.post("/cards/{id}/{rating}")
def rate(id: str, rating: Literal["Again", "Hard", "Good", "Easy"], db: DB, user: User):
    r = get(db, user, "card", id)
    old = r.data["interval"]
    days = min(
        365,
        {"Again": 0, "Hard": 1, "Good": max(3, old * 2), "Easy": max(7, old * 3)}[
            rating
        ],
    )
    due = datetime.now(timezone.utc) + timedelta(days=days, minutes=0 if days else 10)
    r.data = {**r.data, "interval": days, "due": round(due.timestamp() * 1000)}
    db.add(Record(owner=user, kind="review", doc=r.doc, data=dict(card=id, rating=rating)))
    db.commit()
    return r.public()


@router.get("/documents/{id}/adapt")
def adapt(id: str, db: DB, user: User):
    attempts = records(db, user, "result").filter_by(doc=id).all()
    topics = {}

    def entry(topic):
        return topics.setdefault(topic, dict(correct=0, total=0, recent=[], pages=[],
                                             due=0, struggles=0, why="", ok=False))

    doc = get(db, user, "document", id).data
    if doc["demo"]:
        import demo
        from catalog import catalog
        terms = (catalog[doc["course"]][-1].splitlines() if doc.get("course")
                 else demo.terms)
        for i, term in enumerate(terms):
            entry(term.split("|")[0] if isinstance(term, str) else term[0])["pages"].append(i//4+1)
    for row in records(db, user, "sheet").filter_by(doc=id):
        for point in row.data["sheet"]["points"]:
            entry(point["topic"])["pages"].append(point["page"])
    cards = {}
    for card in records(db, user, "card").filter_by(doc=id):
        item = cards[card.id] = entry(card.data["topic"])
        item["due"] += int(card.data["due"] <= datetime.now(timezone.utc).timestamp()*1000)
        if card.data["page"]:
            item["pages"].append(card.data["page"])
    for review in records(db, user, "review").filter_by(doc=id):
        item = cards.get(review.data["card"])
        if item and review.data["rating"] in ("Hard", "Again"):
            item["struggles"] += 1
    for r in attempts:
        for a, q in zip(r.data["answers"], r.data["items"]):
            item = entry(q["topic"])
            right = a == q["correct"]
            item["total"] += 1
            item["correct"] += int(right)
            if len(item["recent"]) < 5:
                item["recent"].append(right)
            if not right and not item["why"]:
                item["why"] = q["explanation"]
            item["pages"].append(q["page"])
    for item in topics.values():
        item["pages"] = sorted(set(item["pages"]))
        item["page"] = next(iter(item["pages"]), 0)
        n, k = item["total"], item["correct"]
        item["accuracy"] = round(100*k/n) if n else None
        item["ok"] = n >= 3 and k/n >= .8 and all(item["recent"][:2])
        item["status"] = ("solid" if item["ok"] else "new" if not n else
                          "gap" if n-k >= 2 and k/n < .6 else "practice")
        item["priority"] = (0 if item["ok"] else 3*item["recent"].count(False)
                            + min(3,n-k)) + item["due"] + min(2,item["struggles"])
    score = attempts[0].data["percent"] if attempts else 0
    return dict(level="Advanced" if score >= 85 else "Intermediate" if score >= 60 else "Beginner",
                topics=topics)


@router.post("/cards/{id}/update/content")
def update_card(id: str, c: Card, db: DB, user: User):
    row = get(db, user, "card", id)
    doc = get(db, user, "document", row.doc)
    if not 0 <= c.page <= len(doc.data["pages"]):
        raise HTTPException(422, "Invalid page")
    row.data = {**row.data, **c.model_dump(), "interval": 0, "due": 0}
    db.commit()
    return row.public()
