type Gift = { type: "gift", gift: string, giftCount: number, userName: string }
type ComboGifts = ({ count: number } | { totalCount: number }) & { type: 'giftCombo'; userName: string; giftName: string; fansMedal?: { level: number; name: string } }
type GiftBox = { type: 'giftBox', boxName: string, userName: string, fansMedal?: { level: number, name: string }, giftName: string, giftCount: number }
type Message = ({ type: "text", text: string } | { type: "img", url: string, name?: string })[]
type Danmu = { type: 'danmu', username: string, message: Message, fansMedal?: { level: number, name: string } }
type Jian = { type: 'captain', userName: string }
type SuperChat = { type: 'superChat', userName: string, price: number, message: string }

type data = { platform: string, data: Danmu | Jian | SuperChat | Gift | GiftBox | ComboGifts }

import config from './config.js'
const upper = document.getElementById('upperBox') as HTMLDivElement
const lower = document.getElementById('lowerBox') as HTMLDivElement
const sc = document.getElementById('sc') as HTMLDivElement
const url = config.url + config.damaku
const proxy = config.url + config.proxy + '?' + config.param + '='
const es = new EventSource(url)


const scElement = document.createElement('span')
sc.appendChild(scElement)
let timer: number

es.addEventListener('message', (e) => {
  if (!e.data) { return }
  const payload = JSON.parse(e.data) as data
  const data = payload.data
  const platform = payload.platform
  switch (data.type) {
    case 'superChat':
      if (timer) clearTimeout(timer)
      sc.className = 'scBox'
      scElement.innerHTML = ` 
          <div class="sc-name">
            <svg viewBox="0 0 3000 60">
              <text x="4" y="40" text-anchor="start" fill="black" stroke="white" stroke-width="5"
                paint-order="stroke fill">
                ${data.userName}
              </text>
            </svg>
          </div>
          <div class="price">
            <svg viewBox="0 0 3000 60">
              <text x="2996" y="40" text-anchor="end" fill="black" stroke="white" stroke-width="5" 
                paint-order="stroke fill">
                ${data.price}电池
              </text>
            </svg>
          </div>
          <div class="sc">${data.message}</div>`
      timer = setTimeout(() => {
        scElement.innerHTML = ''
        sc.className = ''
        timer = 0
      }, 5000)
      break
    case "gift":
      if (upper.children.length > 10) {
        upper.removeChild(upper.firstElementChild!)
      }
      upper.insertAdjacentHTML('beforeend', `
      <div style="font-size: 25px;">
        <div class="${platform}" style="background-color: bisque;">
          <span class="name">${data.userName}</span> 
          赠送${data.gift} x${data.giftCount}
        </div>
      </div>`)
      upper.scrollTo({ top: upper.scrollHeight, behavior: 'smooth' })
      break
    case "giftCombo":
      if (upper.children.length > 10) {
        upper.removeChild(upper.firstElementChild!)
      }
      const comboCount = 'count' in data ? data.count : data.totalCount
      upper.insertAdjacentHTML('beforeend', `
      <div style="font-size: 25px;">
        <div class="${platform}" style="background-color: bisque;">
          <span class="name">${data.userName}</span> 赠送
          <span>${data.giftName}</span> ${('count' in data ? '' : '共') + comboCount + '连击'}
        </div>
      </div>`)
      upper.scrollTo({ top: upper.scrollHeight, behavior: 'smooth' })
      break
    case "giftBox":
      if (upper.children.length > 10) {
        upper.removeChild(upper.firstElementChild!)
      }
      upper.insertAdjacentHTML('beforeend', `
      <div style="font-size: 25px;">
        <div class="${platform}" style="background-color: bisque;">
          <span class="name">${data.userName}</span> 赠送 
          <span>${data.boxName}</span> 爆出 
          <span>${data.giftName}</span> x${data.giftCount}
        </div>
      </div>`)
      upper.scrollTo({ top: upper.scrollHeight, behavior: 'smooth' })
      break
    case "captain":
      if (upper.children.length > 10) {
        upper.removeChild(upper.firstElementChild!)
      }
      upper.insertAdjacentHTML('beforeend', `
      <div style="font-size: 25px;">
        <div class="${platform}" style="background-color: bisque;">
          感谢<span class="name">${data.userName}</span>舰长登船！
        </div>
      </div>`)
      upper.scrollTo({ top: upper.scrollHeight, behavior: 'smooth' })
      break
    case "danmu":
      if (lower.children.length > 100) {
        lower.removeChild(lower.children[1] as Element)
      }
      const divContainr = document.createElement('div')
      divContainr.style.fontSize = '25px'
      divContainr.className = platform
      const uname = document.createElement('span')
      uname.className = 'name'
      uname.innerText = data.username + ' :  '
      divContainr.appendChild(uname)
      divContainr.style.backgroundColor = "bisque"
      data.message.forEach(item =>{
        const newE = document.createElement('span')
        if(item.type === 'text'){
          newE.innerText = item.text
        }else{
          const img = document.createElement('img')
          img.src = proxy + item.url
          img.style.width = '35px'
          img.alt = item.name??''
          img.crossOrigin = "anonymous";
          newE.appendChild(img)
        }
        divContainr.appendChild(newE)
      })
      lower.appendChild(divContainr)
      lower.scrollTo({ top: lower.scrollHeight, behavior: 'smooth' })
      break
  }
})

// 辅助函数：根据粉丝牌等级获取颜色
function getMedalColor(level: number): string {
  if (level < 5) return '9ebaff'
  if (level < 10) return 'aa9cff'
  if (level < 15) return 'ff8aaf'
  if (level < 20) return 'ff8ac3'
  if (level < 25) return 'ff7d9f'
  return 'ff6b82' // 25级以上
}