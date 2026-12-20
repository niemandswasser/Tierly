import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read = file=>fs.readFileSync(file,'utf8')
const data = file=>fs.readFileSync('assets/'+file).toString('base64')
const portraits = Array.from({length:16}, (_,i)=>'data:image/webp;base64,'+data(i+'.webp'))
const css = read('style.css').replace('FONT_RU',data('tierly-ru.woff2')).replace('FONT_EN',data('tierly-en.woff2'))
const page = read('layout.html').replace('/*STYLES*/',()=>css).replace('/*APP*/',()=>read('app.js')).replace('/*LICENSE*/',()=>read('OFL.txt')).replace('/*PORTRAITS*/',()=>JSON.stringify(portraits))
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html', page)
