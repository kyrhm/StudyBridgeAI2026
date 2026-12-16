import { Select } from "../components/ui/select";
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
        <div className="score rise" style={{background:"conic-gradient("+(r.percent>=80?"#15803d":r.percent>=50?"#0f766e":"#c2410c")+" "+r.percent+"%,var(--line) 0)"}}><b>{r.percent}%</b></div>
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
        <article key={i} dir="auto" className={"review "+(q.correct === r.answers[i]?"ok":"ko")}>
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
  const names:any={EN:"English",FR:"Français",AR:"العربية",Beginner:t("Beginner","Débutant","مبتدئ"),Intermediate:t("Intermediate","Intermédiaire","متوسط"),Advanced:t("Advanced","Avancé","متقدم"),Short:t("Short","Court","قصير"),Medium:t("Medium","Moyen","عادي"),Detailed:t("Detailed","Détaillé","مفصل")}
  const hints:any={Beginner:t("Plain words, lots of examples","Mots simples, beaucoup d’exemples","كلمات بسيطة وأمثلة كثيرة"),Intermediate:t("Balanced depth","Profondeur équilibrée","عمق متوازن"),Advanced:t("Precise, exam-ready","Précis, prêt pour l’examen","دقيق وجاهز للامتحان"),Short:t("Key ideas only","Idées clés","الأفكار الرئيسية"),Medium:t("Ideas + explanations","Idées et explications","أفكار وشروح"),Detailed:t("Every term covered","Chaque terme","كل المصطلحات")}
  function select(name, values) {
    return (
      <Select
        label={({lang:t("Language","Langue","اللغة"),level:t("Level","Niveau","المستوى"),length:t("Length","Longueur","الطول"),page:t("Page","Page","الصفحة"),count:t("Questions","Questions","الأسئلة")})[name]}
        value={opts[name]}
        onChange={(v) => {
          update({ ...opts,...(name==="page"&&doc.demo?{count:5}:{}), [name]: v });
          set(null);
        }}
        options={values.map((v) => ({
          value: v,
          label: name === "page" ? (v ? "p. " + v : t("All pages","Toutes les pages","كل الصفحات")) : names[v] ?? v,
          hint: name === "page" ? (v ? doc.pages[v - 1].slice(0, 42) + "…" : doc.pages.length + " p.") : hints[v],
        }))}
      />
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
        <p className="focusbar">
          <b>{t("Focus","Focus","تركيز")}</b> {focus.topics.map(x=><span className="tag" key={x}>{x}</span>)}
          <button onClick={() => setFocus({})}>{t("Clear","Effacer","مسح")} ×</button>
        </p>
      )}
      {(!quiz || !output) && (
        <article className="setup">
          <span className="eyebrow">{quiz?t("Configure your quiz","Configurez le quiz","اضبط الاختبار"):view==="Explain"?t("Explain in your language","Expliquer dans votre langue","اشرح بلغتك"):t("Generate a study sheet","Créer une fiche","أنشئ ملخصاً")}</span>
          {controls}
          {quiz&&<div className="row controls"><Select label={t("Timer","Minuteur","المؤقت")} value={time} onChange={limit} options={[0,5,10,20].map(x=>({value:x,label:x?x+" min":t("No limit","Sans limite","بدون حد"),hint:x?t("Answers lock when time runs out","Réponses verrouillées à la fin","تُقفل الإجابات عند انتهاء الوقت"):t("Take your time","Prenez votre temps","خذ وقتك")}))}/></div>}
          <Button onClick={request}>
            {quiz
              ? t("Start quiz","Lancer le quiz","ابدأ الاختبار")
              : view === "Explain"
                ? t("Explain course","Expliquer le cours","اشرح الدرس")
                : t("Create summary","Créer un résumé","أنشئ ملخصا")}
          </Button>
        </article>
      )}
      {quiz && output && <button className="outlineBtn newquiz" onClick={() => set(null)}>{t("New quiz","Nouveau quiz","اختبار جديد")}</button>}
      {quiz ? (
        output?.answers ? (
          <> <p className="elapsed">⏱ {elapsed} s</p><Result jump={jump}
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
              <article className="quizhead">
              <small>{answers.filter(x=>x!==-1).length} / {answers.length} · {time?Math.max(0,remaining):Math.floor((now-started)/1000)} s</small>
              <progress max={answers.length} value={answers.filter(x=>x!==-1).length}/>
              <div className="row qnav">{answers.map((x,i)=><button key={i} className={current===i?"primary":x!==-1?"outlineBtn done":"outlineBtn"} onClick={()=>move(i)}>{i+1}{flags.includes(i)?" ⚑":x!==-1?" ✓":""}</button>)}</div>
              </article>
              {output.items.map((q, i) => i===current&&( 
                <article key={i} dir={ar ? "rtl" : "ltr"} className="question rise">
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
                      <span className="letter">{"ABCD"[j]}</span><span>{s}</span>
                    </button>
                  ))}
                </article>
              ))}
              <div className="row stepper"><button disabled={!current} onClick={()=>move(current-1)}>← {t("Previous","Précédent","السابق")}</button>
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
        <><label className="wide ratio" aria-label={t("Panel width","Largeur des panneaux","عرض اللوحات")}>↔ <input type="range" min="32" max="68" value={width} onChange={e=>resize(+e.target.value)}/></label>
        <div className="split reader" style={{"--ratio":width+"%"} as any}>
          <article className="source">
            <small>{t("ORIGINAL","ORIGINAL","النص الأصلي")}</small>
            <input type="search" aria-label="Search" placeholder={t("Search pages","Chercher dans le cours","ابحث في الدرس")} value={search} onChange={e=>find(e.target.value)}/>
            <div className="row zoom"><button disabled={zoom<=80} onClick={()=>scale(zoom-10)}>A−</button>{zoom}%<button disabled={zoom>=180} onClick={()=>scale(zoom+10)}>A+</button></div>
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
          <article className="sheet" dir={ar ? "rtl" : "ltr"} lang={opts.lang.toLowerCase()}>
            <small>{title(view)}</small>
            {output ? (
              <>
                <div className="row toolbar">
                <button onClick={()=>run(()=>navigator.clipboard.writeText(sheetText(output)))}>{t("Copy","Copier","نسخ")}</button>
                <button onClick={()=>window.print()}>PDF</button>
                {"speechSynthesis" in window&&<button onClick={()=>{if(speechSynthesis.speaking)return speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(sheetText(output));u.lang=opts.lang.toLowerCase();speechSynthesis.speak(u)}}>▶ / ■</button>}
                {["Quiz","Cards","Tutor"].map(k=><button key={k} onClick={()=>jump(k,{page:opts.page})}>{title(k)}</button>)}</div>
                <h3 className="lead">{output.summary}</h3>
                {output.points.map((p, i) => (
                  <section key={i} className="point">
                    <b>
                      {p.topic} <button className="pagechip" onClick={()=>{find("");requestAnimationFrame(()=>document.getElementById("source"+p.page)?.scrollIntoView({block:"center"}))}}>p. {p.page} ↗</button>
                    </b>
                    <p>{p.body}</p>
                    <blockquote dir="auto">{p.original}</blockquote>
                    <button className="addcard" onClick={()=>run(async()=>{await api(url+"manual",{question:p.topic,answer:p.body,topic:p.topic,page:p.page});await refresh();jump("Cards",{page:p.page})})}>+ {title("Cards")}</button>
                  </section>
                ))}
                <div className="callout example"><h3>
                  {ar ? "مثال" : opts.lang === "FR" ? "Exemple" : "Example"}
                </h3>
                <p className="whitespace-pre-wrap">{output.example}</p></div>
                <div className="callout remember"><h3>
                  {ar ? "للحفظ" : opts.lang === "FR" ? "À retenir" : "Remember"}
                </h3>
                <p>{output.remember}</p></div>
              </>
            ) : (
              <div className="placeholder"><span className="chip big">✦</span><p>{t("Choose your language and generate a study sheet.","Choisissez une langue et créez une fiche.","اختر لغة وأنشئ ملخصاً.")}</p></div>
            )}
          </article>
        </div></>
      )}
    </>
  );
}
