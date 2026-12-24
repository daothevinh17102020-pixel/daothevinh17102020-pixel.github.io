// Run from any directory. Read-only, no external packages.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const cwd = fileURLToPath(new URL('../', import.meta.url))
const git = (...args) => execFileSync('git', args, {cwd, encoding:'utf8', maxBuffer:16 * 1024 * 1024})
const readDesign = () => readFileSync(new URL('../design.md', import.meta.url), 'utf8')
const check = (ok, message) => { if (!ok) throw new Error(message) }

function isUI(path) {
  if (/^(?:docs|references|tests|tools|archive|exports|node_modules|dist|out|coverage)\//i.test(path)) return false
  return /^(?:src|app|pages|components|content|public|assets|styles|locales|i18n|layouts)\//i.test(path)
    || /\.(?:html?|css|scss|sass|less|jsx?|tsx?|mjs|vue|svelte|astro|mdx|svg|woff2?|png|webp|avif|jpe?g)$/i.test(path)
}

function parseDoc(doc) {
  const version = doc.match(/^\*\*Phiên bản (\d+\.\d+\.\d+)\b/m)?.[1]
  check(version, 'Thiếu phiên bản đầu design.md')
  const blocks = doc.replace(/\r/g,'').split(/^## (?=D\d\d · )/m).slice(1)
  check(blocks.length === 10 && blocks.every((s,i)=>s.startsWith('D'+String(i+1).padStart(2,'0')+' · ')), 'Cần đủ D01–D10 đúng thứ tự')
  const rows = blocks[9].split('\n').filter(s=>/^\| UI-PF-\d+ \|/.test(s)).map(s=>s.split('|').slice(1,-1).map(c=>c.trim()))
  check(rows.length && rows.every(row=>row.length===6 && row.every(Boolean)), 'Thiếu trường lịch sử D10')
  check(new Set(rows.map(row=>row[0])).size===rows.length, 'Trùng mã UI-PF')
  check(rows.at(-1)[1]===version, 'Phiên bản D10 khác đầu tệp')
  return {version, rows, sections:blocks.slice(0,9).map(s=>s.replace(/\s+/g,''))}
}

function verify(oldDoc,newDoc,paths) {
  const after = parseDoc(newDoc)
  const changed = paths.filter(isUI)
  if (!changed.length) return 'Không có thay đổi trong phạm vi UI đã khai báo.'
  check(oldDoc, 'Thiếu design.md ở mốc gốc. Cần ghi nhận bản chuẩn trước đợt UI đầu tiên.')
  const before = parseDoc(oldDoc)
  const a=after.version.split('.').map(Number), b=before.version.split('.').map(Number)
  const n=a.findIndex((v,i)=>v!==b[i])
  check(n!==-1 && a[n]>b[n], 'Chưa tăng phiên bản thiết kế')
  check(after.rows.length>before.rows.length && before.rows.every((r,i)=>after.rows[i]?.[0]===r[0]), 'Phải giữ mã cũ và thêm dòng D10')
  check(after.sections.some((s,i)=>s!==before.sections[i]), 'Thiếu thay đổi thật trong D01–D09')
  return 'Đã kiểm tra cấu trúc tài liệu cho '+changed.length+' tệp UI. Cần review nội dung và ảnh.'
}

function selfTest() {
  const base = '**Phiên bản 1.0.0 · demo**\n'+Array.from({length:10},(_,i)=>'## D'+String(i+1).padStart(2,'0')+' · test\nabc\n').join('')+'| UI-PF-001 | 1.0.0 | date | D01 | reason | QA |\n'
  const bump = base.replace('1.0.0','1.0.1')+'| UI-PF-002 | 1.0.1 | date | D01 | change | QA |\n'
  const next = bump.replace('abc','def')
  const ui=['src/ui/Button.tsx']
  assert.doesNotThrow(()=>verify(base,next,ui))
  assert.doesNotThrow(()=>verify(base,base,['docs/qa.md']))
  assert.throws(()=>verify(base,base,ui),/tăng phiên/)
  assert.throws(()=>verify(base,bump,ui),/D01–D09/)
  assert.throws(()=>verify(base,bump.replace('abc','a  bc'),ui),/D01–D09/)
  assert.throws(()=>verify(base,next.replace('002','001'),ui),/Trùng mã/)
  assert.throws(()=>verify(null,next,ui),/mốc gốc/)
  assert.throws(()=>verify(base,next.replace('D07 ·','D08 ·'),ui),/đúng thứ tự/)
  assert.throws(()=>verify(base,next.replace('UI-PF-001','UI-PF-003'),ui),/giữ mã/)
  assert.ok(['public/cv.pdf','styles/global.css','src/content/vi.json','index.html','app/a/page.tsx'].every(isUI))
  parseDoc(readDesign())
  console.log('PASS 10 tình huống và cấu trúc design.md hiện tại.')
}

try {
  const input = process.argv[2]
  if(input==='--self-test') selfTest()
  else {
    const base = git('rev-parse','--verify','--end-of-options',(input || 'HEAD')+'^{commit}').trim()
    const prefix=git('rev-parse','--show-prefix').trim()
    const paths=[...new Set([...git('diff','--no-renames','--relative','--name-only','-z',base,'--','.').split('\0'),
      ...git('ls-files','--others','--exclude-standard','-z','--','.').split('\0')].filter(Boolean))]
    const oldDoc=git('ls-tree',base,'--','design.md').trim()?git('show',base+':'+prefix+'design.md'):null
    console.log(verify(oldDoc,readDesign(),paths))
  }
} catch(error) {
  console.error('FAIL',error.message)
  process.exitCode=1
}
