const {chromium}=require("playwright")
const fs=require("node:fs")
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true})
 try{
 fs.mkdirSync("screenshots",{recursive:true})
 for(const [width,height] of [[1366,768],[375,812],[390,844],[768,1024],[1440,900],[1920,1080]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:"reduce"})
 page.setDefaultTimeout(4500)
 const errors=[]
 page.on("pageerror",e=>{errors.push(e.message);console.log(e.message)})
 page.on("dialog",d=>d.accept())
 await page.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:8765/")?r.continue():r.abort())
 await page.goto("http://127.0.0.1:8765/")
 const button=name=>page.getByRole("button",{name,exact:true}).first().click()
 async function language(name){
 await page.locator("header .locale .select-trigger").first().click()
 await page.getByRole("option",{name:new RegExp(name)}).click()
 }
 async function nav(name){
 if(width<=900)await button("Menu")
 await page.locator("nav").getByRole("button",{name,exact:true}).click()
 }
 async function check(name){
 await page.waitForTimeout(330)
 await page.screenshot({path:"screenshots/"+name+"-"+width+".png",fullPage:true})
 if(errors.length||await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error(name+" "+width+" overflow or "+errors)
 }
 await page.locator("h1").waitFor()
 await check("landing")
 await button("Change theme")
 await page.locator(".dark").waitFor()
 await language("العربية")
 await page.locator('html[dir="rtl"]').waitFor()
 await check("arabic")
 await language("Français")
 await page.getByText("Fonctionnement",{exact:true}).last().waitFor()
 await language("English")
 await button("Change theme")
 await button("Explore Live Demo")
 await button("Create summary")
 await page.locator("blockquote").first().waitFor()
 await check("summary")
 if(width===1366){
 await nav("AI Tutor")
 await page.locator('[aria-label=Question]').fill("DNS ?")
 await button("Ask tutor")
 await page.locator(".bubble").waitFor()
 await nav("Flashcards")
 await button("Generate cards")
 await page.locator(".flash").click()
 await button("Good · 3 d")
 await page.getByText(/4 due/).waitFor()
 }
 await nav("Quiz Center")
 await button("Start quiz")
 for(let i=0;i<5;i++){
 await page.locator(".option").first().click()
 if(i<4)await button("Next →")
 }
 await button("Submit answers")
 await page.locator(".score").waitFor()
 await nav("Knowledge Gap Map")
 await page.locator(".nodes button").first().waitFor()
 await check("map")
 await nav("Study Planner")
 await page.locator('[name="exam"]').fill(new Date(Date.now()+86400000*3).toISOString().slice(0,10))
 await button("Create plan")
 await page.locator('input[type=checkbox]').first().check()
 await nav("Focus Mode")
 await button("Start / resume")
 await page.getByText("24:59").waitFor()
 await button("Pause")
 await button("Reset")
 await nav("Dashboard")
 await check("dashboard")
 await nav("Import course")
 await page.getByRole("tab",{name:"Paste text"}).click()
 await page.locator('[name=title]').fill("Offline notes")
 await page.locator('[name=text]').fill("StudyBridge local test")
 await button("Save notes")
 await page.getByText("StudyBridge local test",{exact:true}).waitFor()
 await page.close()
 console.log("PASS",width,height)
 }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

