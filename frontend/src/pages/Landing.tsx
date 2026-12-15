import {
  ArrowRight,
  Play,
  Languages,
  ScanText,
  Target,
  Sun,
  Moon,
  Check,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { Button } from "../components/ui/button";
export function Logo() {
  return (
    <strong className="brand">
      <span>
        <svg
          width="30"
          height="30"
          viewBox="0 0 32 32"
          fill="none"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
        >
          <path d="M4 23V11q6 0 12 5 6-5 12-5v12q-6 0-12 4-6-4-12-4ZM16 16v10M8 7q4 0 8 4 4-4 8-4" />
        </svg>
      </span>
      StudyBridge <em>AI</em>
    </strong>
  );
}
export function Theme({ dark, toggle }) {
  return (
    <button aria-label="Change theme" onClick={toggle}>
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}
import {useState} from "react"
import {tr as t,Locale,demos,title} from "../i18n"
import {Layers,MessageCircle,CalendarDays,ListChecks} from "lucide-react"
export function Landing({ start, demo, dark, toggle,change }) {
 const [step,pick]=useState(0),[answer,set]=useState(""),[course,choose]=useState("network")
 const features=t("Features","Fonctions","المزايا"), how=t("How it works","Fonctionnement","كيف يعمل"),about=t("About","À propos","عن المنصة"),cta=t("Start Learning","Commencer","ابدأ التعلم")
 const live=()=>demo(course)
 return <main className="landing">
 <header><Logo/><div className="links"><a href="#features">{features}</a><a href="#how">{how}</a><a href="#about">{about}</a></div><Locale change={change}/><Theme {...{dark,toggle}}/><button className="wide" onClick={live}>{t("Try demo","Démo","تجربة")}</button><Button onClick={start}>{t("Get Started","Accéder","ابدأ")} <ArrowRight/></Button></header>
 <section className="hero">
 <div><small><GraduationCap/> {t("MULTILINGUAL LEARNING STUDIO","ESPACE D’ÉTUDE MULTILINGUE","منصة تعليم متعددة اللغات")}</small>
 <h1>{t("Understand any course.","Comprenez chaque cours.","افهم أي درس.")}<br/><em>{t("In your own language.","Dans votre langue.","بلغتك الخاصة.")}</em></h1>
 <p>{t("Transform your university lectures into personalized summaries, interactive quizzes and intelligent study experiences.","Transformez vos cours en résumés personnalisés, quiz interactifs et séances de révision ciblées.","حوّل محاضراتك الجامعية إلى ملخصات مخصصة واختبارات تفاعلية وتجارب تعلم ذكية.")}</p>
 <div className="row"><Button onClick={start}>{cta}<ArrowRight/></Button><Button variant="outline" onClick={live}><Play/>{t("Explore Live Demo","Essayer la démo","جرّب العرض")}</Button></div>
 <label>{t("Prewritten demo","Démo préparée","عرض معد مسبقاً")}<select value={course} onChange={e=>choose(e.target.value)}>{Object.entries(demos).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></div>
 <div className="stage" dir="ltr">
 <div className="previewtabs">{["01 PDF","02 عربي","03 Quiz","04 Review"].map((x,i)=><button className={i===step?"active":""} key={x} onClick={()=>pick(i)}>{x}</button>)}</div>
 <article key={step} className="rise"><small><ScanText/> RÉSEAUX.pdf · P. 3</small>
 <h3>À quoi sert le DNS ?</h3><p>Le DNS associe un nom de domaine à une adresse IP.</p>
 <svg viewBox="0 0 360 82" className="diagram" aria-label="campus.test → DNS → 192.0.2.1" role="img">
 <path d="M76 40H280" stroke="#938bf6" strokeDasharray="5 4" strokeWidth="2"/>
 {[["campus.test",60],["DNS",180],["192.0.2.1",300]].map(([s,x]:any)=><g key={x} transform={"translate("+x+" 40)"}><rect x="-48" y="-21" width="96" height="42" rx="12" fill={x===180?"#5747de":"#eeecff"}/><text textAnchor="middle" y="5" fontSize="13" fontWeight="650" fill={x===180?"white":"#41349e"}>{s}</text></g>)}</svg>
 {step===0?<blockquote>Nom de domaine → résolution → adresse IP</blockquote>:step===1?<div lang="ar" dir="rtl"><h3>كيف يعمل نظام أسماء النطاقات؟</h3><p>تخيّل دليل هاتف للإنترنت. تكتب اسم الموقع فيساعدك DNS في العثور على عنوانه.</p></div>:step===2?<><h3>Which service resolves a domain name?</h3><div className="row">{["DHCP","DNS","TCP"].map(a=><button key={a} className={answer===a?"active":"outlineBtn"} onClick={()=>set(a)}>{a}</button>)}</div></>:<p>{!answer?"Answer the quiz to personalize this review.":answer==="DNS"?"Correct. Try explaining why a browser needs an IP address.":"Review p. 3 · DNS looks up addresses. "+(answer==="TCP"?"TCP manages reliable delivery.":"DHCP configures devices.")}</p>}
 </article><Button disabled={step===2&&!answer} onClick={()=>pick(step===3&&!answer?2:(step+1)%4)}>{["Explain in Arabic","Test yourself","Review answer",answer?"Read again":"Take quiz"][step]} <ArrowRight/></Button>
 </div></section>
 <section id="features"><small>01 / {features}</small><h2>{t("From a difficult page to a clear next step","Du cours à la révision","من المحاضرة إلى المراجعة")}</h2>
 <div className="tiles">{[
 [ScanText,t("Long lectures","Cours longs","محاضرات طويلة"),t("Condense a chapter into key ideas and sources.","Résumez un chapitre avec ses sources.","لخص الفصل مع المصادر."),"Summary"],
 [Languages,t("Language barriers","Barrière linguistique","حواجز اللغة"),"Résolution DNS → تحويل الاسم إلى عنوان","Explain"],
 [MessageCircle,t("Stuck on a term?","Un terme difficile ?","مصطلح صعب؟"),"DNS · DHCP · TCP · UDP","Tutor"],
 [Layers,t("Remember more","Mieux retenir","تذكر أكثر"),"DNS → Domain Name System","Cards"],
 [ListChecks,t("Find blind spots","Repérer les lacunes","اكتشف ثغراتك"),t("Answer five questions, then revisit mistakes.","Cinq questions puis une révision ciblée.","خمسة أسئلة ثم مراجعة الأخطاء."),"Quiz"],
 [CalendarDays,t("Exam pressure","Stress des examens","ضغط الامتحانات"),t("Plan short sessions with breaks.","Planifiez vos séances et pauses.","خطط لجلسات قصيرة مع فترات راحة."),"Planner"]
 ].map(([Icon,h,p,v]:any)=><article key={v}><Icon/><h3>{h}</h3><p>{p}</p><button onClick={()=>demo("network",v)}>{title(v)} <ArrowRight/></button></article>)}</div></section>
 <section id="how"><h2>{how}</h2><div className="grid4">{[t("Upload","Importer","ارفع الدرس"),t("Understand","Comprendre","افهم"),t("Practice","Pratiquer","تدرب"),t("Review gaps","Réviser","راجع")].map((x,i)=><h3 key={x}><em>0{i+1} / </em>{x}</h3>)}</div></section>
 <article id="about"><small>{about}</small><h2>Learn. Understand. Succeed.</h2><p>{t("StudyBridge AI helps students learn across French, Arabic and English without losing the vocabulary of their course.","Étudiez en français, arabe et anglais en gardant les termes du cours.","ادرس بالعربية والفرنسية والإنجليزية مع الحفاظ على مصطلحات الدرس.")}</p><Button onClick={start}>{cta}<ArrowRight/></Button></article>
 <footer><Logo/><span>Ryze Hacks 2026</span><a href="#features">{features} ↑</a></footer>
 </main>
}

