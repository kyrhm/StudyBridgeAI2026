import {Globe} from "lucide-react"
import {Select} from "./components/ui/select"
const labels = {
 Dashboard:["Dashboard","Tableau de bord","لوحة التعلم"], Import:["Import course","Importer un cours","إضافة درس"],Courses:["My courses","Mes cours","دروسي"],
 Summary:["AI Summary","Résumé IA","ملخص ذكي"],Explain:["Smart Explain","Explication","شرح مبسط"],Quiz:["Quiz Center","Quiz","الاختبارات"],Tutor:["AI Tutor","Tuteur IA","المعلم الذكي"],Cards:["Flashcards","Cartes mémoire","بطاقات المراجعة"],
 Gaps:["Knowledge Gap Map","Carte des lacunes","خريطة الثغرات"],Progress:["Progress","Progression","التقدم"],Planner:["Study Planner","Planning","خطة الدراسة"],Focus:["Focus Mode","Concentration","وضع التركيز"],Settings:["Settings","Réglages","الإعدادات"]
}
export function tr(en:string,fr:string,ar:string){
 return localStorage.locale==="AR"?ar:localStorage.locale==="FR"?fr:en
}
export const title=(key:string)=>labels[key]?.[["EN","FR","AR"].indexOf(localStorage.locale||"EN")]||key
const languages=[
 {value:"EN",label:"English",hint:"Interface in English",mark:"EN"},
 {value:"FR",label:"Français",hint:"Interface en français",mark:"FR"},
 {value:"AR",label:"العربية",hint:"الواجهة بالعربية",mark:"ع"},
]
export function Locale({change}){
 const value=localStorage.locale||"EN"
 return <Select compact className="locale" ariaLabel="Language / Langue / اللغة" value={value} onChange={change}
  icon={<Globe/>}
  options={languages.map(l=>({value:l.value,label:<><b className="lang-code">{l.value}</b><span className="lang-name">{l.label}</span></>,hint:l.hint,icon:<span className="lang-mark" lang={l.value.toLowerCase()}>{l.mark}</span>}))}/>
}
export const demos={network:"Computer Networks",python:"Introduction to Python",cloud:"Cloud Computing",sql:"Database Fundamentals"}

