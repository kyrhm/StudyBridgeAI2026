import fs from "node:fs"
import path from "node:path"
import {createRequire} from "node:module"
import {execSync} from "node:child_process"
import {createHash} from "node:crypto"
const read=p=>fs.readFileSync(p,"utf8")
const files=fs.readdirSync("src",{recursive:true}).sort().filter(p=>/\.(tsx?|css)$/.test(p))
const hash=createHash("sha256")
for(const p of ["index.html",...files.map(x=>"src/"+x)]) hash.update(read(p))
const version=hash.digest("hex")
if(process.argv.includes("--check"))process.exit(fs.existsSync("dist/index.html")&&fs.existsSync("dist/version.txt")&&read("dist/version.txt")===version?0:1)
if(fs.existsSync("node_modules/vite/bin/vite.js")){
 execSync("npm run build:vite",{stdio:"inherit"})
}else{
 console.warn("Offline build: Babel TSX with prebundled dependencies. Type checking skipped.")
 const {babelTransform}=createRequire(import.meta.url)(process.env.SB_BABEL || "playwright/lib/transform/babelBundle.js")
 const dir="dist/assets/"
 if(!fs.existsSync(dir+"runtime.js"))throw Error("Run npm ci first")
 let code=String.raw`import {u,ze,e,te,Ne,Ee,Le,Re,De,Ae,Pe,R,Y,tt,rt,st,nt,at,fe,it,lt,ge,ve,ot,ct,dt,ht,ut,J,pt,mt,ke,xt} from "./runtime.js"
const modules={"react":u,"react/jsx-runtime":e,"react-dom/client":ze,"framer-motion":{motion:te},"recharts":{ResponsiveContainer:Ne,LineChart:Ee,XAxis:Le,YAxis:Re,CartesianGrid:De,Tooltip:Ae,Line:Pe},"button":{Button:R},"lucide-react":{ArrowRight:Y,BookOpen:tt,CalendarDays:rt,ChartNoAxesCombined:st,Check:nt,CheckCircle2:at,FileText:fe,FileUp:it,GraduationCap:lt,Languages:ge,Layers:ve,LayoutGrid:ot,ListChecks:ct,MessageCircle:dt,Moon:ht,Play:ut,ScanText:J,Sparkles:pt,Sun:mt,Target:ke,Trash2:xt}}
const factories={}, require=id=>{
 const key=id.startsWith(".")?id.split("/").pop():id
 if(!modules[key]){modules[key]={};factories[key](modules[key])}
 return modules[key]
}
`
 for(const f of files.filter(x=>/\.tsx?$/.test(x)&&!x.endsWith("button.tsx"))){
 const src=read("src/"+f).replace(/import "(?:@fontsource-variable\/[\w-]+|\.\/style.css)";/g,"").replace("import.meta.env.VITE_API_URL",'""')
 const out=babelTransform(src,f,false,[],[]).code.split("//# sourceMappingURL")[0]
 code+="\nfactories["+JSON.stringify(path.parse(f).name)+"]=function(exports){\n"+out+"\n}\n"
 }
 fs.writeFileSync(dir+"studio.js",code+'\nrequire("main")')
 fs.writeFileSync(dir+"studio.css",read(dir+"base.css")+read("src/style.css").replace(/@tailwind .*?;/g,""))
 fs.writeFileSync("dist/index.html",read("index.html").replace("/src/main.tsx","/assets/studio.js?v="+version).replace("<title>",'<link rel="stylesheet" href="/assets/studio.css?v='+version+'"><title>'))
}
fs.writeFileSync("dist/version.txt",version)

