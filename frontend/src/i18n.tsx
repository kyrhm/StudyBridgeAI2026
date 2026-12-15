const labels = {
 Dashboard:["Dashboard","Tableau de bord","لوحة التعلم"], Import:["Import course","Importer un cours","إضافة درس"],Courses:["My courses","Mes cours","دروسي"],
 Summary:["AI Summary","Résumé IA","ملخص ذكي"],Explain:["Smart Explain","Explication","شرح مبسط"],Quiz:["Quiz Center","Quiz","الاختبارات"],Tutor:["AI Tutor","Tuteur IA","المعلم الذكي"],Cards:["Flashcards","Cartes mémoire","بطاقات المراجعة"],
 Gaps:["Knowledge Gap Map","Carte des lacunes","خريطة الثغرات"],Progress:["Progress","Progression","التقدم"],Planner:["Study Planner","Planning","خطة الدراسة"],Focus:["Focus Mode","Concentration","وضع التركيز"],Settings:["Settings","Réglages","الإعدادات"]
}
export function tr(en:string,fr:string,ar:string){
 return localStorage.locale==="AR"?ar:localStorage.locale==="FR"?fr:en
}
export const title=(key:string)=>labels[key]?.[["EN","FR","AR"].indexOf(localStorage.locale||"EN")]||key
export function Locale({change}){
 return <select aria-label="Language / Langue / اللغة" value={localStorage.locale||"EN"} onChange={e=>change(e.target.value)}>
 <option value="EN">EN</option><option value="FR">FR</option><option value="AR">العربية</option></select>
}
export const demos={network:"Computer Networks",python:"Introduction to Python",cloud:"Cloud Computing",sql:"Database Fundamentals"}

