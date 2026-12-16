import { Select } from "../components/ui/select";
import {
  ArrowRight,
  Play,
  Languages,
  ScanText,
  Target,
  Sun,
  Moon,
  Check,
  Sparkles,
  Layers,
  MessageCircle,
  CalendarDays,
  ListChecks,
  FileUp,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { Button } from "../components/ui/button";
import { tr as t, Locale, demos, title } from "../i18n";

export function Logo() {
  return (
    <strong className="brand">
      <span>
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round">
          <path d="M4 23V11q6 0 12 5 6-5 12-5v12q-6 0-12 4-6-4-12-4ZM16 16v10M8 7q4 0 8 4 4-4 8-4" />
        </svg>
      </span>
      StudyBridge <em>AI</em>
    </strong>
  );
}

export function Theme({ dark, toggle }) {
  return (
    <button className="iconbtn" aria-label="Change theme" onClick={toggle}>
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}

const terms = [
  ["DNS", "Résolution de noms", "تحليل أسماء النطاقات"],
  ["Boucle for", "For loop", "حلقة التكرار"],
  ["Clé primaire", "Primary key", "مفتاح أساسي"],
  ["Load balancer", "Répartiteur de charge", "موازن الأحمال"],
  ["Adresse IP", "IP address", "عنوان IP"],
  ["Container", "Conteneur", "حاوية"],
  ["JOIN", "Jointure", "ربط الجداول"],
  ["Latence", "Latency", "زمن التأخير"],
];

export function Landing({ start, demo, dark, toggle, change }) {
  const [step, pick] = useState(0),
    [answer, set] = useState(""),
    [course, choose] = useState("network");
  const features = t("Features", "Fonctions", "المزايا"),
    how = t("How it works", "Fonctionnement", "كيف يعمل"),
    about = t("About", "À propos", "عن المنصة"),
    cta = t("Start Learning", "Commencer", "ابدأ التعلم");
  const live = () => demo(course);
  const tabs = ["01 PDF", "02 عربي", "03 Quiz", "04 Review"];
  const tiles = [
    [ScanText, t("Long lectures", "Cours longs", "محاضرات طويلة"), t("Condense a chapter into key ideas, each linked to the exact source page.", "Résumez un chapitre en idées clés reliées à leur page source.", "لخّص الفصل في أفكار رئيسية مرتبطة بصفحة المصدر."), "Summary", "violet"],
    [Languages, t("Language barriers", "Barrière linguistique", "حواجز اللغة"), "Résolution DNS → تحويل الاسم إلى عنوان", "Explain", "cyan"],
    [MessageCircle, t("Stuck on a term?", "Un terme difficile ?", "مصطلح صعب؟"), "DNS · DHCP · TCP · UDP", "Tutor", "pink"],
    [Layers, t("Remember more", "Mieux retenir", "تذكر أكثر"), t("Spaced-repetition cards that come back right before you forget.", "Des cartes espacées qui reviennent juste avant l’oubli.", "بطاقات مراجعة متباعدة تعود قبل أن تنسى."), "Cards", "amber"],
    [ListChecks, t("Find blind spots", "Repérer les lacunes", "اكتشف ثغراتك"), t("Answer five questions, then revisit mistakes.", "Cinq questions puis une révision ciblée.", "خمسة أسئلة ثم مراجعة الأخطاء."), "Quiz", "green"],
    [CalendarDays, t("Exam pressure", "Stress des examens", "ضغط الامتحانات"), t("A day-by-day rescue plan built from your weakest topics.", "Un plan jour par jour construit sur vos points faibles.", "خطة يومية مبنية على نقاط ضعفك."), "Planner", "violet"],
  ];
  const steps = [
    [FileUp, t("Upload", "Importer", "ارفع الدرس"), t("Drop a PDF or paste your notes. Text stays on your server.", "Déposez un PDF ou collez vos notes.", "ارفع ملف PDF أو الصق ملاحظاتك.")],
    [BookOpen, t("Understand", "Comprendre", "افهم"), t("Get summaries and explanations in Arabic, French or English.", "Résumés et explications en arabe, français ou anglais.", "ملخصات وشروح بالعربية أو الفرنسية أو الإنجليزية.")],
    [ListChecks, t("Practice", "Pratiquer", "تدرب"), t("Quizzes and flashcards generated from your own course.", "Quiz et cartes tirés de votre propre cours.", "اختبارات وبطاقات من درسك أنت.")],
    [Target, t("Review gaps", "Réviser", "راجع"), t("The gap map shows exactly which concept to revisit next.", "La carte des lacunes montre quoi réviser ensuite.", "خريطة الثغرات تبيّن ما يجب مراجعته.")],
  ];
  return (
    <main className="landing">
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <header>
        <Logo />
        <div className="links">
          <a href="#features">{features}</a>
          <a href="#how">{how}</a>
          <a href="#about">{about}</a>
        </div>
        <Locale change={change} />
        <Theme {...{ dark, toggle }} />
        <button className="wide ghost" onClick={live}>{t("Try demo", "Démo", "تجربة")}</button>
        <Button onClick={start}>{t("Get Started", "Accéder", "ابدأ")} <ArrowRight /></Button>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles /> {t("MULTILINGUAL LEARNING STUDIO", "ESPACE D’ÉTUDE MULTILINGUE", "منصة تعليم متعددة اللغات")}</span>
          <h1>
            {t("Understand any course.", "Comprenez chaque cours.", "افهم أي درس.")}
            <br />
            <em className="gradient-text">{t("In your own language.", "Dans votre langue.", "بلغتك الخاصة.")}</em>
          </h1>
          <p>
            {t(
              "Transform your university lectures into personalized summaries, interactive quizzes and intelligent study experiences.",
              "Transformez vos cours en résumés personnalisés, quiz interactifs et séances de révision ciblées.",
              "حوّل محاضراتك الجامعية إلى ملخصات مخصصة واختبارات تفاعلية وتجارب تعلم ذكية.",
            )}
          </p>
          <div className="row cta">
            <Button onClick={start}>{cta}<ArrowRight /></Button>
            <Button variant="outline" onClick={live}><Play />{t("Explore Live Demo", "Essayer la démo", "جرّب العرض")}</Button>
          </div>
          <div className="demo-pick">
            <Select label={t("Prewritten demo", "Démo préparée", "عرض معد مسبقاً")} value={course} onChange={choose}
              options={Object.entries(demos).map(([k, v]) => ({ value: k, label: v, hint: ({ network: "DNS · TCP · IP", python: "for · if · list", cloud: "VM · Container · Region", sql: "SELECT · JOIN · WHERE" } as any)[k] }))} />
          </div>
          <ul className="proof">
            <li><b>3</b>{t("languages", "langues", "لغات")}</li>
            <li><b>4</b>{t("ready demos", "démos prêtes", "عروض جاهزة")}</li>
            <li><b>0</b>{t("sign-up needed", "inscription", "تسجيل مطلوب")}</li>
          </ul>
        </div>

        <div className="stage" dir="ltr">
          <div className="chrome" aria-hidden="true"><i /><i /><i /><span>studybridge.ai / studio</span></div>
          <div className="previewtabs">
            {tabs.map((x, i) => (
              <button className={i === step ? "active" : ""} key={x} onClick={() => pick(i)}>{x}</button>
            ))}
          </div>
          <article key={step} className="rise">
            <small><ScanText /> RÉSEAUX.pdf · P. 3</small>
            <h3>À quoi sert le DNS ?</h3>
            <p>Le DNS associe un nom de domaine à une adresse IP.</p>
            <svg viewBox="0 0 360 82" className="diagram" aria-label="campus.test → DNS → 192.0.2.1" role="img">
              <defs>
                <linearGradient id="dnsg" x1="0" x2="1"><stop offset="0" stopColor="#0f766e" /><stop offset="1" stopColor="#0f766e" /></linearGradient>
              </defs>
              <path d="M76 40H280" stroke="#8fc3ba" strokeDasharray="5 4" strokeWidth="2" className="flow" />
              {[["campus.test", 60], ["DNS", 180], ["192.0.2.1", 300]].map(([s, x]: any) => (
                <g key={x} transform={"translate(" + x + " 40)"}>
                  <rect x="-48" y="-21" width="96" height="42" rx="12" fill={x === 180 ? "url(#dnsg)" : "#e7f2ef"} />
                  <text textAnchor="middle" y="5" fontSize="13" fontWeight="650" fill={x === 180 ? "white" : "#0c625b"}>{s}</text>
                </g>
              ))}
            </svg>
            {step === 0 ? (
              <blockquote>Nom de domaine → résolution → adresse IP</blockquote>
            ) : step === 1 ? (
              <div lang="ar" dir="rtl">
                <h3>كيف يعمل نظام أسماء النطاقات؟</h3>
                <p>تخيّل دليل هاتف للإنترنت. تكتب اسم الموقع فيساعدك DNS في العثور على عنوانه.</p>
              </div>
            ) : step === 2 ? (
              <>
                <h3>Which service resolves a domain name?</h3>
                <div className="row">
                  {["DHCP", "DNS", "TCP"].map((a) => (
                    <button key={a} className={answer === a ? "active" : "outlineBtn"} onClick={() => set(a)}>{a}</button>
                  ))}
                </div>
              </>
            ) : (
              <p className={answer === "DNS" ? "verdict ok" : answer ? "verdict" : ""}>
                {!answer
                  ? "Answer the quiz to personalize this review."
                  : answer === "DNS"
                    ? "Correct. Try explaining why a browser needs an IP address."
                    : "Review p. 3 · DNS looks up addresses. " + (answer === "TCP" ? "TCP manages reliable delivery." : "DHCP configures devices.")}
              </p>
            )}
          </article>
          <Button disabled={step === 2 && !answer} onClick={() => pick(step === 3 && !answer ? 2 : (step + 1) % 4)}>
            {["Explain in Arabic", "Test yourself", "Review answer", answer ? "Read again" : "Take quiz"][step]} <ArrowRight />
          </Button>
          <span className="float f1" aria-hidden="true"><Check /> Source · p. 3</span>
          <span className="float f2" aria-hidden="true">FR ⇄ عربي ⇄ EN</span>
        </div>
      </section>

      <section className="marquee" aria-label={t("Course vocabulary kept in three languages", "Vocabulaire gardé en trois langues", "المصطلحات محفوظة بثلاث لغات")}>
        <div>
          {[...terms, ...terms].map(([a, b, c], i) => (
            <span key={i} aria-hidden={i >= terms.length}><b>{a}</b>{b}<bdi lang="ar">{c}</bdi></span>
          ))}
        </div>
      </section>

      <section id="features">
        <span className="eyebrow">01 / {features}</span>
        <h2>{t("From a difficult page to a clear next step", "Du cours à la révision", "من المحاضرة إلى المراجعة")}</h2>
        <div className="tiles">
          {tiles.map(([Icon, h, p, v, tone]: any) => (
            <article key={v} className={"tile " + tone}>
              <span className="chip"><Icon /></span>
              <h3>{h}</h3>
              <p>{p}</p>
              <button onClick={() => demo("network", v)}>{title(v)} <ArrowRight /></button>
            </article>
          ))}
        </div>
      </section>

      <section id="how">
        <span className="eyebrow">02 / {how}</span>
        <h2>{how}</h2>
        <div className="steps">
          {steps.map(([Icon, h, p]: any, i) => (
            <article key={h}>
              <span className="chip"><Icon /></span>
              <em>0{i + 1}</em>
              <h3>{h}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </section>

      <article id="about">
        <div>
          <span className="eyebrow">{about}</span>
          <h2>Learn. Understand. Succeed.</h2>
          <p>
            {t(
              "StudyBridge AI helps students learn across French, Arabic and English without losing the vocabulary of their course.",
              "Étudiez en français, arabe et anglais en gardant les termes du cours.",
              "ادرس بالعربية والفرنسية والإنجليزية مع الحفاظ على مصطلحات الدرس.",
            )}
          </p>
          <p className="assure"><ShieldCheck /> {t("No account, no tracking. Your workspace stays in this browser.", "Sans compte ni pistage. Votre espace reste dans ce navigateur.", "بدون حساب أو تتبع. تبقى مساحتك في هذا المتصفح.")}</p>
        </div>
        <Button onClick={start}>{cta}<ArrowRight /></Button>
      </article>

      <footer>
        <Logo />
        <span>Ryze Hacks 2026</span>
        <a href="#features">{features} ↑</a>
      </footer>
    </main>
  );
}
