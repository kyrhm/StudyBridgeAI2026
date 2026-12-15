import {tr as t,title} from "../i18n"
import { useState,useEffect } from "react";
import { Button } from "../components/ui/button";
import { api } from "../api";
function sheetText(o){return [o.summary,...o.points.map(p=>p.topic+" · "+p.body+" (p. "+p.page+")"),o.example,o.remember].join("\n\n")}
export function Result({ result: r, retry, jump=null as any }) {
  return (
    <>
      <article>
        <small>{t("QUIZ RESULT","RÉSULTAT","النتيجة")}</small>
        <div className="score rise" style={{background:"conic-gradient("+(r.percent>=80?"#10b981":"#6366f1")+" "+r.percent+"%,var(--line) 0)"}}><b>{r.percent}%</b></div>
        {jump&&<Button variant="outline" onClick={()=>jump("Gaps",{})}>{title("Gaps")} →</Button>}
        <h2>
          {r.score} / {r.items.length} · {r.percent}%
        </h2>
        {r.percent < 100 && (
          <>
            <p>
              {t("Review","Réviser","راجع")} ·{" "}
              {r.items
                .filter((q, i) => q.correct !== r.answers[i])
                .map((q) => q.topic)
                .join(", ")}
            </p>
            <Button onClick={retry}>{t("Practice weak topics","Revoir les erreurs","راجع الأخطاء")}</Button>
          </>
        )}
      </article>
      {r.items.map((q, i) => (
        <article key={i} dir="auto">
          <small>
            {q.correct === r.answers[i] ? t("✓ Correct","✓ Juste","✓ صحيح") : t("✗ Incorrect","✗ Faux","✗ خطأ")} · p.{" "}
            <button onClick={()=>jump?.("Summary",{page:q.page})}>{q.page}</button>
          </small>
          <h3>{q.question}</h3>
          <p>{t("Your answer","Votre réponse","إجابتك")} · {q.options[r.answers[i]]??"—"}</p>
          <strong>✓ {q.options[q.correct]}</strong>
          <p>{q.explanation}</p>
        </article>
      ))}
    </>
  );
}
export function Study({ doc, view, run, refresh, extra, focus, setFocus,jump }) {
  const [opts, update] = useState<any>({
    lang: localStorage.locale||"EN",
    level: focus.level || "Beginner",
    length: "Medium",
    count: 5,
    page: focus.page||0,
  });
  const [output, set] = useState<any>(),
    [answers, answer] = useState<number[]>([]);
  const [current,move]=useState(0),[flags,flag]=useState<number[]>([]),[search,find]=useState(""),[width,resize]=useState(48),[zoom,scale]=useState(100)
  const [time,limit]=useState(0),[started,begin]=useState(0),[now,tick]=useState(Date.now()),[elapsed,duration]=useState(0)
  const remaining=time*60-Math.floor((now-started)/1000)
  const locked=!!time&&remaining<=0
  useEffect(()=>{
    if(!started||!quiz||!output||output?.answers)return
    const timer=setInterval(()=>tick(Date.now()),1000)
    return ()=>clearInterval(timer)
  },[started,output])
  const quiz = view === "Quiz",
    ar = opts.lang === "AR",
    url = "/documents/" + doc.id + "/";
  function select(name, values) {
    return (
      <label>
        {({lang:t("Language","Langue","اللغة"),level:t("Level","Niveau","المستوى"),length:t("Length","Longueur","الطول"),page:t("Page","Page","الصفحة"),count:t("Count","Nombre","العدد")})[name]}
        <select
          value={opts[name]}
          onChange={(e) => {
            update({
              ...opts,...(name==="page"&&doc.demo?{count:5}:{}),
              [name]: ["page", "count"].includes(name)
                ? +e.target.value
                : e.target.value,
            });
            set(null);
          }}
        >
          {values.map((v) => (
            <option key={v} value={v}>
              {name === "page"
                ? v
                  ? "p. " + v + " · " + doc.pages[v - 1].slice(0, 24)
                  : t("All pages","Toutes les pages","كل الصفحات")
                : v}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function request() {
    run(async () => {
      let data = await api(
        url + (quiz ? "quiz" : view === "Explain" ? "explain" : "summary"),
        { ...opts, focus: quiz ? focus.topics || [] : [] },
      );
      set(data); move(0);flag([]);begin(Date.now());tick(Date.now())
      answer(Array(opts.count).fill(-1));
    });
  }
  const controls = (
    <div className="row controls">
      {select("lang", ["EN", "FR", "AR"])}
      {select("level", ["Beginner", "Intermediate", "Advanced"])}
      {quiz || view === "Cards"
        ? select("count", doc.demo&&opts.page?[5]:doc.course?[5,10]:[5,10,20])
        : select("length", ["Short", "Medium", "Detailed"])}
      {select("page", [0, ...doc.pages.map((_, i) => i + 1)])}
    </div>
  );
  if (extra) return extra(opts, controls);
  return (
    <>
      {quiz && focus.topics?.length > 0 && (
        <p>
          Focus · {focus.topics.join(", ")}{" "}
          <button onClick={() => setFocus({})}>Clear</button>
        </p>
      )}
      {(!quiz || !output) && (
        <article>
          {controls}
          {quiz&&<label>{t("Timer","Minuteur","المؤقت")}<select value={time} onChange={e=>limit(+e.target.value)}>{[0,5,10,20].map(x=><option key={x} value={x}>{x?x+" min":"—"}</option>)}</select></label>}
          <Button onClick={request}>
            {quiz
              ? t("Start quiz","Lancer le quiz","ابدأ الاختبار")
              : view === "Explain"
                ? t("Explain course","Expliquer le cours","اشرح الدرس")
                : t("Create summary","Créer un résumé","أنشئ ملخصا")}
          </Button>
        </article>
      )}
      {quiz && output && <button onClick={() => set(null)}>{t("New quiz","Nouveau quiz","اختبار جديد")}</button>}
      {quiz ? (
        output?.answers ? (
          <> <p>{elapsed} s</p><Result jump={jump}
            result={output}
            retry={() => {
              setFocus({
                topics: output.items
                  .filter((q, i) => q.correct !== output.answers[i])
                  .map((q) => q.topic),
                level: output.percent < 60 ? "Beginner" : "Intermediate",
              });
              set(null);
              update({
                ...opts,
                level: output.percent < 60 ? "Beginner" : "Intermediate",
              });
            }}
          /></>
        ) : (
          output && (
            <>
              <article>
              <small>{answers.filter(x=>x!==-1).length} / {answers.length} · {time?Math.max(0,remaining):Math.floor((now-started)/1000)} s</small>
              <progress max={answers.length} value={answers.filter(x=>x!==-1).length}/>
              <div className="row">{answers.map((x,i)=><button key={i} className={current===i?"primary":"outlineBtn"} onClick={()=>move(i)}>{i+1}{flags.includes(i)?" ⚑":x!==-1?" ✓":""}</button>)}</div>
              </article>
              {output.items.map((q, i) => i===current&&( 
                <article key={i} dir={ar ? "rtl" : "ltr"}>
                  <h3>
                    {i + 1}. {q.question}
                  </h3>
                  {q.options.map((s, j) => (
                    <button
                      className={"option " + (answers[i] === j ? "active" : "")}
                      disabled={locked}
                      aria-pressed={answers[i] === j}
                      key={j}
                      onClick={() =>
                        answer(answers.map((x, k) => (i === k ? j : x)))
                      }
                    >
                      {s}
                    </button>
                  ))}
                </article>
              ))}
              <div className="row"><button disabled={!current} onClick={()=>move(current-1)}>← {t("Previous","Précédent","السابق")}</button>
              <button className={flags.includes(current)?"active":""} onClick={()=>flag(flags.includes(current)?flags.filter(x=>x!==current):[...flags,current])}>⚑ {t("Flag","Marquer","علّم")}</button>
              <button disabled={current===answers.length-1} onClick={()=>move(current+1)}>{t("Next","Suivant","التالي")} →</button></div>
              <Button
                disabled={!locked&&answers.includes(-1)}
                onClick={() =>
                  run(async () => {
                    if(!confirm(t("Submit answers?","Valider les réponses ?","تأكيد الإرسال؟")))return
                    duration(Math.floor((Date.now()-started)/1000))
                    set(
                      await api("/quiz/" + output.id + "/submit", { answers }),
                    );
                    await refresh();
                    window.scrollTo(0, 0);
                  })
                }
              >
                {t("Submit answers","Valider","تأكيد الإجابات")}
              </Button>
            </>
          )
        )
      ) : (
        <><label className="wide">↔ <input type="range" min="32" max="68" value={width} onChange={e=>resize(+e.target.value)}/></label>
        <div className="split reader" style={{"--ratio":width+"%"} as any}>
          <article>
            <small>ORIGINAL</small>
            <input type="search" aria-label="Search" placeholder={t("Search pages","Chercher dans le cours","ابحث في الدرس")} value={search} onChange={e=>find(e.target.value)}/>
            <div className="row"><button disabled={zoom<=80} onClick={()=>scale(zoom-10)}>A−</button>{zoom}%<button disabled={zoom>=180} onClick={()=>scale(zoom+10)}>A+</button></div>
            <div style={{fontSize:zoom+"%"}}>
            {doc.pages.map(
              (p, i) =>
                (!opts.page || opts.page === i + 1)&&p.toLowerCase().includes(search.toLowerCase()) && (
                  <section id={"source"+(i+1)} key={i}>
                    <h3>p. {i + 1}</h3>
                    <p dir="auto" className="whitespace-pre-wrap">
                      {search?p.split(new RegExp("("+search.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","gi")).map((part,j)=>j%2?<mark key={j}>{part}</mark>:part):p}
                    </p>
                  </section>
                ),
            )}</div>
          </article>
          <article dir={ar ? "rtl" : "ltr"} lang={opts.lang.toLowerCase()}>
            <small>{title(view)}</small>
            {output ? (
              <>
                <div className="row">
                <button onClick={()=>run(()=>navigator.clipboard.writeText(sheetText(output)))}>{t("Copy","Copier","نسخ")}</button>
                <button onClick={()=>window.print()}>PDF</button>
                {"speechSynthesis" in window&&<button onClick={()=>{if(speechSynthesis.speaking)return speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(sheetText(output));u.lang=opts.lang.toLowerCase();speechSynthesis.speak(u)}}>▶ / ■</button>}
                {["Quiz","Cards","Tutor"].map(k=><button key={k} onClick={()=>jump(k,{page:opts.page})}>{title(k)}</button>)}</div>
                <h3>{output.summary}</h3>
                {output.points.map((p, i) => (
                  <section key={i}>
                    <hr />
                    <b>
                      {p.topic} <button onClick={()=>{find("");requestAnimationFrame(()=>document.getElementById("source"+p.page)?.scrollIntoView({block:"center"}))}}>p. {p.page} ↗</button>
                    </b>
                    <p>{p.body}</p>
                    <blockquote dir="auto">{p.original}</blockquote>
                    <button onClick={()=>run(async()=>{await api(url+"manual",{question:p.topic,answer:p.body,topic:p.topic,page:p.page});await refresh();jump("Cards",{page:p.page})})}>+ {title("Cards")}</button>
                  </section>
                ))}
                <h3>
                  {ar ? "مثال" : opts.lang === "FR" ? "Exemple" : "Example"}
                </h3>
                <p className="whitespace-pre-wrap">{output.example}</p>
                <h3>
                  {ar ? "للحفظ" : opts.lang === "FR" ? "À retenir" : "Remember"}
                </h3>
                <p>{output.remember}</p>
              </>
            ) : (
              <p>{t("Choose your language and generate a study sheet.","Choisissez une langue et créez une fiche.","اختر لغة وأنشئ ملخصاً.")}</p>
            )}
          </article>
        </div></>
      )}
    </>
  );
}
