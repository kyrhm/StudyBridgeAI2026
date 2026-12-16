import { Select } from "./components/ui/select";
import { createRoot } from "react-dom/client";
import {Locale,tr as t,title} from "./i18n"
import {Focus,Settings,GapMap} from "./pages/Tools"
import { useState,useEffect,useRef } from "react";
import { Practice } from "./pages/Practice";
import {
  Play, Sun, ChartNoAxesCombined, MessageCircle,
  Layers,
  Target,
  CalendarDays,
  LayoutGrid,
  FileUp,
  BookOpen,
  Languages,
  ListChecks,
  Search,
  PanelLeft,
  Sparkles,
  X,
  UserRound,
} from "lucide-react";
import { motion } from "framer-motion";
import "@fontsource-variable/inter";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/noto-sans-arabic";
import "./style.css";
import { Logo, Landing, Theme } from "./pages/Landing";
import { Dashboard, Import } from "./pages/Dashboard";
import { Study } from "./pages/Study";
import { api } from "./api";
const nav = {
  Dashboard: LayoutGrid,
  Courses: BookOpen,
  Import: FileUp,
  Summary: BookOpen,
  Explain: Languages,

  Tutor: MessageCircle,
  Cards: Layers,
  Quiz: ListChecks,
  Gaps: Target,
  Planner: CalendarDays,
  Progress: ChartNoAxesCombined,
  Focus: Play,
  Settings: Sun,
};
function App() {
  const [dark, theme] = useState(localStorage.theme === "true"),
    [view, setView] = useState("Home"),
    [doc, select] = useState<any>(),
    [list, listing] = useState<any>({ documents: [] }),
    [stats, save] = useState<any>({ cards: [], results: [] }),
    [busy, loading] = useState(false),
    [msg, toast] = useState(""),
    [focus, setFocus] = useState<any>({});
  const [mini,collapse]=useState(false),[search,query]=useState(""),[online,connect]=useState(navigator.onLine)
  const [,render]=useState(0),dialog=useRef<HTMLDialogElement>(null)
  function apply(key,value){localStorage[key]=value;render(x=>x+1)}
  const change=value=>apply("locale",value)
  const lang=localStorage.locale||"EN"
  document.documentElement.lang=lang.toLowerCase()
  document.documentElement.dir=lang==="AR"?"rtl":"ltr"
  document.documentElement.style.fontSize=(localStorage.size||16)+"px"
  useEffect(()=>{
    function key(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&dialog.current){e.preventDefault();dialog.current.showModal()}}
    const sync=()=>connect(navigator.onLine)
    window.addEventListener("keydown",key)
    window.addEventListener("online",sync);window.addEventListener("offline",sync)
    return ()=>{window.removeEventListener("keydown",key);window.removeEventListener("online",sync);window.removeEventListener("offline",sync)}
  },[])
  function jump(view,f){go(view);setFocus(f)}
  function toggle() {
    localStorage.theme = String(!dark);
    theme(!dark);
  }
  function go(v) {
    if("speechSynthesis" in window)speechSynthesis.cancel()
    dialog.current?.close()
    query("")
    if(innerWidth<=900)collapse(false)
    setView(v);
    toast("");
    setFocus({});
    window.scrollTo(0, 0);
  }
  async function run(action) {
    loading(true);
    toast("");
    try {
      await action();
    } catch (e: any) {
      toast(e.message);
    } finally {
      loading(false);
    }
  }
  async function refresh() {
    const [l, s] = await Promise.all([api("/documents"), api("/stats")]);
    listing(l);
    save(s);
    return l;
  }
  async function open(d,v="Summary") {
    localStorage.last=d.id
    select(d.pages ? d : await api("/documents/" + d.id));
    await refresh();
    go(v);
  }
  const demo = (course:any="network",v="Summary") => run(async () => open(await api("/demo?course="+(typeof course==="string"?course:"network"), {}),v));
  const start = () =>
    run(async () => {
      let l = await refresh();
      select(
        l.documents.length
          ? await api("/documents/" + (l.documents.find(d=>d.id===localStorage.last)||l.documents[0]).id)
          : null,
      );
      go("Dashboard");
    });
  function remove(d) {
    if (confirm(t("Delete course, cards and history?","Supprimer le cours, ses cartes et son historique ?","حذف الدرس والبطاقات والسجل؟")))
      run(async () => {
        await api("/documents/" + d.id, undefined, "DELETE");
        for(const prefix of ["plan-","chat-","exam-"]) localStorage.removeItem(prefix+d.id);
        if (doc?.id === d.id) select(null);
        await refresh();
        toast(t("Course deleted","Cours supprimé","تم حذف الدرس"));
      });
  }
  const extra = ["Tutor", "Cards", "Progress", "Planner"].includes(view)
    ? (opts, controls) => (
        <Practice
          {...{
            doc,
            view,
            opts,focus,jump,
            controls,
            stats,
            refresh,
            run,
            practice: (f) => {
              go("Quiz");
              setFocus(f);
            },
          }}
        />
      )
    : null;
  return (
    <div className={[dark?"dark":"",localStorage.contrast==="true"?"contrast":"",localStorage.reduce==="true"?"still":""].join(" ")}>
      {!online&&<div className="offline" role="status">{t("Offline · server actions may be unavailable","Hors ligne · serveur potentiellement indisponible","غير متصل")}</div>}
      {view === "Home" ? (
        <Landing {...{ dark, toggle, start, demo,change }} />
      ) : (
        <div className={mini?"shell mini":"shell"}>
          <dialog ref={dialog} className="palette" onClose={()=>query("")} onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}>
          <div className="palette-head"><Search/><input autoFocus placeholder={t("Search courses and tools","Cours et outils","ابحث عن درس أو أداة")} value={search} onChange={e=>query(e.target.value)}/><button className="iconbtn" aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button></div>
          <small>{t("Tools","Outils","الأدوات")}</small>
          {Object.keys(nav).filter(k=>title(k).toLowerCase().includes(search.toLowerCase())).map(k=>{const Icon=nav[k];return <button key={k} onClick={()=>go(k)}><Icon/>{title(k)}</button>})}
          {list.documents.length>0&&<small>{title("Courses")}</small>}
          {list.documents.filter(d=>d.title.toLowerCase().includes(search.toLowerCase())).map(d=><button key={d.id} onClick={()=>run(()=>open(d))}><BookOpen/>{d.title}</button>)}</dialog>
          <aside>
            <button onClick={() => go("Home")}>
              <Logo />
            </button>
            <nav>
              {Object.entries(nav).map(([name, Icon]) => (
                <div key={name}>
                {{Dashboard:t("Overview","Aperçu","نظرة عامة"),Summary:t("AI learning","Apprentissage IA","التعلم الذكي"),Cards:t("Practice","Pratique","التدريب"),Planner:t("Productivity","Organisation","الإنتاجية"),Settings:t("System","Système","النظام")}[name]&&<small>{({Dashboard:t("Overview","Aperçu","نظرة عامة"),Summary:t("AI learning","Apprentissage IA","التعلم الذكي"),Cards:t("Practice","Pratique","التدريب"),Planner:t("Productivity","Organisation","الإنتاجية"),Settings:t("System","Système","النظام")})[name]}</small>}
                <button title={title(name)} aria-label={title(name)}
                  key={name}
                  className={view === name ? "active" : ""}
                  onClick={() => go(name)}
                >
                  <Icon />
                  <span>{title(name)}</span>
                </button></div>
              ))}
            </nav>
            <div className="guest"><span><UserRound/></span><div><b>{t("Guest","Invité","ضيف")}</b><small>{list.ai?t("AI connected","IA connectée","الذكاء الاصطناعي متصل"):t("Demo mode · This browser","Mode démo · Ce navigateur","وضع العرض · هذا المتصفح")}</small></div><i className={list.ai?"on":""}/></div>
          </aside>
          <main className="workspace">
            <header>
              <button className="iconbtn" aria-label="Menu" onClick={()=>collapse(!mini)}><PanelLeft/></button><h3>{title(view)}</h3>
              <button className="searchbtn" aria-label="Search" onClick={()=>dialog.current?.showModal()}><Search/><span className="wide">{t("Search","Rechercher","بحث")}</span><kbd className="wide">Ctrl K</kbd></button>
              <button className="iconbtn" aria-label={title("Import")} onClick={()=>go("Import")}><FileUp/></button>
              <Locale change={change}/>
              <Theme {...{ dark, toggle }} />
            </header>
            <motion.div
              key={view + doc?.id}
              initial={localStorage.reduce==="true"||matchMedia("(prefers-reduced-motion: reduce)").matches?false:{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {view==="Settings"?<Settings apply={apply}/>:view==="Focus"?<Focus/>:view === "Dashboard"||view==="Courses" ? (
                <Dashboard
                  {...{
                    docs: list.documents,view,doc,
                    rename:d=>{const name=prompt(title("Courses"),d.title);if(name?.trim())run(async()=>{const updated=await api("/documents/"+d.id+"/rename",{title:name});if(doc?.id===d.id)select(updated);await refresh()})},
                    stats,
                    go,
                    open: (d) => run(() => open(d)),
                    remove,
                    demo,
                  }}
                />
              ) : view === "Import" ? (
                <Import {...{ run, open, demo }} />
              ) : !doc ? (
                <article className="empty">
                  <span className="chip"><BookOpen/></span>
                  <h3>{t("No course selected","Aucun cours sélectionné","لم يتم اختيار درس")}</h3>
                  <p>{t("Open a course from your dashboard or start with a prewritten demo.","Ouvrez un cours depuis le tableau de bord ou essayez une démo.","افتح درساً من لوحة التعلم أو ابدأ بعرض جاهز.")}</p>
                  <div className="row"><button className="primary" onClick={start}>{title("Dashboard")}</button><button className="outlineBtn" onClick={()=>demo()}><Sparkles/>{t("Try demo","Démo","تجربة")}</button></div>
                </article>
              ) : (
                <>
                  <div className="row coursebar">
                    <Select className="coursepick"
                      ariaLabel="Current course"
                      icon={<BookOpen/>}
                      value={doc.id}
                      onChange={(id) => {
                        run(async () => {
                          select(await api("/documents/" + id));localStorage.last=id;
                          setFocus({});
                        });
                      }}
                      options={list.documents.map((d) => ({value:d.id,label:d.title,hint:d.count+" p."+(d.demo?" · Demo":"")}))}
                    />
                    <small className={doc.demo?"badge":list.ai?"badge ai":"badge off"}>
                      {doc.demo
                        ? t("DEMO · PREWRITTEN EXAMPLES","DÉMO · CONTENU PRÉPARÉ","عرض · محتوى معد مسبقاً")
                        : list.ai
                          ? t("AI actions send course excerpts and questions to OpenAI. Long courses are sampled.","Les actions IA envoient des extraits et questions à OpenAI.","ترسل أدوات الذكاء الاصطناعي مقتطفات وأسئلة إلى OpenAI.")
                          : t("AI disabled · Configure backend/.env or try the demo.","IA désactivée · Configurez backend/.env ou essayez la démo.","الذكاء الاصطناعي معطل · اضبط backend/.env أو جرّب العرض.")}
                    </small>
                  </div>
                  {view==="Gaps"?<GapMap {...{doc,jump,stats,run}}/>:<Study
                    {...{ doc, view, run, refresh, extra, focus, setFocus,jump }}
                  />}
                </>
              )}
            </motion.div>
          </main>
        </div>
      )}
      {busy && view!=="Import" && (
        <div className="overlay" role="status">
          <div className="loadbar"/>
          <span className="pill"><i className="spinner"/>{t("Working…","Traitement…","جار المعالجة…")}</span>
        </div>
      )}
      {msg && (
        <button role="alert" className="toast" onClick={() => toast("")}>
          <span>!</span>{msg}<X/>
        </button>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
