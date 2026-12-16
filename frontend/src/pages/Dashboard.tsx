import { Select } from "../components/ui/select";
import { Button } from "../components/ui/button";
import {
  FileText,
  Layers,
  ChartNoAxesCombined,
  CheckCircle2,
  Trash2,
  Pencil,
  Flame,
  Zap,
  Award,
  ArrowRight,
  UploadCloud,
  ClipboardList,
  Timer,
  Sparkles,
  ClipboardType,
  Check,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
function Chart({ points }: { points: number[] }) {
  const w = 520, h = 190, px = 34, py = 14;
  const x = (i: number) => px + (points.length < 2 ? (w - px) / 2 : (i * (w - px - 12)) / (points.length - 1));
  const y = (v: number) => py + ((100 - v) * (h - py * 2)) / 100;
  const line = points.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
  return (
    <svg className="chart" viewBox={"0 0 " + w + " " + h} role="img" aria-label={"Quiz scores: " + points.join("%, ") + "%"}>
      <defs>
        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--primary)" stopOpacity=".35" /><stop offset="1" stopColor="var(--primary)" stopOpacity="0" /></linearGradient>
        <linearGradient id="stroke" x1="0" x2="1"><stop offset="0" stopColor="#0f766e" /><stop offset="1" stopColor="#0f766e" /></linearGradient>
      </defs>
      {[0, 50, 100].map((v) => (
        <g key={v}><line x1={px} x2={w} y1={y(v)} y2={y(v)} className="grid" /><text x={px - 8} y={y(v) + 4} textAnchor="end">{v}</text></g>
      ))}
      {points.length > 1 && <path d={line + " L" + x(points.length - 1) + " " + (h - py) + " L" + x(0) + " " + (h - py) + " Z"} fill="url(#area)" />}
      <path d={line} fill="none" stroke="url(#stroke)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r="5" className="dot"><title>{"#" + (i + 1) + " · " + v + "%"}</title></circle>
      ))}
    </svg>
  );
}
import {demos,title,tr as t} from "../i18n"
import { upload } from "../api";
import { useState } from "react";
export function Import({ run, open, demo }) {
  const [progress,set]=useState(-1),[text,paste]=useState(false),[drag,hover]=useState(0),[picked,choose]=useState<File|null>(null)
  const [body,write]=useState(""),[name,rename]=useState("")
  const words=body.trim()?body.trim().split(/\s+/).length:0
  const busy=progress>=0
  const size=(n:number)=>n<1048576?Math.max(1,Math.round(n/1024))+" KB":(n/1048576).toFixed(1)+" MB"
  function send(form: FormData) {
    run(async () => {
      try {
        set(0);
        await open(await upload(form, set));
      } finally {
        set(-1);
        choose(null);
      }
    });
  }
  function file(f?: File) {
    hover(0);
    if (!f||busy) return;
    if(!f.name.toLowerCase().endsWith(".pdf"))return run(()=>{throw Error(t("Only PDF files are supported for now.","Seuls les PDF sont acceptés pour l’instant.","يُقبل ملف PDF فقط حالياً."))})
    if (f.size > 10485760) return run(() => { throw Error(t("This file is over 10 MB. Try splitting it into chapters.","Ce fichier dépasse 10 Mo. Essayez de le découper par chapitres.","الملف أكبر من 10 ميغابايت. جرّب تقسيمه إلى فصول.")) });
    const form = new FormData();
    form.append("file", f);
    choose(f);
    send(form);
  }
  const stage=progress<100?0:1
  const steps=[t("Uploading","Envoi","الرفع"),t("Reading pages","Lecture des pages","قراءة الصفحات"),t("Ready to study","Prêt","جاهز للدراسة")]
  return (
    <div className="importer">
      <article className="import-main">
        <span className="eyebrow"><Sparkles/> {title("Import")}</span>
        <h2>{t("Bring a lecture, we’ll do the heavy lifting","Ajoutez un cours, on s’occupe du reste","أضف محاضرة ونحن نتكفل بالباقي")}</h2>
        <p>{t("Upload the PDF your professor shared, or paste your own notes. In seconds you’ll get summaries, quizzes and flashcards in the language you think in.","Importez le PDF de votre professeur ou collez vos notes. En quelques secondes : résumés, quiz et cartes dans votre langue.","ارفع ملف PDF الذي شاركه أستاذك أو الصق ملاحظاتك. خلال ثوانٍ ستحصل على ملخصات واختبارات وبطاقات بلغتك.")}</p>
        <div className="segmented" role="tablist">
          <button role="tab" aria-selected={!text} className={!text?"active":""} onClick={()=>paste(false)} disabled={busy}><FileText/>PDF</button>
          <button role="tab" aria-selected={text} className={text?"active":""} onClick={()=>paste(true)} disabled={busy}><ClipboardType/>{t("Paste text","Coller du texte","لصق نص")}</button>
        </div>
        {busy&&picked?(
          <div className="uploading rise" role="status">
            <div className="filecard">
              <span className="pdfmark">PDF</span>
              <div><b dir="auto">{picked.name}</b><small>{size(picked.size)} · {progress<100?progress+"%":t("Almost there…","Presque fini…","أوشكنا…")}</small></div>
              <i className="spinner"/>
            </div>
            <progress value={progress<100?progress:undefined} max={100}/>
            <ol className="tracker">{steps.map((s,i)=><li key={s} className={i<stage?"done":i===stage?"now":""}><span>{i<stage?<Check/>:i+1}</span>{s}</li>)}</ol>
            <p>{progress<100?t("Hang tight, your file is on its way.","Un instant, votre fichier arrive.","لحظة، ملفك في الطريق."):t("Pulling the text out of every page. Big lectures can take a few seconds.","Extraction du texte de chaque page. Les longs cours prennent quelques secondes.","نستخرج النص من كل صفحة. المحاضرات الطويلة تحتاج بضع ثوانٍ.")}</p>
          </div>
        ):!text?(
          <label
            className={"drop"+(drag?" dragging":"")}
            onDragEnter={(e)=>{e.preventDefault();hover(n=>n+1)}}
            onDragLeave={()=>hover(n=>Math.max(0,n-1))}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); file(e.dataTransfer.files[0]); }}
          >
            <span className="stack" aria-hidden="true"><i/><i/><span className="chip big"><UploadCloud /></span></span>
            <b>{drag?t("Drop it here!","Déposez-le ici !","أفلته هنا!"):t("Drag your PDF here","Glissez votre PDF ici","اسحب ملف PDF إلى هنا")}</b>
            <span className="or">{t("or","ou","أو")}</span>
            <span className="primary browse">{t("Browse files","Parcourir","تصفح الملفات")}</span>
            <input className="sr-only" type="file" accept=".pdf,application/pdf" onChange={(e) => {file(e.target.files?.[0]);e.target.value=""}} />
            <span className="limits"><span>PDF</span><span>≤ 10 MB</span><span>≤ 200 {t("pages","pages","صفحة")}</span></span>
          </label>
        ):(
          <form className="pasteform rise"
            onSubmit={(e) => {
              e.preventDefault();
              send(new FormData(e.currentTarget));
              write("");rename("");
            }}
          >
            <label>{t("Give it a name","Donnez-lui un nom","أعطه اسماً")}
              <input placeholder={t("e.g. Networks · Chapter 3","ex. Réseaux · Chapitre 3","مثال: الشبكات · الفصل 3")} aria-label="Course title" name="title" required maxLength={180} value={name} onChange={e=>rename(e.target.value)} dir="auto"/>
            </label>
            <label>{t("Your notes","Vos notes","ملاحظاتك")}
              <textarea name="text" aria-label="Course text" required rows={9} value={body} onChange={e=>write(e.target.value)} dir="auto"
                placeholder={t("Paste lecture notes, a chapter, or anything you need to understand…","Collez vos notes, un chapitre ou tout ce que vous voulez comprendre…","الصق ملاحظات المحاضرة أو فصلاً أو أي شيء تريد فهمه…")} />
            </label>
            <div className="formfoot">
              <small className="count">{words} {t("words","mots","كلمة")} · {body.length.toLocaleString()} / 500,000</small>
              <Button disabled={!body.trim()||!name.trim()}><Check/>{t("Save notes","Enregistrer","حفظ")}</Button>
            </div>
          </form>
        )}
      </article>
      <aside className="import-side">
        <article>
          <h3>{t("Tips for great results","Conseils pour de bons résultats","نصائح لنتائج أفضل")}</h3>
          <ul className="tips">
            <li><span className="chip sm green"><Check/></span><div><b>{t("Selectable text works best","Le texte sélectionnable fonctionne mieux","النص القابل للتحديد أفضل")}</b><p>{t("If you can highlight words in your PDF, we can read it.","Si vous pouvez surligner le texte du PDF, nous pouvons le lire.","إذا أمكنك تظليل الكلمات في الملف فيمكننا قراءته.")}</p></div></li>
            <li><span className="chip sm amber"><ScanLine/></span><div><b>{t("Scanned pages need OCR","Les scans nécessitent l’OCR","الصفحات الممسوحة تحتاج OCR")}</b><p>{t("Photos of pages have no text layer yet. Paste the text instead.","Les photos de pages n’ont pas de texte. Collez plutôt le texte.","صور الصفحات بلا نص. الصق النص بدلاً منها.")}</p></div></li>
            <li><span className="chip sm violet"><ShieldCheck/></span><div><b>{t("Private by default","Privé par défaut","خاص افتراضياً")}</b><p>{t("Files stay on this server. AI tools only send the excerpts and questions you choose to OpenAI.","Les fichiers restent sur ce serveur. Seuls les extraits et questions choisis sont envoyés à OpenAI.","تبقى الملفات على الخادم. تُرسل فقط المقتطفات والأسئلة التي تختارها إلى OpenAI.")}</p></div></li>
          </ul>
        </article>
        {demo&&<article className="tryit">
          <b>{t("No lecture at hand?","Pas de cours sous la main ?","لا توجد محاضرة؟")}</b>
          <p>{t("Explore a ready-made course first.","Explorez d’abord un cours prêt.","استكشف درساً جاهزاً أولاً.")}</p>
          <div className="chips">{Object.entries(demos).map(([k,v])=><button key={k} onClick={()=>demo(k)}>{v}</button>)}</div>
        </article>}
      </aside>
    </div>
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
      <h2>{(()=>{const h=new Date().getHours();return h<12?t("Good morning","Bonjour","صباح الخير"):h<18?t("Good afternoon","Bon après-midi","مساء الخير"):t("Good evening","Bonsoir","مساء الخير")})()} 👋</h2>
      <p className="greet">{doc?t("Ready to pick up where you left off?","Prêt à reprendre là où vous en étiez ?","هل أنت مستعد لمتابعة ما بدأته؟"):t("Let’s set up your first study session.","Préparons votre première séance.","لنجهّز جلستك الدراسية الأولى.")}</p>
      <p>{doc?.title||t("Bring a lecture or start with a guided example.","Importez un cours ou explorez un exemple.","ارفع درساً أو ابدأ بمثال.")}</p>
      <div className="row"><Button onClick={()=>go(doc?"Summary":"Import")}>{doc?t("Continue","Continuer","تابع"):title("Import")} →</Button>
      {doc&&<button onClick={()=>go(due&&cards.some(c=>c.doc===doc.id&&c.due<=Date.now())?"Cards":results.some(r=>r.doc===doc.id)?"Gaps":"Quiz")}>{cards.some(c=>c.doc===doc.id&&c.due<=Date.now())?title("Cards"):results.some(r=>r.doc===doc.id)?title("Gaps"):title("Quiz")}</button>}</div></div>
      <div className="ring-wrap"><div className="ring" style={{"--p":Math.min(100,Math.round(minutes/goal*100))} as any}><b>{minutes}<small>/ {goal} min</small></b></div><small>{title("Focus")}</small><Select compact label={t("Daily goal","Objectif quotidien","هدف يومي")} value={goal} onChange={v=>{update(v);localStorage.goal=v}} options={[15,25,45,60,90].map(x=>({value:x,label:x+" min"}))}/></div></article>
      <div className="grid4">
        {[
          [FileText, title("Courses"), docs.length, "violet"],
          [Layers, t("Cards due","Cartes à revoir","بطاقات مستحقة"), due, "amber"],
          [
            ChartNoAxesCombined,
            t("Quiz average","Moyenne","المعدل"),
            average == null ? "—" : average + "%", "cyan",
          ],
          [
            CheckCircle2,
            t("Quizzes completed","Quiz terminés","اختبارات مكتملة"),results.length, "green",
          ],
        ].map(([Icon, name, value, tone]: any) => (
          <article key={name} className={"stat "+tone}>
            <span className="chip"><Icon /></span>
            <h2>{value}</h2>
            <span>{name}</span>
          </article>
        ))}
      </div>
      <article className="activity"><div className="row"><b className="streak"><Flame/>{streak} {t("day streak","jours consécutifs","أيام متتالية")}</b>
      <b className="xp"><Zap/>{results.length*10+log.length*5} XP</b>
      {[[docs.length,t("First course","Premier cours","أول درس")],[results.length,t("First quiz","Premier quiz","أول اختبار")],[results.some(r=>r.percent===100),t("Perfect score","Score parfait","علامة كاملة")],[log.length>=5,t("Five sessions","Cinq séances","خمس جلسات")],[streak>=3,t("Consistent learner","Régularité","مثابر")]].filter(([ok])=>ok).map(([,badge])=><small className="badge" key={String(badge)}><Award/>{badge}</small>)}</div>
      <small>{t("Last 7 days · quizzes and focus sessions","7 jours · quiz et séances","آخر أسبوع · اختبارات وجلسات")}</small>
      <div className="week">{Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i-6);const count=[...results,...log].filter(x=>date(x.date)===date(d)).length;return <div key={i} title={date(d)} className={i===6?"today":""}><b>{count||""}</b><div className={count?"bar on":"bar"} style={{height:Math.min(72,count*12)+6}}/>{d.toLocaleDateString(undefined,{weekday:"narrow"})}</div>})}</div></article></>}
      <div className="split">
        <article>
          <h3>{title("Courses")}</h3>
          {docs.map((d) => (
            <div className={"row line"+(doc?.id===d.id?" current":"")} key={d.id}>
              <span className="chip sm"><FileText/></span><button className="flex-1 text-left" onClick={() => open(d)}>
                <span className="ctitle">{d.title}</span><span className="meta">{d.count} p.{d.demo ? <em className="tag">Demo</em> : null}</span>
              </button>
              <button className="iconbtn" aria-label={"Rename "+d.title} onClick={()=>rename(d)}><Pencil/></button>
              <button className="iconbtn danger"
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
            <details className="library"><summary>{t("Demo library","Bibliothèque démo","مكتبة العروض")}</summary><div>{Object.entries(demos).map(([k,v])=><button key={k} onClick={()=>demo(k)}>{v}<ArrowRight/></button>)}</div></details>
          </div>
        </article>
        <article>
          <h3>{t("Quiz progress","Progression des quiz","نتائج الاختبارات")}</h3>
          {results.length ? (
            <Chart points={[...results].reverse().slice(-12).map((r) => r.percent)} />
          ) : (
            <p>{t("Complete a quiz to see your progress.","Terminez un quiz pour voir vos résultats.","أكمل اختباراً لمشاهدة تقدمك.")}</p>
          )}
        </article>
      </div>
      <article>
        <h3>{t("Recent activity","Activité récente","النشاط الأخير")}</h3>
        {!docs.length&&!results.length&&!cards.length&&<p><Timer/> {t("Your study history will appear here.","Votre historique apparaîtra ici.","سيظهر سجلك هنا.")}</p>}
        {[...docs, ...results, ...cards]
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, 6)
          .map((x) => (
            <div className="feed" key={x.id}>
              <span className="chip sm">{x.title ? <FileText/> : x.question ? <Layers/> : <ClipboardList/>}</span>
              <span dir="auto">{x.title || x.question || "Quiz · " + x.percent + "%"}</span>
              <time>{new Date(x.date).toLocaleDateString()}</time>
            </div>
          ))}
      </article>
    </>
  );
}
