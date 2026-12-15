import os, tempfile, unittest
from unittest.mock import patch

os.environ["STUDY_TEST"] = "1"
temp = tempfile.TemporaryDirectory()
os.environ["DATABASE_URL"] = "sqlite:///" + temp.name + "/test.db"
from fastapi.testclient import TestClient
from main import app, pymupdf
import ai, httpx

c = TestClient(app, headers={"X-Session": "a" * 64})


class Tests(unittest.TestCase):
    def test_pdf(self):
        with pymupdf.open() as pdf:
            for t in ["Hello", "World"]:
                pdf.new_page().insert_text((72, 72), t)
            doc = c.post(
                "/api/documents", files={"file": ("course.pdf", pdf.tobytes())}
            ).json()
        self.assertEqual(doc["pages"], ["Hello", "World"])
        url = "/api/documents/" + doc["id"]
        self.assertEqual(c.get(url, headers={"X-Session": "b" * 64}).status_code, 404)
        with patch.dict(os.environ, OPENAI_API_KEY="mock"), patch(
            "httpx.post", side_effect=httpx.ConnectError("offline")
        ):
            self.assertEqual(c.post(url + "/summary", json={}).status_code, 502)
        c.delete(url)
        self.assertEqual(c.get(url).status_code, 404)

    def test_invalid(self):
        for b in [b"abc", b"%PDF-broken", b"x" * 10485761]:
            self.assertIn(
                c.post("/api/documents", files={"file": ("bad.pdf", b)}).status_code,
                [413, 422],
            )

    def test_schema(self):
        with self.assertRaises(ValueError):
            ai.Quiz.model_validate_json('{"items":[{}]}')
        with self.assertRaises(ValueError):
            ai.validate({"points": [{"page": 4}]}, ai.Options(), {1}, ["A"])

    def test_demo(self):
        url = "/api/documents/" + c.post("/api/demo").json()["id"]
        self.assertIn(
            "موقع الجامعة", c.post(url + "/explain", json={"lang": "AR"}).json()["summary"]
        )
        for n in (5, 10, 20):
            quiz = c.post(url + "/quiz", json={"count": n}).json()
            self.assertEqual(len(quiz["items"]), n)
            self.assertNotIn("correct", quiz["items"][0])
            r = c.post(
                "/api/quiz/" + quiz["id"] + "/submit", json={"answers": [0] * n}
            ).json()
            self.assertEqual(r["score"], sum(q["correct"] == 0 for q in r["items"]))

    def test_mock_provider(self):
        import json

        sheet = dict(
            summary="A",
            example="B",
            remember="C",
            points=[dict(topic="DNS", body="Name", original="DNS", page=1)],
        )

        def fake(*args, **kw):
            return httpx.Response(
                200,
                request=httpx.Request("POST", args[0]),
                json={"choices": [{"message": {"content": json.dumps(sheet)}}]},
            )

        url = (
            "/api/documents/"
            + c.post("/api/documents", data={"text": "DNS"}).json()["id"]
            + "/summary"
        )
        with patch.dict(os.environ, OPENAI_API_KEY="mock"), patch(
            "httpx.post", side_effect=fake
        ):
            self.assertEqual(c.post(url, json={}).json(), sheet)
            sheet["points"][0]["original"] = "Other text"
            self.assertEqual(c.post(url, json={}).json()["summary"], "A")
            self.assertEqual(c.post(url, json={"lang":"FR"}).status_code, 502)

    def test_practice(self):
        d = c.post("/api/demo").json()["id"]
        url = "/api/documents/" + d
        self.assertEqual(
            c.post(url + "/tutor", json={"question": "DNS ?"}).json()["pages"], [3]
        )
        card = c.post(url + "/cards", json={}).json()[0]
        path = "/api/cards/" + card["id"]
        self.assertEqual(c.post(path + "/Easy").json()["interval"], 7)
        self.assertTrue(c.delete(path).json())
        self.assertIn("topics", c.get(url + "/adapt").json())

    def test_catalog(self):
        for code in ("network","python","cloud","sql"):
            doc = c.post("/api/demo?course="+code).json()
            url = "/api/documents/"+doc["id"]
            for language in ("EN","AR","FR"):
                sheet = c.post(url+"/summary",json={"lang":language}).json()
                for point in sheet["points"]:
                    self.assertIn(point["original"],doc["pages"][point["page"]-1])
            quiz = c.post(url+"/quiz",json={"count":10}).json()
            self.assertEqual(len(quiz["items"]),10)
            self.assertTrue(all(set(q)=={"question","options"} for q in quiz["items"]))
            self.assertTrue(c.post(url+"/cards",json={}).json()[0]["topic"])

    def test_gap_evidence(self):
        from models import Session, engine, guest, save
        headers={"X-Session":"c"*64}
        doc=c.post("/api/demo",headers=headers).json()
        url="/api/documents/"+doc["id"]+"/adapt"
        def topic():
            return c.get(url,headers=headers).json()["topics"]["DNS"]
        self.assertIsNone(topic()["accuracy"])
        with Session(engine) as db:
            for answer, status in [(1,"practice"),(1,"gap"),(0,"gap")]:
                save(db, guest("c"*64), "result", dict(percent=100 if not answer else 0,
                     answers=[answer],items=[dict(topic="DNS",page=3,correct=0,explanation="Lookup")]),doc["id"])
                self.assertEqual(topic()["status"],status)
        self.assertEqual(topic()["accuracy"],33)
        self.assertEqual(topic()["recent"],[True,False,False])
        self.assertEqual(topic()["pages"],[3])

    def test_preservation(self):
        headers={"X-Session":"d"*64}
        path="/api/documents"
        notes=dict(text="Distinct private sample")
        doc=c.post(path,data=notes,headers=headers).json()
        url=path+"/"+doc["id"]
        self.assertEqual(c.post(path,data=notes,headers=headers).status_code,409)
        self.assertEqual(c.post(url+"/rename",json={"title":"New name"}).status_code,404)
        self.assertEqual(c.post(url+"/rename",json={"title":"New name"},headers=headers).json()["pages"],doc["pages"])
        self.assertEqual(c.delete(url).status_code,404)
        self.assertEqual(c.get(url,headers=headers).json()["title"],"New name")

    def test_card_edit(self):
        url="/api/documents/"+c.post("/api/demo?course=python").json()["id"]
        payload=dict(question="for",answer="loop",topic="for",page=2)
        card=c.post(url+"/manual",json=payload).json()
        path="/api/cards/"+card["id"]
        self.assertEqual(c.post(path+"/Good").json()["interval"],3)
        self.assertEqual(c.post(path+"/Easy").json()["interval"],9)
        self.assertEqual(c.post(path+"/update/content",json=payload).json()["interval"],0)
        self.assertEqual(c.post(path+"/Again").json()["interval"],0)
        self.assertGreater(c.get(url+"/adapt").json()["topics"]["for"]["struggles"],0)


def tearDownModule():
    from models import engine
    engine.dispose()
    temp.cleanup()

