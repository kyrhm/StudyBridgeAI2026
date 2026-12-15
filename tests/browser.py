import os,sys,subprocess,time,tempfile,socket
from pathlib import Path
os.environ["STUDY_TEST"]="1"
os.environ.setdefault("CHROMIUM","C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
os.chdir(Path(__file__).resolve().parents[1])
with socket.socket() as probe:
    probe.bind(("127.0.0.1",8765))
with tempfile.TemporaryDirectory() as tmp:
 os.environ["DATABASE_URL"]="sqlite:///"+tmp+"/test.db"
 p=subprocess.Popen([sys.executable,"-m","uvicorn","main:app","--host","127.0.0.1","--port","8765","--log-level","warning"],cwd="backend")
 try:
  for i in range(80):
   time.sleep(.25)
   if p.poll()!=None: raise RuntimeError("Server unavailable")
   with socket.socket() as sock:
    if sock.connect_ex(("127.0.0.1",8765))==0: break
  sys.exit(subprocess.call(["node","tests/visual.cjs"]))
 finally:
  p.terminate()
  p.wait()

