import {
  ResponsiveContainer,
  LineChart,
  Line,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Button } from "../components/ui/button";
import {
  FileText,
  Layers,
  ChartNoAxesCombined,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import {demos,title,tr as t} from "../i18n"
import { upload } from "../api";
import { useState } from "react";
export function Import({ run, open }) {
  const [progress,set]=useState(-1),[text,paste]=useState(false);
  function send(form: FormData) {
    run(async () => {
      try {
        set(0);
        await open(await upload(form, set));
      } finally {
        set(-1);
      }
    });
  }
  function file(f?: File) {
    if (!f||progress>=0) return;
    if(!f.name.toLowerCase().endsWith(".pdf"))return run(()=>{throw Error("PDF only")})
    const form = new FormData();
    form.append("file", f);
    if (f.size > 10485760)
      return run(() => {
        throw Error("Maximum 10 MB");
      });
    send(form);
  }
  return (
    <article>
      <small>{title("Import")}</small>
      <p>{t("Files stay on this server. AI requests send selected text and questions to OpenAI.","Les fichiers restent sur ce serveur. Les outils IA transmettent des extraits et questions à OpenAI.","يبقى الملف على الخادم. عند استخدام الذكاء الاصطناعي تُرسل مقتطفات وأسئلة إلى OpenAI.")}</p>
      <div className="row"><button className={!text?"active":""} onClick={()=>paste(false)}>PDF</button><button className={text?"active":""} onClick={()=>paste(true)}>{t("Paste text","Coller du texte","لصق نص")}</button></div>
      {progress>=0?<div role="status"><progress value={progress} max={100}/>{progress===100?t("Extracting pages…","Extraction…","استخراج الصفحات…"):progress+"%"}</div>:!text?<label
        className="drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          file(e.dataTransfer.files[0]);
        }}
      >
        <FileText />
        {t("Drop a PDF or choose a file","Déposez ou choisissez un PDF","اسحب ملف PDF أو اختره")}
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => file(e.target.files?.[0])}
        />
        <p>10 MB · 200 pages · selectable text</p>
      </label>:
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(new FormData(e.currentTarget));
        }}
      >
        <input
          placeholder="Course title"
          aria-label="Course title"
          name="title"
          required
          maxLength={180}
        />
        <textarea
          name="text"
          aria-label="Course text"
          required
          rows={6}
          placeholder="Course text…"
        />
        <Button>{t("Save notes","Enregistrer","حفظ")}</Button>
      </form>}
    </article>
  );
}
export function Dashboard({ docs, stats, go, open, remove, demo,view,doc,rename }) {
  const { cards, average, results } = stats;
  const log=JSON.parse(localStorage.focusLog||"[]")
  const date=d=>new Date(d).toDateString()
  const today=date(Date.now())
  const sessions=log.filter(x=>date(x.date)===today)
  const minutes=sessions.reduce((n,x)=>n+x.minutes,0)
  const dates=new Set([...results,...log].map(x=>date(x.date)))
  let streak=0
  const day=new Date()
  if(!dates.has(today))day.setDate(day.getDate()-1)
  while(dates.has(date(day))){streak++;day.setDate(day.getDate()-1)}
  const due=cards.filter(c=>c.due<=Date.now()).length
  const [goal,update]=useState(Number(localStorage.goal||25))
  return (
    <>
      {view==="Dashboard"&&<>
      <article className="welcome"><div><small>{t("TODAY","AUJOURD’HUI","اليوم")} · {new Date().toLocaleDateString()}</small>
      <h2>{doc?t("Welcome back","Bon retour","مرحباً بعودتك"):t("Your first study session","Votre première séance","جلستك الأولى")}</h2>
      <p>{doc?.title||t("Bring a lecture or start with a guided example.","Importez un cours ou explorez un exemple.","ارفع درساً أو ابدأ بمثال.")}</p>
      <div className="row"><Button onClick={()=>go(doc?"Summary":"Import")}>{doc?t("Continue","Continuer","تابع"):title("Import")} →</Button>
      {doc&&<button onClick={()=>go(due&&cards.some(c=>c.doc===doc.id&&c.due<=Date.now())?"Cards":results.some(r=>r.doc===doc.id)?"Gaps":"Quiz")}>{cards.some(c=>c.doc===doc.id&&c.due<=Date.now())?title("Cards"):results.some(r=>r.doc===doc.id)?title("Gaps"):title("Quiz")}</button>}</div></div>
      <div><small>{title("Focus")} · {minutes} / {goal} min</small><progress value={minutes} max={goal}/><label>{t("Daily goal","Objectif quotidien","هدف يومي")}<select value={goal} onChange={e=>{update(+e.target.value);localStorage.goal=e.target.value}}>{[15,25,45,60,90].map(x=><option key={x} value={x}>{x} min</option>)}</select></label></div></article>
      <div className="grid4">
        {[
          [FileText, title("Courses"), docs.length],
          [Layers, t("Cards due","Cartes à revoir","بطاقات مستحقة"), due],
          [
            ChartNoAxesCombined,
            t("Quiz average","Moyenne","المعدل"),
            average == null ? "—" : average + "%",
          ],
          [
            CheckCircle2,
            t("Quizzes completed","Quiz terminés","اختبارات مكتملة"),results.length,
          ],
        ].map(([Icon, name, value]: any) => (
          <article key={name}>
            <Icon />
            <h2>{value}</h2>
            {name}
          </article>
        ))}
      </div>
      <article><div className="row"><b>{streak} {t("day streak","jours consécutifs","أيام متتالية")}</b>
      <span>{results.length*10+log.length*5} XP</span>
      {[[docs.length,"First course"],[results.length,"First quiz"],[results.some(r=>r.percent===100),"Perfect score"],[log.length>=5,"Five sessions"],[streak>=3,"Consistent learner"]].filter(([ok])=>ok).map(([,badge])=><small key={String(badge)}>✓ {badge}</small>)}</div>
      <small>{t("Last 7 days · quizzes and focus sessions","7 jours · quiz et séances","آخر أسبوع · اختبارات وجلسات")}</small>
      <div className="week">{Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i-6);const count=[...results,...log].filter(x=>date(x.date)===date(d)).length;return <div key={i} title={date(d)}><b>{count}</b><div style={{height:Math.min(64,count*8)+3,background:count?"var(--accent)":"var(--line)"}}/>{d.getDate()}</div>})}</div></article></>}
      <div className="split">
        <article>
          <h3>{title("Courses")}</h3>
          {docs.map((d) => (
            <div className="row line" key={d.id}>
              <FileText/><button className="flex-1 text-left" onClick={() => open(d)}>
                {d.title} · {d.count} p. {d.demo ? "· Demo" : ""}
              </button>
              <button aria-label={"Rename "+d.title} onClick={()=>rename(d)}>✎</button>
              <button
                aria-label={"Delete " + d.title}
                onClick={() => remove(d)}
              >
                <Trash2 />
              </button>
            </div>
          ))}
          {!docs.length && (
            <p>{t("Try a demo or import a course.","Essayez une démo ou importez un cours.","جرب عرضا أو أضف درسا.")}</p>
          )}
          <div className="row">
            <Button onClick={() => go("Import")}>{title("Import")}</Button>
            <details><summary>{t("Demo library","Bibliothèque démo","مكتبة العروض")}</summary>{Object.entries(demos).map(([k,v])=><button key={k} onClick={()=>demo(k)}>{v}</button>)}</details>
          </div>
        </article>
        <article>
          <h3>{t("Quiz progress","Progression des quiz","نتائج الاختبارات")}</h3>
          {results.length ? (
            <ResponsiveContainer width="100%" height={185}>
              <LineChart
                data={[...results]
                  .reverse()
                  .map((r, i) => ({ attempt: i + 1, score: r.percent }))}
              >
                <XAxis dataKey="attempt" />
                <YAxis width={36} domain={[0, 100]} />
                <CartesianGrid vertical={false} strokeDasharray="4 4" />
                <Tooltip contentStyle={{ color: "#111" }} />
                <Line dataKey="score" stroke="#6366f1" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p>{t("Complete a quiz to see your progress.","Terminez un quiz pour voir vos résultats.","أكمل اختباراً لمشاهدة تقدمك.")}</p>
          )}
        </article>
      </div>
      <article>
        <h3>{t("Recent activity","Activité récente","النشاط الأخير")}</h3>
        {[...docs, ...results, ...cards]
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, 6)
          .map((x) => (
            <p key={x.id}>
              {new Date(x.date).toLocaleDateString()} ·{" "}
              {x.title || x.question || "Quiz " + x.percent + "%"}
            </p>
          ))}
      </article>
    </>
  );
}
