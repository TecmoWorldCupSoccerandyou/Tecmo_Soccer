"""Create a portable single-file review copy of the current Pages build."""
import base64
from pathlib import Path

def read(name):
    return (Path("docs") / name).read_text(encoding="utf8")

def uri(name, mime):
    return "data:" + mime + ";base64," + base64.b64encode((Path("docs") / name).read_bytes()).decode()

app = read("app.js")
app = app[app.index("const { players:"):]
app = app[:app.index("const [page, id]")] + """
const route=new URL(location.hash.slice(1)||'./','https://example.org/');
const [page,id]=route.pathname.slice(1).split('/');
""" + app[app.index("const q ="):]
app = app.replace("location.search","route.search")
app = app.replace("assets/logo.svg",uri("assets/logo.svg","image/svg+xml"))
css = read("style.css").replace("assets/FB_IMG_1797479790224.jpg",uri("assets/FB_IMG_1797479790224.jpg","image/jpeg"))
code = read("stats.js").replace("export ","") + "\nconst db=" + read("data.json").replace("<",r"\u003c") + ";\n" + app
code += """
window.onhashchange=()=>location.reload()
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]')
 if(a&&!a.target){e.preventDefault();location.hash=a.getAttribute('href')}
})
document.addEventListener('submit',e=>{
 if(e.target.hasAttribute('action')){
  e.preventDefault()
  location.hash=e.target.getAttribute('action')+'?'+new URLSearchParams(new FormData(e.target))
 }
})
"""
Path("preview").mkdir(exist_ok=True)
Path("preview/Tecmo-Vietnam.html").write_text(
    '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tecmo Vietnam</title><style>'
    + css + '</style><body><header></header><main></main><footer></footer><script type="module">'
    + code + '</script></body></html>',encoding="utf8")
