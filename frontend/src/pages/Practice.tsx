import { useState, useEffect,useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { api } from "../api";
import {tr,title} from "../i18n"
import { Result } from "./Study";

export function Practice({
  doc,
  view,
  opts,
  controls,
  stats,
  refresh,
  run,
  practice,focus,jump,
}) {
  const base = "/documents/" + doc.id + "/";
  const [messages, chat] = useState<any[]>(()=>JSON.parse(localStorage.getItem("chat-"+doc.id)||"[]")),
    [question, ask] = useState(""),
    [back, flip] = useState(false),
    [all, show] = useState(false),
    [index, choose] = useState(0),
    [adapt, load] = useState<any>();
  const [mode,modeSet]=useState(""),[filter,filterBy]=useState(focus.topics?.[0]||"")
  const [exam,examSet]=useState(localStorage.getItem("exam-"+doc.id)||"")
  useEffect(()=>{localStorage.setItem("chat-"+doc.id,JSON.stringify(messages))},[messages])
  const cards = stats.cards.filter((c) => c.doc === doc.id&&(!filter||filter===c.topic));
  const due = cards.filter((c) => c.due <= Date.now());
  const touch=useRef(0)
  useEffect(()=>{
    if(view!=="Cards")return
    function keys(e){
      if(e.target.closest("input,textarea,select,button")||e.repeat||document.querySelector(".overlay"))return
      if(e.code==="Space"){e.preventDefault();flip(!back)}
      if(back&&card&&["1","2","3","4"].includes(e.key))change("/cards/"+card.id+"/"+["Again","Hard","Good","Easy"][Number(e.key)-1])
    }
    window.addEventListener("keydown",keys)
    return ()=>window.removeEventListener("keydown",keys)
  })
  const deck = all ? cards : due;
  const card = deck[index % deck.length];
  const history = stats.results.filter((r) => r.doc === doc.id);
  const key = "plan-" + doc.id;
  const [plan, update] = useState<any[]>(() =>
    JSON.parse(localStorage.getItem(key) || "[]"),
  );
  function save(p) {
    localStorage.setItem(key, JSON.stringify(p));
    update(p);
  }
  useEffect(() => {
    if (view === "Progress"||view==="Planner") run(async () => load(await api(base + "adapt")));
  }, []);
  function send(q) {
    if (!q.trim()) return;
    run(async () => {
      const data = await api(base + "tutor", {
        ...opts,
        question: mode?mode+" · "+q:q,
        history: messages
          .slice(-3)
          .flatMap((m) => [m.q.slice(0, 300), m.answer.slice(0, 600)]),
      });
      chat([...messages, { q, ...data }]);
      ask("");
    });
  }
  function change(path, data?, method = "POST") {
    run(async () => {
      await api(path, data, method);
      flip(false);
      choose(0);
      await refresh();
    });
  }
  if (view === "Tutor")
    return (
      <article>
        {controls}
        {doc.demo?<p>{doc.pages.map(p=>p.split("\n")[1]?.split(" — ")[0]).map(q=><button key={q} onClick={()=>send(q+" ?")}>{q} ?</button>)}</p>:<label>{title("Tutor")}<select value={mode} onChange={e=>modeSet(e.target.value)}>{["","Explain simply","Step by step","Give an example","Exam preparation","Test me","Explain bilingually"].map(x=><option key={x} value={x}>{x||"Auto"}</option>)}</select></label>}
        {messages.length>0&&<div className="row"><button onClick={()=>chat([])}>{tr("Clear","Effacer","مسح")}</button><button onClick={()=>send(messages.at(-1).q)}>↻ {tr("Ask again","Redemander","إعادة السؤال")}</button></div>}
        {messages.map((m, i) => (
          <section className="bubble" key={i}>
            <hr />
            <b dir="auto">{m.q}</b>
            <p className="whitespace-pre-wrap" dir="auto">
              {m.answer}
            </p>
            <small>
              {m.pages.length?m.pages.map(n=><button key={n} onClick={()=>jump("Summary",{page:n})}>p. {n}</button>):"No source found"}
              <button onClick={()=>run(()=>navigator.clipboard.writeText(m.answer))}>{tr("Copy","Copier","نسخ")}</button>
            </small>
            {m.extra && (
              <blockquote dir="auto">Extra context · {m.extra}</blockquote>
            )}
            <div className="row">
              {m.suggestions.map((s) => (
                <button key={s} onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </section>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(question);
          }}
        >
          <input
            dir="auto"
            aria-label="Question"
            value={question}
            onChange={(e) => ask(e.target.value)}
            placeholder="Ask about your course…"
            maxLength={900}
            required
          />
          <Button>            {tr("Ask tutor","Demander","اسأل")}</Button>
        </form>
      </article>
    );
  if (view === "Cards")
    return (
      <>
        <article>
          {controls}
          <Button onClick={() => change(base + "cards", opts)}>
            {tr("Generate cards","Créer des cartes","إنشاء البطاقات")}
          </Button>
          <details className="mt-4">
            <summary>{tr("Create manually","Créer manuellement","إنشاء يدوي")}</summary>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = e.currentTarget;
                change(base + "manual", {
                  ...Object.fromEntries(new FormData(f)),
                  page: 0,
                });
                f.reset();
              }}
            >
              {["question", "answer", "topic"].map((k) => (
                <input
                  key={k}
                  required
                  name={k}
                  placeholder={k}
                  aria-label={k}
                />
              ))}
              <Button>{tr("Save card","Enregistrer","حفظ البطاقة")}</Button>
            </form>
          </details>
        </article>
        <article>
          <div className="row">
            <b>
              {filter&&<button onClick={()=>filterBy("")}>{filter} ×</button>}{due.length} due · {cards.length} total
            </b>
            <button
              onClick={() => {
                show(!all);
                choose(0);
                flip(false);
              }}
            >
              {all ? tr("Due only","À revoir","المستحقة") : tr("Browse all","Tout voir","عرض الكل")}
            </button>
          </div>
          {!!cards.length&&<progress aria-label="Reviewed" max={cards.length} value={cards.length-due.length}/>}
          {card ? (
            <>
              <small>
                {card.topic} · {card.level}{" "}
                {card.page ? "· p. " + card.page : ""}
              </small>
              <motion.button
                className="flash"
                onTouchStart={e=>touch.current=e.touches[0].clientX}
                onTouchEnd={e=>{if(Math.abs(e.changedTouches[0].clientX-touch.current)>65){choose(index+1);flip(false)}}}
                key={card.id + back}
                initial={{ rotateY: 85 }}
                animate={{ rotateY: 0 }}
                onClick={() => flip(!back)}
                dir="auto"
              >
                {back ? card.answer : card.question}
              </motion.button>
              <p>
                {back ? tr("Rate your recall","Évaluez votre mémoire","قيّم التذكر") : tr("Click to reveal","Voir la réponse","عرض الإجابة")} ·{" "}
                {card.due
                  ? "Next review " + new Date(card.due).toLocaleString()
                  : "New"}
              </p>
              {back && (
                <div className="row">
                  {["Again", "Hard", "Good", "Easy"].map((v) => (
                    <Button
                      key={v}
                      variant="outline"
                      onClick={() => change("/cards/" + card.id + "/" + v)}
                    >
                      {v} · {v==="Again"?"10 min":Math.min(365,v==="Hard"?1:Math.max(v==="Good"?3:7,card.interval*(v==="Good"?2:3)))+" d"}
                    </Button>
                  ))}
                </div>
              )}
              <div className="row">
                {deck.length > 1 && (
                  <button
                    onClick={() => {
                      choose(index + 1);
                      flip(false);
                    }}
                  >
                    Next →
                  </button>
                )}
                <button onClick={()=>{const question=prompt("Question",card.question),answer=prompt("Answer",card.answer);if(question&&answer)change("/cards/"+card.id+"/update/content",{question,answer,page:card.page,topic:card.topic})}}>{tr("Edit","Modifier","تعديل")}</button>
                <button
                  onClick={() =>
                    change("/cards/" + card.id, undefined, "DELETE")
                  }
                >
                  {tr("Delete card","Supprimer","حذف")}
                </button>
              </div>
            </>
          ) : (
            <p>{tr("No cards due. Browse all or generate a deck.","Aucune carte à revoir. Parcourez ou créez un jeu.","لا بطاقات مستحقة. اعرض الكل أو أنشئ بطاقات.")}</p>
          )}
        </article>
      </>
    );
  if (view === "Progress") {
    const topics: any[] = Object.entries(adapt?.topics || {});
    const weak = topics.filter(([, v]) => v.total&&!v.ok&&v.total>v.correct);
    return (
      <>
        <article>
          <h3>{tr("Review by topic","Révision par thème","مراجعة حسب الموضوع")}</h3>
          <p>
            Based on all submitted quizzes ·{" "}
            {adapt?.level}
          </p>
          {weak.map(([t, v]) => (
            <details key={t}>
              <summary>
                Review · {t} · p. {v.page}
              </summary>
              <p dir="auto">{v.why}</p>
            </details>
          ))}
          <p>
            Demonstrated understanding ·{" "}
            {topics
              .filter(([, v]) => v.ok)
              .map(([t]) => t)
              .join(", ") || "—"}
          </p>
          <Button
            onClick={() =>
              practice({ topics: weak.slice(0,20).map(([t]) => t), level: adapt?.level })
            }
          >
            {weak.length ? "Practice weak topics" : "New quiz"}
          </Button>
        </article>
        <h3>Quiz history</h3>
        {history.map((r) => (
          <article key={r.id}>
            <details>
              <summary>
                {new Date(r.date).toLocaleString()} · {r.percent}% · {r.level}
              </summary>
              <Result jump={jump}
                result={r}
                retry={() =>
                  practice({
                    topics: r.items
                      .filter((q, i) => q.correct !== r.answers[i])
                      .map((q) => q.topic),
                    level: adapt?.level,
                  })
                }
              />
            </details>
          </article>
        ))}
      </>
    );
  }
  return (
    <article>
      <small>EXAM RESCUE MODE</small>
      <h3>{exam?exam+" · "+Math.max(0,Math.ceil((Date.parse(exam+"T00:00:00")-Date.now())/86400000))+" d":title("Planner")}</h3>
      {plan.length>0&&<progress value={plan.filter(x=>x.done).length} max={plan.length}/>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          let form = new FormData(e.currentTarget),
            end = new Date(form.get("exam") + "T00:00:00"),
            day = new Date(),
            minutes = Number(form.get("minutes")),
            items: any[] = [];
          day.setHours(0, 0, 0, 0);
          const priorities:any[]=Object.entries(adapt?.topics||{}).filter(([,v]:any)=>v.priority>0&&v.page).sort((a:any,b:any)=>b[1].priority-a[1].priority)
          const schedule=[...priorities.map(([topic,v])=>({topic,page:v.page})),...doc.pages.map((_,i)=>({topic:"",page:i+1}))]
          const read=Number(form.get("confidence"))
          while (day < end && items.length < 366) {
            const {topic,page}=schedule[items.length%schedule.length]
            items.push({topic,page,
              date: day.toLocaleDateString(),
              text:
                "p. " +
                page + " " + topic +
                " · Read " +
                Math.floor(minutes * read) +
                " min · Break 5 min · Cards " +
                Math.floor(minutes * 0.25) +
                " min · Quiz " +
                (minutes -
                  5 -
                  Math.floor(minutes * read) -
                  Math.floor(minutes * 0.25)) +
                " min",
              done: false,
            });
            day.setDate(day.getDate() + 1);
          }
          if (day < end || !items.length)
            return run(() => {
              throw Error("Choose an exam within the next 366 days");
            });
          const date=String(form.get("exam"))
          localStorage.setItem("exam-"+doc.id,date);examSet(date)
          save(items);
        }}
      >
        <label>
          {tr("Exam date","Date d’examen","موعد الاختبار")}
          <input required name="exam" type="date" />
        </label>
        <label>
          {tr("Minutes per day","Minutes par jour","دقائق يوميا")}
          <input
            type="number"
            name="minutes"
            min="30"
            max="180"
            defaultValue="45"
            required
          />
        </label>
        <label>{tr("Confidence","Confiance","الثقة")}<select name="confidence"><option value=".5">Low</option><option value=".4">Medium</option><option value=".25">High</option></select></label>
        <Button>{tr("Create plan","Créer le planning","أنشئ خطة")}</Button>
      </form>
      {plan.map((item, i) => (
        <label className="row" key={i}>
          <input
            style={{ width: "auto" }}
            type="checkbox"
            checked={item.done}
            onChange={() =>
              save(plan.map((a, j) => (i === j ? { ...a, done: !a.done } : a)))
            }
          />
          {item.date} · {item.text}
          {item.page&&<button onClick={()=>jump("Quiz",{page:item.page,topics:item.topic?[item.topic]:[]})}>{title("Quiz")} →</button>}
        </label>
      ))}
    </article>
  );
}
