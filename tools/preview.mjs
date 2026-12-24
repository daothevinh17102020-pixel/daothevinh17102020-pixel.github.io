import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const root = new URL('../',import.meta.url)
const files = new Map([['/', ['docs/preview.html','text/html; charset=utf-8']]])
for (const name of ['latin','latin-ext','vietnamese']) {
  const font='open-sans-normal-'+name+'.woff2'
  files.set('/static/fonts/'+font,['../static/fonts/'+font,'font/woff2'])
}
let photo
try {
  photo=execFileSync('git',['show','ec6924ad9d5133f20c6198a1ac40ec98f92701c1:portfolio/portrait.jpg'],{cwd:fileURLToPath(root),stdio:['ignore','pipe','ignore']})
} catch {console.warn('Không có ảnh Git. Dùng chữ DTV.')}
const port=Number(process.env.PORTFOLIO_PREVIEW_PORT || 4178)
const server=createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-ancestors 'self'; object-src 'none'")
  if (req.headers.host!=='127.0.0.1:'+port) return res.writeHead(403).end()
  const url=req.url.split('?')[0]
  if(url==='/portrait.jpg' && photo) return res.writeHead(200,{'Content-Type':'image/jpeg'}).end(photo)
  if(!files.has(url)) return res.writeHead(404).end()
  try {
    const [file,type]=files.get(url)
    const body=readFileSync(new URL(file,root))
    res.writeHead(200,{'Content-Type':type}).end(body)
  }catch{res.writeHead(404).end()}
})
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
