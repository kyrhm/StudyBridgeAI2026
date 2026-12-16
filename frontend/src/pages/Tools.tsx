import {Select} from "../components/ui/select"
import {useEffect,useState} from "react"
import {tr as t,title} from "../i18n"
import {Button} from "../components/ui/button"
import {api} from "../api"

export function Settings({apply}){
 return <article className="settings"><h3>{t("Reading preferences","Préférences de lecture","خيارات القراءة")}</h3>
 <Select label={t("Text size","Taille du texte","حجم الخط")} value={String(localStorage.size||"16")} onChange={v=>apply("size",v)} options={[["15",t("Compact","Compact","مضغوط")],["16",t("Default","Par défaut","افتراضي")],["18",t("Large","Grand","كبير")],["20",t("Extra large","Très grand","كبير جداً")]].map(([value,label])=>({value,label,hint:value+" px"}))}/>
 {["contrast","reduce"].map((key,i)=><label className="row" key={key}><input type="checkbox" checked={localStorage[key]==="true"} onChange={e=>apply(key,String(e.target.checked))}/>{i?t("Reduce motion","Réduire les animations","تقليل الحركة"):t("High contrast","Contraste élevé","تباين عالٍ")}</label>)}
 <p>{t("Guest workspace · Keep this browser profile to retain access to courses.","Invité · Conservez ce profil pour retrouver vos cours.","احتفظ بملف المتصفح للوصول إلى دروسك.")}</p></article>
}
export function Focus(){
 const [minutes,configure]=useState(25),[rest,pause]=useState(false),[work,remember]=useState(25)
 const [left,set]=useState(1500),[until,start]=useState(0)
 const [log,save]=useState<{date:string,minutes:number}[]>(()=>JSON.parse(localStorage.focusLog||"[]"))
 function reset(m=minutes){start(0);set(m*60);configure(m)}
 useEffect(()=>{
 if(!until)return
 const timer=setInterval(()=>{
 const remaining=Math.max(0,Math.ceil((until-Date.now())/1000))
 set(remaining)
 if(!remaining){
 clearInterval(timer); start(0)
 if(!rest){
 const next=[{date:new Date().toISOString(),minutes},...log]
 save(next);localStorage.focusLog=JSON.stringify(next)
 }
 pause(!rest);reset(rest?work:5)
 }
 },250)
 return ()=>clearInterval(timer)
 },[until])
 const total=minutes*60,pct=total?Math.round((1-left/total)*100):0
 return <article className="clock"><div className={"dial"+(rest?" rest":"")} style={{"--p":pct} as any}><div><small>{rest?t("Break","Pause","راحة"):title("Focus")}</small>
 <h1 dir="ltr">{String(Math.floor(left/60)).padStart(2,"0")}:{String(left%60).padStart(2,"0")}</h1></div></div>
 <div className="row">
 <Button onClick={()=>start(until?0:Date.now()+left*1000)}>{until?t("Pause","Pause","إيقاف مؤقت"):t("Start / resume","Démarrer / reprendre","ابدأ أو تابع")}</Button>
 <button onClick={()=>reset()}>{t("Reset","Réinitialiser","إعادة الضبط")}</button>
 <button onClick={()=>{pause(!rest);reset(rest?work:5)}}>{rest?work+" min":"5 min"}</button>
 <label>min<input type="number" min={1} max={120} disabled={!!until} value={minutes} onChange={e=>{const m=Math.min(120,Math.max(1,Math.round(+e.target.value)||1));if(!rest)remember(m);reset(m)}}/></label></div>
 <p>{t("Keep this tab open while studying.","Gardez cet onglet ouvert pendant la séance.","اترك هذه الصفحة مفتوحة أثناء الدراسة.")}</p>
 {log.slice(0,8).map(x=><p className="logline" key={x.date}>{new Date(x.date).toLocaleString()} · {x.minutes} min</p>)}</article>
}
type Topic={status:string,total:number,correct:number,accuracy:number|null,recent:boolean[],pages:number[],due:number,priority:number,why:string}
export function GapMap({doc,run,jump,stats}){
 const [topics,set]=useState<[string,Topic][]>([]),[index,choose]=useState(0)
 useEffect(()=>{run(async()=>{
 const data=await api("/documents/"+doc.id+"/adapt")
 set((Object.entries(data.topics) as [string,Topic][]).sort((a,b)=>b[1].priority-a[1].priority))
 })},[doc.id])
 const labels={gap:t("Frequent mistakes","Erreurs fréquentes","أخطاء متكررة"),practice:t("Needs practice","À pratiquer","يحتاج تدريبا"),solid:t("Demonstrated","Acquis","فهم مثبت"),new:t("Not assessed","Non évalué","غير مقيّم")}
 const [name,v]=topics[index]||[]
 const attempts=stats.results.filter(r=>r.doc===doc.id)
 return <>
 <article className="maphead"><small>{title("Gaps")}</small><h3>{doc.title}</h3>
 <div className="legend">{["gap","practice","solid","new"].map(k=><span key={k} className={k}><i/>{labels[k]}</span>)}</div>
 <p>{t("Green requires 3+ answers, at least 80% correct and the last two correct. Red means 2+ errors and below 60%. Cards affect priority only.","Vert dès 3 réponses, 80 % de réussite et deux dernières réponses justes. Rouge sous 60 % avec au moins deux erreurs. Les cartes modifient la priorité.","الأخضر من ثلاث إجابات بنسبة ٨٠٪ وآخر إجابتين صحيحتين. الأحمر أقل من ٦٠٪ مع خطأين على الأقل. البطاقات تؤثر على الأولوية فقط.")}</p>
 {attempts.length>1&&<strong>{t("Last two quizzes","Deux derniers quiz","آخر اختبارين")} <bdi>{attempts[1].percent}% → {attempts[0].percent}%</bdi></strong>}</article>
 {v?<div className="map"><div className="nodes">{topics.map(([topic,x],i)=><button key={topic} aria-pressed={i===index} className={x.status} onClick={()=>choose(i)}><b>{topic}</b><span>{labels[x.status]}</span><strong>{x.total?x.accuracy+"%":"—"}</strong></button>)}</div>
 <article><small>{labels[v.status]}</small><h2>{name}</h2><h3>{v.correct} / {v.total} ✓ · {v.total-v.correct} ✗</h3>
 <p>{t("Latest first","Plus récent en premier","الأحدث أولاً")} · {v.recent.map(x=>x?"✓":"✗").join(" ")||"—"}</p>
 <p dir="auto">{v.why}</p>
 <div className="row">{v.pages.map(n=><button key={n} className="active" onClick={()=>jump("Summary",{page:n})}>p. {n}</button>)}</div>
 <p>{v.due} {t("cards due","cartes à revoir","بطاقات مستحقة")}</p>
 <div className="row">{["Explain","Cards","Quiz"].map(k=><Button key={k} variant={k==="Quiz"?"default":"outline"} onClick={()=>jump(k,{page:v.pages[0],topics:[name],level:"Beginner"})}>{title(k)}</Button>)}</div>
 </article></div>:<article><p>{t("Create a summary or take a quiz to map this course.","Créez une fiche ou passez un quiz.","أنشئ ملخصا أو ابدأ اختبارا.")}</p><Button onClick={()=>jump("Quiz",{})}>{title("Quiz")}</Button></article>}
 </>
}

