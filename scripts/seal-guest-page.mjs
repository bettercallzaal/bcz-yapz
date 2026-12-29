// Seals one guest's page and prints the link to send them.
//   node scripts/seal-guest-page.mjs <private json file, kept outside this repo>
// The words and the link stay in the private file; only scrambled text lands in content/guest-pages.
// Needs Node 22.18 or newer (it imports a .ts file).
import fs from 'node:fs'
import path from 'node:path'
import { randomInt } from 'node:crypto'
import { sealGuestPage } from '../src/lib/guest-seal.ts'

const repo = path.join(import.meta.dirname, '..')
const file = process.argv[2] && path.resolve(process.argv[2])
const fail = (msg) => { console.error(msg); process.exit(1) }
if (!file || !fs.existsSync(file)) fail('Usage: node scripts/seal-guest-page.mjs <private json file>')
if (!path.relative(repo, file).startsWith('..') && !path.isAbsolute(path.relative(repo, file))) fail('Keep the private file outside this public repo.')

const saved = JSON.parse(fs.readFileSync(file, 'utf8'))
const abc = 'abcdefghijklmnopqrstuvwxyz0123456789'
const id = saved.id ?? Array.from({ length: 10 }, () => abc[randomInt(abc.length)]).join('')
const { sealed, key } = await sealGuestPage({ name: saved.name, intro: saved.intro, topics: saved.topics }, saved.link?.split('#')[1])
fs.mkdirSync(path.join(repo, 'content/guest-pages'), { recursive: true })
fs.writeFileSync(path.join(repo, 'content/guest-pages', `${id}.json`), JSON.stringify({ sealed }) + '\n')
const link = `https://bczyapz.com/guest/${id}#${key}`
fs.writeFileSync(file, JSON.stringify({ ...saved, id, link }, null, 2) + '\n')
console.log(link)
