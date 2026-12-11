<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  Sprout, Sun, Moon, CloudRain, Sparkles, Compass, Leaf,
  Heart, ShoppingBag, Package, Move, Coins, BookOpen, Lock, Pencil, Palette, Mail
} from 'lucide-vue-next'
import { useTasksStore } from '../stores/tasks'

type WeatherType = 'day' | 'sunset' | 'night' | 'rain'

type ItemType =
  | 'flowerpot' | 'bench' | 'lamp' | 'tree' | 'flowers'
  | 'fountain' | 'rock' | 'campfire' | 'scarecrow'
  | 'gazebo' | 'birdhouse' | 'pond' | 'mushroom'
  | 'arch' | 'swing' | 'hedge' | 'lantern'
  | 'windmill' | 'statue' | 'picnic'

interface CatalogItem {
  id: ItemType
  name: string
  description: string
  price: number
  icon: string
  colorable?: boolean
}

interface InventoryItem {
  itemId: ItemType
  quantity: number
}

interface Decoration {
  id: number
  itemId: ItemType
  x: number
  y: number
  color?: string
}

interface ColorShade {
  hex: string
  dark: string
  light: string
}

const tasksStore = useTasksStore()
const coins = computed(() => tasksStore.coins)

const STORAGE_KEY = 'lifeworld-world-v3'
const BALLOON_DAY_KEY = 'lifeworld-balloon-last-date'
const MAIL_DAY_KEY = 'lifeworld-mail-last-date'

const verses = [
  '“O Senhor é o meu pastor; de nada me faltará.” — Salmos 23:1',
  '“Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará.” — Salmos 37:5',
  '“Tudo posso naquele que me fortalece.” — Filipenses 4:13',
  '“A paz de Deus, que excede todo o entendimento, guardará o vosso coração.” — Filipenses 4:7',
  '“Lançando sobre ele toda a vossa ansiedade, porque ele tem cuidado de vós.” — 1 Pedro 5:7',
  '“O Senhor te abençoe e te guarde.” — Números 6:24',
  '“Agrada-te do Senhor, e ele satisfará os desejos do teu coração.” — Salmos 37:4',
  '“Porque eu bem sei os pensamentos que tenho a respeito de vocês, diz o Senhor; pensamentos de paz.” — Jeremias 29:11'
]

const dailyMotivationMessages = [
  'Pequenos passos constantes constroem grandes conquistas. Comece pelo que está ao seu alcance hoje.',
  'Você não precisa resolver a semana inteira agora; foque em dar um bom passo nesta hora.',
  'A consistência vale mais que a pressa. Cada esforço seu hoje prepara o terreno de amanhã.',
  'Respire fundo: até dias comuns podem guardar um progresso importante quando você segue em frente.',
  'Seu ritmo é válido. Cuide da energia, mantenha o foco no essencial e celebre o que já avançou.',
  'Desafios não anulam sua capacidade de crescer. Continue tentando com paciência e clareza.',
  'Hoje é uma boa oportunidade para organizar uma ideia, concluir uma tarefa e aliviar a mente.',
  'O que você cultiva com atenção hoje floresce no tempo certo. Siga firme no seu propósito.',
  'Não subestime o poder de recomeçar com calma. Um passo de cada vez já tira você do lugar.',
  'Mantenha a mente aberta e o coração leve: clareza aparece quando você avança sem se cobrar em excesso.',
  'Cada obstáculo superado deixa você mais preparado para o próximo ciclo. Confie no seu processo.',
  'Faça o seu melhor possível com o que você tem hoje — isso já é suficiente para seguir evoluindo.'
]

function normalizeHex(input: string | undefined, fallback: string): string {
  if (!input || typeof input !== 'string') return fallback
  const trimmed = input.trim()
  const match = /^#?([0-9a-fA-F]{6})$/.exec(trimmed)
  return match ? `#${match[1].toLowerCase()}` : fallback
}

function adjustChannel(channel: number, delta: number): number {
  return Math.max(0, Math.min(255, Math.round(channel + delta)))
}

function shadeHex(hexInput: string | undefined, fallback: string): ColorShade {
  const hex = normalizeHex(hexInput, fallback)
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)

  const toHex = (nr: number, ng: number, nb: number) =>
    `#${[nr, ng, nb].map(v => v.toString(16).padStart(2, '0')).join('')}`

  const dark = toHex(
    adjustChannel(r, -42),
    adjustChannel(g, -42),
    adjustChannel(b, -42)
  )
  const light = toHex(
    adjustChannel(r, 34),
    adjustChannel(g, 34),
    adjustChannel(b, 34)
  )

  return { hex, dark, light }
}

function getTodayKey(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function getDailySeed(dateKey: string): number {
  let hash = 2166136261
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function getTodayMotivationMessage(dateKey: string): string {
  const seed = getDailySeed(dateKey)
  const idx = seed % dailyMotivationMessages.length
  return dailyMotivationMessages[idx]
}

const catalog: CatalogItem[] = [
  { id: 'flowerpot', name: 'Vaso florido', description: 'Vaso com flores e cor livre.', price: 15, icon: '🌷', colorable: true },
  { id: 'rock', name: 'Pedra com musgo', description: 'Conjunto de pedras naturais do jardim.', price: 12, icon: '🪨' },
  { id: 'mushroom', name: 'Cogumelos mágicos', description: 'Trio de cogumelos com cor livre.', price: 20, icon: '🍄', colorable: true },
  { id: 'flowers', name: 'Canteiro florido', description: 'Flores com cor livre no gramado.', price: 25, icon: '🌼', colorable: true },
  { id: 'lantern', name: 'Lanterna de chão', description: 'Luz suave e acolhedora no gramado.', price: 28, icon: '🕯️' },
  { id: 'lamp', name: 'Poste clássico', description: 'Iluminação alta para as noites estreladas.', price: 30, icon: '🏮' },
  { id: 'bench', name: 'Banco de madeira', description: 'Banco com cor personalizável.', price: 35, icon: '🪑', colorable: true },
  { id: 'hedge', name: 'Cerca viva', description: 'Arbusto podado com pequenas flores.', price: 35, icon: '🌿' },
  { id: 'campfire', name: 'Fogueira', description: 'Lenha acesa para aquecer o refúgio.', price: 40, icon: '🔥' },
  { id: 'tree', name: 'Árvore florida', description: 'Árvore frondosa com flores rosadas.', price: 45, icon: '🌳' },
  { id: 'scarecrow', name: 'Espantalho', description: 'Um simpático guardião do jardim.', price: 50, icon: '🧸' },
  { id: 'birdhouse', name: 'Casinha de pássaros', description: 'Abrigo com cor de telhado livre.', price: 55, icon: '🐦', colorable: true },
  { id: 'picnic', name: 'Piquenique', description: 'Toalha com cor livre no gramado.', price: 60, icon: '🧺', colorable: true },
  { id: 'windmill', name: 'Catavento', description: 'Hélices que giram suavemente com a brisa.', price: 65, icon: '🌬️' },
  { id: 'statue', name: 'Estátua de pedra', description: 'Escultura clássica sobre pedestal.', price: 75, icon: '🗿' },
  { id: 'fountain', name: 'Fonte de pedra', description: 'Água cristalina em movimento contínuo.', price: 85, icon: '⛲' },
  { id: 'arch', name: 'Arco de flores', description: 'Flores do arco com cor livre.', price: 90, icon: '🌸', colorable: true },
  { id: 'pond', name: 'Lago de carpas', description: 'Pequeno lago com vitórias-régias.', price: 95, icon: '🪷' },
  { id: 'swing', name: 'Balanço de jardim', description: 'Assento com cor personalizável.', price: 100, icon: '🎠', colorable: true },
  { id: 'gazebo', name: 'Coreto de madeira', description: 'Cobertura com cor personalizável.', price: 110, icon: '🏡', colorable: true }
]

const slots = [
  { id: 1, x: 470, y: 185 }, { id: 2, x: 550, y: 205 }, { id: 3, x: 630, y: 225 },
  { id: 4, x: 710, y: 250 },
  { id: 5, x: 445, y: 245 }, { id: 6, x: 525, y: 265 }, { id: 7, x: 605, y: 285 },
  { id: 8, x: 685, y: 305 },
  { id: 9, x: 425, y: 310 }, { id: 10, x: 505, y: 330 }, { id: 11, x: 585, y: 350 },
  { id: 12, x: 665, y: 365 },
  { id: 13, x: 220, y: 375 }, { id: 14, x: 310, y: 375 }, { id: 15, x: 475, y: 390 },
  { id: 16, x: 555, y: 405 }, { id: 17, x: 635, y: 420 }, { id: 18, x: 720, y: 430 },
  { id: 19, x: 845, y: 410 },
  { id: 20, x: 200, y: 430 }, { id: 21, x: 375, y: 435 }, { id: 22, x: 455, y: 450 },
  { id: 23, x: 535, y: 465 }, { id: 24, x: 615, y: 480 }, { id: 25, x: 695, y: 485 },
  { id: 26, x: 785, y: 465 },
  { id: 27, x: 270, y: 500 }, { id: 28, x: 350, y: 510 }, { id: 29, x: 430, y: 520 },
  { id: 30, x: 510, y: 530 }, { id: 31, x: 590, y: 535 }, { id: 32, x: 670, y: 530 },
  { id: 33, x: 395, y: 570 }, { id: 34, x: 475, y: 585 }, { id: 35, x: 555, y: 590 },
  { id: 36, x: 630, y: 575 }
]

const savedWorld = (() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
})()

const validWeather: WeatherType[] = ['day', 'sunset', 'night', 'rain']
const validItemIds = catalog.map(item => item.id)

const initialDecorations: Decoration[] = Array.isArray(savedWorld?.decorations)
  ? savedWorld.decorations.filter((item: any): item is Decoration =>
      item &&
      Number.isFinite(item.id) &&
      validItemIds.includes(item.itemId) &&
      Number.isFinite(item.x) &&
      Number.isFinite(item.y)
    ).map((item: any) => ({
      id: item.id,
      itemId: item.itemId,
      x: item.x,
      y: item.y,
      color: typeof item.color === 'string' ? normalizeHex(item.color, '#e87a64') : undefined
    }))
  : []

const defaultInventory: InventoryItem[] = [
  { itemId: 'flowerpot', quantity: 2 },
  { itemId: 'flowers', quantity: 2 }
]

const initialInventory: InventoryItem[] = Array.isArray(savedWorld?.inventory)
  ? savedWorld.inventory.filter((item: any) =>
      item &&
      validItemIds.includes(item.itemId) &&
      Number.isFinite(item.quantity) &&
      item.quantity > 0
    ).map((item: any) => ({
      itemId: item.itemId,
      quantity: Math.floor(item.quantity)
    }))
  : defaultInventory

const lastBalloonDate = ref<string | null>(
  (() => {
    try {
      return localStorage.getItem(BALLOON_DAY_KEY)
    } catch {
      return null
    }
  })()
)

const lastMailDate = ref<string | null>(
  (() => {
    try {
      return localStorage.getItem(MAIL_DAY_KEY)
    } catch {
      return null
    }
  })()
)

const balloonAvailableToday = computed(() => lastBalloonDate.value !== getTodayKey())
const mailUnreadToday = computed(() => lastMailDate.value !== getTodayKey())
const todayMotivation = computed(() => getTodayMotivationMessage(getTodayKey()))

const currentWeather = ref<WeatherType>(
  validWeather.includes(savedWorld?.weather) ? savedWorld.weather : 'day'
)

const islandName = ref(
  typeof savedWorld?.name === 'string' && savedWorld.name.trim()
    ? savedWorld.name
    : 'Meu Refúgio'
)
const isEditingName = ref(false)

const houseWallHex = ref<string>(normalizeHex(savedWorld?.houseWallHex, '#fff7e4'))
const houseRoofHex = ref<string>(normalizeHex(savedWorld?.houseRoofHex, '#e66a53'))
const showHouseColors = ref(false)

const decorations = ref<Decoration[]>(initialDecorations)
const inventory = ref<InventoryItem[]>(initialInventory)

const activeTab = ref<'inventory' | 'shop'>('inventory')
const selectedItemId = ref<ItemType | null>(null)
const selectedDecorationId = ref<number | null>(null)
const wateredFlowers = ref(false)
const activeDialogue = ref(
  mailUnreadToday.value
    ? 'Chegou uma mensagem de motivação de hoje na caixa de correio! Toque nela para ler.'
    : `Correio de hoje: ${todayMotivation.value}`
)

const shakenTrees = ref<Record<string, boolean>>({})

const weatherConfig: Record<WeatherType, {
  label: string
  skyTop: string
  skyMid: string
  skyBottom: string
  cloudColor: string
  sunColor: string
  windowFill: string
  ambientLight: boolean
}> = {
  day: {
    label: 'Dia radiante',
    skyTop: '#65b9ec',
    skyMid: '#b6e6f8',
    skyBottom: '#edf5d5',
    cloudColor: '#ffffff',
    sunColor: '#fff494',
    windowFill: '#77d4e8',
    ambientLight: false
  },
  sunset: {
    label: 'Pôr do sol',
    skyTop: '#e98576',
    skyMid: '#ffc28c',
    skyBottom: '#ffe9b2',
    cloudColor: '#ffe8d6',
    sunColor: '#ffdf7d',
    windowFill: '#ffd166',
    ambientLight: true
  },
  night: {
    label: 'Noite estrelada',
    skyTop: '#152440',
    skyMid: '#344f78',
    skyBottom: '#8292a7',
    cloudColor: '#9aa9c1',
    sunColor: '#f4f8ff',
    windowFill: '#ffe066',
    ambientLight: true
  },
  rain: {
    label: 'Chuva fresca',
    skyTop: '#718da4',
    skyMid: '#a5c4d2',
    skyBottom: '#d5e7de',
    cloudColor: '#e3edf2',
    sunColor: '#eef5f8',
    windowFill: '#ffe58f',
    ambientLight: false
  }
}

const theme = computed(() => weatherConfig[currentWeather.value])

const activeWallShade = computed(() => shadeHex(houseWallHex.value, '#fff7e4'))
const activeRoofShade = computed(() => shadeHex(houseRoofHex.value, '#e66a53'))

function getDecorationShade(hex: string | undefined, fallbackHex: string): ColorShade {
  return shadeHex(hex, fallbackHex)
}

const inventoryWithDetails = computed(() =>
  inventory.value
    .filter(item => item.quantity > 0)
    .map(item => ({
      ...item,
      details: catalog.find(product => product.id === item.itemId)!
    }))
)

const selectedDecoration = computed(() =>
  decorations.value.find(item => item.id === selectedDecorationId.value) ?? null
)

const selectedCatalogItem = computed(() =>
  selectedDecoration.value
    ? catalog.find(item => item.id === selectedDecoration.value?.itemId) ?? null
    : null
)

const placedCount = computed(() => decorations.value.length)
const progress = computed(() => Math.min(100, Math.round((placedCount.value / slots.length) * 100)))

const orderedDecorations = computed(() =>
  [...decorations.value].sort((a, b) => a.y - b.y)
)

function saveWorld() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      weather: currentWeather.value,
      name: islandName.value,
      houseWallHex: houseWallHex.value,
      houseRoofHex: houseRoofHex.value,
      decorations: decorations.value,
      inventory: inventory.value
    }))
  } catch {
    // O mundo continua funcionando mesmo se o armazenamento falhar.
  }
}

watch([currentWeather, islandName, houseWallHex, houseRoofHex, decorations, inventory], saveWorld, { deep: true })

function finishEditingName() {
  if (!islandName.value.trim()) {
    islandName.value = 'Meu Refúgio'
  }
  isEditingName.value = false
}

function onHouseWallInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  houseWallHex.value = normalizeHex(value, '#fff7e4')
  activeDialogue.value = `Cor das paredes atualizada para ${houseWallHex.value.toUpperCase()}.`
}

function onHouseRoofInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  houseRoofHex.value = normalizeHex(value, '#e66a53')
  activeDialogue.value = `Cor do telhado atualizada para ${houseRoofHex.value.toUpperCase()}.`
}

function onDecorationColorInput(event: Event) {
  if (!selectedDecoration.value) return
  const value = (event.target as HTMLInputElement).value
  const normalized = normalizeHex(value, '#e87a64')
  selectedDecoration.value.color = normalized
  const name = selectedCatalogItem.value?.name ?? 'Decoração'
  activeDialogue.value = `${name} agora está com a cor ${normalized.toUpperCase()}.`
}

function cycleWeather() {
  const order: WeatherType[] = ['day', 'sunset', 'night', 'rain']
  const next = (order.indexOf(currentWeather.value) + 1) % order.length
  currentWeather.value = order[next]

  const messages: Record<WeatherType, string> = {
    day: 'O sol voltou! Um dia perfeito para cuidar do jardim.',
    sunset: 'A luz dourada do fim da tarde deixou tudo mais aconchegante.',
    night: 'As estrelas apareceram. As luzes do refúgio estão brilhando.',
    rain: 'Uma chuvinha fresca para deixar o gramado verdinho.'
  }

  activeDialogue.value = messages[currentWeather.value]
}

function buyItem(item: CatalogItem) {
  if (coins.value < item.price) {
    activeDialogue.value = `Você precisa de mais moedas para comprar ${item.name}.`
    return
  }

  tasksStore.coins -= item.price

  const existing = inventory.value.find(entry => entry.itemId === item.id)
  if (existing) {
    existing.quantity++
  } else {
    inventory.value.push({ itemId: item.id, quantity: 1 })
  }

  activeTab.value = 'inventory'
  activeDialogue.value = `${item.name} chegou ao seu inventário! Escolha um espaço no jardim.`
}

function selectInventoryItem(itemId: ItemType) {
  const item = inventory.value.find(entry => entry.itemId === itemId)
  if (!item || item.quantity <= 0) return

  selectedDecorationId.value = null
  selectedItemId.value = itemId

  const details = catalog.find(entry => entry.id === itemId)
  activeDialogue.value = `${details?.name} selecionado. Toque em um espaço livre para posicionar.`
}

function selectDecoration(id: number) {
  if (selectedItemId.value) return

  selectedDecorationId.value = id
  const decoration = decorations.value.find(item => item.id === id)
  if (!decoration) return

  const details = catalog.find(item => item.id === decoration.itemId)
  activeDialogue.value = details?.colorable
    ? `${details.name} selecionado. Escolha qualquer cor no seletor, mova ou guarde.`
    : `${details?.name} selecionado. Toque em outro espaço para mover ou guarde no inventário.`
}

function isSlotOccupied(slot: { x: number; y: number }): boolean {
  return decorations.value.some(item => Math.abs(item.x - slot.x) < 10 && Math.abs(item.y - slot.y) < 10)
}

function placeAtSlot(slot: { id: number; x: number; y: number }) {
  if (isSlotOccupied(slot)) return

  if (selectedItemId.value) {
    const inventoryItem = inventory.value.find(item => item.itemId === selectedItemId.value)
    if (!inventoryItem || inventoryItem.quantity <= 0) return

    inventoryItem.quantity--

    decorations.value.push({
      id: Date.now() + Math.floor(Math.random() * 10000),
      itemId: selectedItemId.value,
      x: slot.x,
      y: slot.y
    })

    const details = catalog.find(item => item.id === selectedItemId.value)
    activeDialogue.value = `${details?.name} foi colocado no jardim!`
    selectedItemId.value = null
    return
  }

  if (selectedDecorationId.value) {
    const decoration = decorations.value.find(item => item.id === selectedDecorationId.value)
    if (!decoration) return

    decoration.x = slot.x
    decoration.y = slot.y
    activeDialogue.value = 'Decoração movida para um novo cantinho!'
    selectedDecorationId.value = null
  }
}

function storeDecoration() {
  if (!selectedDecoration.value) return

  const itemId = selectedDecoration.value.itemId
  const existing = inventory.value.find(item => item.itemId === itemId)

  if (existing) {
    existing.quantity++
  } else {
    inventory.value.push({ itemId, quantity: 1 })
  }

  decorations.value = decorations.value.filter(item => item.id !== selectedDecorationId.value)
  selectedDecorationId.value = null
  activeDialogue.value = 'Objeto guardado no inventário.'
}

function cancelSelection() {
  selectedItemId.value = null
  selectedDecorationId.value = null
  activeDialogue.value = 'Seleção cancelada. Continue decorando seu refúgio!'
}

function shakeTree(id: string) {
  shakenTrees.value[id] = true
  activeDialogue.value = 'As folhas balançaram com a brisa suave do jardim!'
  setTimeout(() => {
    shakenTrees.value[id] = false
  }, 550)
}

function waterGarden() {
  wateredFlowers.value = !wateredFlowers.value
  activeDialogue.value = wateredFlowers.value
    ? 'As flores receberam uma boa regada e estão radiantes!'
    : 'O jardim está pronto para a próxima regada.'
}

function popBalloon() {
  if (!balloonAvailableToday.value) {
    activeDialogue.value = 'O balão de hoje já foi recebido. Amanhã haverá uma nova mensagem!'
    return
  }

  const today = getTodayKey()
  lastBalloonDate.value = today

  try {
    localStorage.setItem(BALLOON_DAY_KEY, today)
  } catch {
    // Sem armazenamento, a mensagem ainda aparece nesta sessão.
  }

  const dayNumber = Number(today.replace(/-/g, ''))
  const verse = verses[dayNumber % verses.length]
  activeDialogue.value = `Mensagem de hoje: ${verse}`
}

function knockDoor() {
  activeDialogue.value = 'Bem-vindo ao seu refúgio! A casa está sempre pronta para te acolher.'
}

function inspectMailbox() {
  const today = getTodayKey()
  lastMailDate.value = today

  try {
    localStorage.setItem(MAIL_DAY_KEY, today)
  } catch {
    // Ignora falha de armazenamento.
  }

  activeDialogue.value = `Correio de hoje (${today}): ${todayMotivation.value}`
}

function inspectPond() {
  activeDialogue.value = 'As águas do lago estão calmas e refletem o céu do seu refúgio.'
}
</script>

<template>
  <div class="world-page">
    <header class="world-header">
      <div class="world-heading">
        <div class="heading-icon"><Leaf :size="21" /></div>
        <div>
          <span class="eyebrow">SEU ESPAÇO, SEU RITMO</span>
          <div class="title-row">
            <input
              v-if="isEditingName"
              v-model="islandName"
              class="island-name-input"
              maxlength="28"
              autofocus
              @blur="finishEditingName"
              @keyup.enter="finishEditingName"
            />
            <h1 v-else @click="isEditingName = true" title="Clique para renomear">
              {{ islandName }}
              <Pencil :size="14" class="edit-icon" />
            </h1>
          </div>
          <p>Um lugar para cultivar ideias, tranquilidade e criatividade.</p>
        </div>
      </div>

      <div class="header-info">
        <div class="coin-pill">
          <Coins :size="17" />
          <strong>{{ coins }}</strong>
          <span>moedas</span>
        </div>
        <div class="level-pill">
          <Sprout :size="16" />
          <span>Nível 1</span>
        </div>
      </div>
    </header>

    <main class="world-layout">
      <section class="scene-card">
        <div class="scene-toolbar">
          <div class="scene-label">
            <Compass :size="16" />
            <span>Seu mundo particular</span>
          </div>

          <div class="toolbar-actions">
            <button
              class="paint-button"
              :class="{ open: showHouseColors }"
              type="button"
              @click="showHouseColors = !showHouseColors"
            >
              <Palette :size="15" />
              Cores da casa
            </button>

            <button class="weather-button" type="button" @click="cycleWeather">
              <Sun v-if="currentWeather === 'day' || currentWeather === 'sunset'" :size="16" />
              <Moon v-else-if="currentWeather === 'night'" :size="16" />
              <CloudRain v-else :size="16" />
              {{ theme.label }}
            </button>
          </div>
        </div>

        <div v-if="showHouseColors" class="house-palette-bar">
          <label class="color-picker-control">
            <span>Cor da casa</span>
            <input
              type="color"
              :value="houseWallHex"
              aria-label="Escolher qualquer cor para a casa"
              @input="onHouseWallInput"
            />
            <code>{{ houseWallHex.toUpperCase() }}</code>
          </label>

          <label class="color-picker-control">
            <span>Cor do telhado</span>
            <input
              type="color"
              :value="houseRoofHex"
              aria-label="Escolher qualquer cor para o telhado"
              @input="onHouseRoofInput"
            />
            <code>{{ houseRoofHex.toUpperCase() }}</code>
          </label>
        </div>

        <div
          class="scene-viewport"
          :style="{ background: `linear-gradient(180deg, ${theme.skyTop} 0%, ${theme.skyMid} 54%, ${theme.skyBottom} 100%)` }"
        >
          <div class="sun-glow" :class="{ moon: currentWeather === 'night' }" :style="{ background: theme.sunColor }"></div>
          <div class="cloud cloud-one" :style="{ background: theme.cloudColor }"></div>
          <div class="cloud cloud-two" :style="{ background: theme.cloudColor }"></div>

          <div v-if="currentWeather === 'night'" class="stars">
            <span>✦</span><span>✧</span><span>★</span><span>✦</span><span>✧</span><span>✦</span>
          </div>

          <div v-if="currentWeather === 'rain'" class="rain-layer">
            <i v-for="n in 24" :key="n" :style="{ left: `${n * 4.1}%`, animationDelay: `${(n % 5) * .2}s` }"></i>
          </div>

          <svg
            class="island-svg"
            viewBox="0 0 1040 740"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Jardim isométrico amplo com casa, lago e espaços organizados para decoração"
          >
            <defs>
              <linearGradient id="grass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#c8f494"/>
                <stop offset="45%" stop-color="#92da60"/>
                <stop offset="100%" stop-color="#5bb03d"/>
              </linearGradient>
              <linearGradient id="grassInner" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#dffba8" stop-opacity=".35"/>
                <stop offset="100%" stop-color="#69bc44" stop-opacity="0"/>
              </linearGradient>
              <linearGradient id="earthLeft" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#d8a36f"/>
                <stop offset="55%" stop-color="#b47b4e"/>
                <stop offset="100%" stop-color="#8b5835"/>
              </linearGradient>
              <linearGradient id="earthRight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ba8354"/>
                <stop offset="55%" stop-color="#96613a"/>
                <stop offset="100%" stop-color="#6d4327"/>
              </linearGradient>
              <linearGradient id="pathStone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#fff9ec"/>
                <stop offset="100%" stop-color="#d6c3a1"/>
              </linearGradient>
              <filter id="softShadow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="15"/>
              </filter>
              <filter id="smallShadow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="5"/>
              </filter>
            </defs>

            <!-- Sombra e base geológica da ilha -->
            <ellipse cx="520" cy="672" rx="465" ry="58" fill="#244b38" opacity=".26" filter="url(#softShadow)"/>

            <path d="M30 350 L520 620 L520 694 L30 424Z" fill="url(#earthLeft)"/>
            <path d="M520 620 L1010 350 L1010 424 L520 694Z" fill="url(#earthRight)"/>

            <path d="M30 400 L520 670 L520 694 L30 424Z" fill="#77482a" opacity=".45"/>
            <path d="M520 670 L1010 400 L1010 424 L520 694Z" fill="#59331c" opacity=".45"/>

            <g fill="#7d5032" opacity=".42">
              <ellipse cx="140" cy="445" rx="14" ry="7" transform="rotate(28 140 445)"/>
              <ellipse cx="265" cy="515" rx="18" ry="8" transform="rotate(28 265 515)"/>
              <ellipse cx="410" cy="595" rx="15" ry="7" transform="rotate(28 410 595)"/>
              <ellipse cx="620" cy="605" rx="16" ry="7" transform="rotate(-28 620 605)"/>
              <ellipse cx="775" cy="520" rx="19" ry="8" transform="rotate(-28 775 520)"/>
              <ellipse cx="905" cy="445" rx="13" ry="6" transform="rotate(-28 905 445)"/>
            </g>

            <path d="M30 350 L520 620 L520 640 L30 370Z" fill="#68b744"/>
            <path d="M520 620 L1010 350 L1010 370 L520 640Z" fill="#4d9c35"/>

            <!-- Superfície do gramado -->
            <path d="M520 75 L1010 350 L520 620 L30 350Z" fill="url(#grass)" stroke="#5cac39" stroke-width="4" stroke-linejoin="round"/>
            <path d="M520 96 L972 350 L520 600 L68 350Z" fill="url(#grassInner)"/>
            <path d="M520 105 L950 350 L520 590 L90 350Z" fill="none" stroke="#f5ffe6" stroke-width="2" opacity=".2"/>

            <g fill="#4d9e30" opacity=".25">
              <path d="M120 355l8 11h-16z"/><path d="M180 415l8 11h-16z"/>
              <path d="M295 485l8 11h-16z"/><path d="M845 455l8 11h-16z"/>
              <path d="M905 390l8 11h-16z"/><path d="M720 555l8 11h-16z"/>
              <path d="M515 605l8 11h-16z"/><path d="M340 545l8 11h-16z"/>
            </g>

            <g class="wildflowers">
              <g transform="translate(115 375)">
                <circle r="3.5" fill="#fff0a6"/><circle cx="-4.5" cy="0" r="3" fill="#fff"/>
                <circle cx="4.5" cy="0" r="3" fill="#fff"/><circle cy="-4.5" r="3" fill="#fff"/>
              </g>
              <g transform="translate(915 415)">
                <circle r="3.5" fill="#ffe28a"/><circle cx="-4.5" cy="0" r="3" fill="#ffb3c6"/>
                <circle cx="4.5" cy="0" r="3" fill="#ffb3c6"/><circle cy="-4.5" r="3" fill="#ffb3c6"/>
              </g>
              <g transform="translate(730 565)">
                <circle r="3.5" fill="#ffe28a"/><circle cx="-4.5" cy="0" r="3" fill="#fff"/>
                <circle cx="4.5" cy="0" r="3" fill="#fff"/><circle cy="-4.5" r="3" fill="#fff"/>
              </g>
              <g transform="translate(310 545)">
                <circle r="3.5" fill="#ffe28a"/><circle cx="-4.5" cy="0" r="3" fill="#d8b4fe"/>
                <circle cx="4.5" cy="0" r="3" fill="#d8b4fe"/><circle cy="-4.5" r="3" fill="#d8b4fe"/>
              </g>
            </g>

            <!-- Cerca de madeira no topo da ilha -->
            <g stroke="#8e5b37" stroke-width="6.5" stroke-linecap="round" fill="none">
              <path d="M375 162v24 M410 143v24 M445 124v24 M480 105v24 M520 88v24"/>
              <path d="M560 105v24 M595 124v24 M630 143v24 M665 162v24"/>
            </g>
            <g stroke="#e0b582" stroke-width="4.5" stroke-linecap="round" fill="none">
              <path d="M373 170L520 96L667 170"/>
              <path d="M373 182L520 108L667 182"/>
            </g>

            <!-- Árvore esquerda -->
            <g class="tree-interactive sway-gentle" :class="{ shaking: shakenTrees.left }" @click="shakeTree('left')">
              <ellipse cx="118" cy="358" rx="42" ry="12" fill="#315d28" opacity=".22"/>
              <path d="M111 294h15l4 64h-23z" fill="#8c5836" stroke="#704326" stroke-width="2"/>
              <path d="M115 320L95 302 M123 317L140 297" stroke="#8c5836" stroke-width="6.5" stroke-linecap="round"/>
              <circle cx="95" cy="280" r="28" fill="#56a83a"/>
              <circle cx="139" cy="280" r="28" fill="#4b9832"/>
              <circle cx="118" cy="250" r="35" fill="#75ce4d"/>
              <circle cx="95" cy="274" r="21" fill="#6bc247"/>
              <circle cx="139" cy="274" r="21" fill="#60b53e"/>
              <circle cx="96" cy="279" r="4.5" fill="#ffb0c3"/>
              <circle cx="139" cy="279" r="4.5" fill="#ffb0c3"/>
              <circle cx="118" cy="250" r="4.5" fill="#ffb0c3"/>
            </g>

            <!-- Árvore direita -->
            <g class="tree-interactive sway-gentle" :class="{ shaking: shakenTrees.right }" @click="shakeTree('right')">
              <ellipse cx="912" cy="355" rx="42" ry="12" fill="#315d28" opacity=".22"/>
              <path d="M905 294h15l4 61h-23z" fill="#8c5836" stroke="#704326" stroke-width="2"/>
              <path d="M909 320L889 302 M917 317L934 297" stroke="#8c5836" stroke-width="6.5" stroke-linecap="round"/>
              <circle cx="889" cy="280" r="28" fill="#56a83a"/>
              <circle cx="933" cy="280" r="28" fill="#4b9832"/>
              <circle cx="911" cy="250" r="35" fill="#75ce4d"/>
              <circle cx="889" cy="274" r="21" fill="#6bc247"/>
              <circle cx="933" cy="274" r="21" fill="#60b53e"/>
              <circle cx="889" cy="279" r="4.5" fill="#ffb0c3"/>
              <circle cx="933" cy="279" r="4.5" fill="#ffb0c3"/>
              <circle cx="911" cy="250" r="4.5" fill="#ffb0c3"/>
            </g>

            <!-- Caminho de pedras -->
            <g fill="url(#pathStone)" stroke="#d3be97" stroke-width="2">
              <ellipse cx="295" cy="306" rx="14" ry="7.5" transform="rotate(18 295 306)"/>
              <ellipse cx="322" cy="322" rx="15" ry="8" transform="rotate(-12 322 322)"/>
              <ellipse cx="350" cy="336" rx="14" ry="7.5" transform="rotate(10 350 336)"/>
              <ellipse cx="378" cy="348" rx="14" ry="7.5" transform="rotate(-8 378 348)"/>
            </g>

            <!-- Casa no canto superior esquerdo (cor livre para paredes e telhado) -->
            <ellipse cx="265" cy="272" rx="116" ry="33" fill="#345e2c" opacity=".24" filter="url(#smallShadow)"/>

            <g class="house-interactive" transform="translate(-105 -25)" @click="knockDoor">
              <path
                d="M295 202L388 252V340L295 290Z"
                :fill="activeWallShade.hex"
                :stroke="activeWallShade.dark"
                stroke-width="2.5"
              />
              <path
                d="M388 252L481 202V290L388 340Z"
                :fill="activeWallShade.dark"
                :stroke="activeWallShade.dark"
                stroke-width="2.5"
                fill-opacity=".55"
              />

              <path d="M328 313L365 333L372 329L335 309Z" fill="#d9c4a3"/>
              <path d="M332 310V270Q347 259 362 286V326Z" fill="#a35e3e" stroke="#fff9eb" stroke-width="3.5"/>
              <circle cx="357" cy="305" r="2.6" fill="#ffd43b"/>

              <path d="M305 228L326 240V270L305 258Z" :fill="theme.windowFill" stroke="#fff9eb" stroke-width="3.5"/>
              <path d="M315.5 234v30 M305 243l21 12" stroke="#fff9eb" stroke-width="1.8"/>
              <path d="M302 258L329 273" :stroke="activeWallShade.dark" stroke-width="3" stroke-linecap="round"/>

              <path d="M418 258L452 239V272L418 291Z" :fill="theme.windowFill" stroke="#fff4de" stroke-width="3.5"/>
              <path d="M435 248.5v33 M418 275l34-19" stroke="#fff4de" stroke-width="1.8"/>
              <path d="M415 292L455 270" :stroke="activeWallShade.dark" stroke-width="3" stroke-linecap="round"/>

              <path
                d="M268 202L388 118V252L295 202Z"
                :fill="activeRoofShade.hex"
                :stroke="activeRoofShade.dark"
                stroke-width="3"
              />
              <path
                d="M388 118L508 202H481L388 252Z"
                :fill="activeRoofShade.dark"
                :stroke="activeRoofShade.dark"
                stroke-width="3"
              />

              <path d="M426 162V128L448 116V173Z" :fill="activeRoofShade.hex" :stroke="activeRoofShade.dark" stroke-width="2"/>
              <path d="M448 116L466 126V183L448 173Z" :fill="activeRoofShade.dark" :stroke="activeRoofShade.dark" stroke-width="2"/>
              <path d="M422 128L448 113L470 125L444 140Z" :fill="activeRoofShade.light" :stroke="activeRoofShade.dark" stroke-width="2"/>
              <circle class="smoke smoke-one" cx="448" cy="99" r="6.5" fill="#fff" opacity=".85"/>
              <circle class="smoke smoke-two" cx="457" cy="80" r="8.5" fill="#fff" opacity=".6"/>

              <path d="M285 205L388 148L492 205" fill="none" :stroke="activeRoofShade.light" stroke-width="5" opacity=".65"/>
              <path d="M295 290L388 340L481 290" fill="none" :stroke="activeWallShade.dark" stroke-width="2"/>
            </g>

            <!-- Arbustos junto à casa -->
            <g>
              <circle cx="172" cy="310" r="14" fill="#52a336"/>
              <circle cx="188" cy="316" r="12" fill="#6ec44d"/>
              <circle cx="204" cy="310" r="11" fill="#4b9832"/>
              <circle cx="386" cy="285" r="12" fill="#52a336"/>
              <circle cx="399" cy="278" r="14" fill="#6ec44d"/>
            </g>

            <!-- Caixa de correio diária de motivação -->
            <g class="mailbox" transform="translate(416 286)" @click="inspectMailbox">
              <rect x="-2.2" y="0" width="4.4" height="18" rx="2" fill="#8c5836"/>
              <rect x="-10" y="-11" width="20" height="13" rx="5.5" fill="#ff6970" stroke="#fff9eb" stroke-width="1.8"/>
              <path d="M6 -11V-17.5L11 -15L6 -12.5" fill="#ffd43b"/>
              <circle v-if="mailUnreadToday" cx="10" cy="-14" r="4.5" fill="#ff922b" stroke="#fff" stroke-width="1.5"/>
            </g>

            <!-- Canteiro fixo -->
            <g @click="waterGarden" class="flower-bed sway-gentle">
              <ellipse cx="268" cy="445" rx="48" ry="14" fill="#4f9d31" opacity=".36"/>
              <g v-for="(color, index) in ['#ff6b8b', '#ffffff', '#b197fc', '#ffcf69']" :key="index" :transform="`translate(${232 + index * 24} ${435 + (index % 2 ? 9 : 0)})`">
                <line x1="0" y1="0" x2="0" y2="14" stroke="#3f8522" stroke-width="2.4"/>
                <circle cy="-4.2" r="4.2" :fill="color"/>
                <circle cx="-4.2" cy="0" r="4.2" :fill="color"/>
                <circle cx="4.2" cy="0" r="4.2" :fill="color"/>
                <circle cy="4.2" r="4.2" :fill="color"/>
                <circle r="3" fill="#ffe066"/>
              </g>
              <g v-if="wateredFlowers" fill="#4dabf7">
                <circle cx="238" cy="422" r="2.8"/>
                <circle cx="268" cy="432" r="2.8"/>
                <circle cx="298" cy="422" r="2.8"/>
              </g>
            </g>

            <!-- Lago natural fixo à direita -->
            <g class="pond-decoration" @click="inspectPond">
              <ellipse cx="785" cy="348" rx="54" ry="24" fill="#477c42" opacity=".2"/>
              <ellipse cx="785" cy="342" rx="48" ry="20" fill="#76c6d4" stroke="#e4f4d1" stroke-width="4"/>
              <ellipse cx="785" cy="339" rx="35" ry="13" fill="#a5e4e7" opacity=".78"/>
              <path d="M760 341q11 -7 22 0t24 0" fill="none" stroke="#fff" stroke-width="2" opacity=".68"/>
              <circle cx="803" cy="336" r="4.5" fill="#fff" opacity=".75"/>
              <ellipse cx="766" cy="334" rx="9" ry="4.5" fill="#6ab04c"/>
              <circle cx="766" cy="332" r="3.5" fill="#ff9ebb"/>
              <ellipse cx="826" cy="352" rx="6" ry="3.5" fill="#b6b8ae"/>
              <ellipse cx="744" cy="354" rx="5" ry="3" fill="#a2a69c"/>
            </g>

            <!-- Decorações colocadas pelo usuário -->
            <g
              v-for="(decoration, index) in orderedDecorations"
              :key="decoration.id"
              class="placed-decoration"
              :class="[
                `object-${decoration.itemId}`,
                { selected: selectedDecorationId === decoration.id }
              ]"
              :style="{ '--delay': `${(index % 7) * -0.35}s` }"
              :transform="`translate(${decoration.x} ${decoration.y})`"
              @click.stop="selectDecoration(decoration.id)"
            >
              <ellipse cx="0" cy="4" rx="24" ry="9.5" fill="#2c5026" opacity=".24"/>

              <!-- 1. Vaso florido -->
              <g v-if="decoration.itemId === 'flowerpot'" class="object-bob">
                <path
                  d="M-11 -16H11L8.5 1H-8.5Z"
                  :fill="getDecorationShade(decoration.color, '#e87a64').hex"
                  :stroke="getDecorationShade(decoration.color, '#e87a64').dark"
                  stroke-width="1.6"
                />
                <path
                  d="M-12.5 -19H12.5V-15H-12.5Z"
                  :fill="getDecorationShade(decoration.color, '#e87a64').light"
                  :stroke="getDecorationShade(decoration.color, '#e87a64').dark"
                  stroke-width="1.5"
                />
                <path d="M0 -19V-36 M-1 -26Q-15 -38 -15 -26Q-9 -19 -1 -24 M1 -28Q14 -40 16 -28Q10 -20 1 -25" fill="#63b547" stroke="#468c31" stroke-width="1.5"/>
                <circle cx="-6" cy="-33" r="4.5" fill="#ff9ebb"/>
                <circle cx="6" cy="-34" r="4.5" fill="#ffd166"/>
                <circle cx="0" cy="-39" r="5.5" fill="#ff7597"/>
                <circle cx="0" cy="-39" r="2.2" fill="#fff3b0"/>
              </g>

              <!-- 2. Banco de madeira isométrico -->
              <g v-else-if="decoration.itemId === 'bench'">
                <path d="M-19 -6V3 M19 -6V3 M-13 -12V-4 M13 -12V-4" :stroke="getDecorationShade(decoration.color, '#c78a53').dark" stroke-width="3.2" stroke-linecap="round"/>
                <polygon
                  points="-22,-11 0,-20 22,-11 0,-2"
                  :fill="getDecorationShade(decoration.color, '#c78a53').hex"
                  :stroke="getDecorationShade(decoration.color, '#c78a53').dark"
                  stroke-width="1.8"
                  stroke-linejoin="round"
                />
                <polygon
                  points="-22,-25 0,-34 22,-25 0,-16"
                  :fill="getDecorationShade(decoration.color, '#c78a53').light"
                  :stroke="getDecorationShade(decoration.color, '#c78a53').dark"
                  stroke-width="1.8"
                  stroke-linejoin="round"
                />
                <path d="M-18 -13V-24 M18 -13V-24" :stroke="getDecorationShade(decoration.color, '#c78a53').dark" stroke-width="3"/>
              </g>

              <!-- 3. Poste de jardim -->
              <g v-else-if="decoration.itemId === 'lamp'">
                <ellipse cx="0" cy="1" rx="7" ry="3.5" fill="#634835"/>
                <path d="M0 0V-48" stroke="#6f5039" stroke-width="4.5" stroke-linecap="round"/>
                <circle cx="0" cy="-55" r="22" fill="#ffe680" class="lamp-halo" :class="{ lit: theme.ambientLight }"/>
                <path d="M-11 -48L-8 -63H8L11 -48Z" fill="#d7a55d" stroke="#865e3a" stroke-width="1.8"/>
                <path d="M-7.5 -50L-5.5 -60H5.5L7.5 -50Z" fill="#fff6bd"/>
                <path d="M-14 -63L0 -70L14 -63Z" fill="#6f5039"/>
                <path d="M-13 -48H13" stroke="#6f5039" stroke-width="3" stroke-linecap="round"/>
              </g>

              <!-- 4. Árvore ornamental -->
              <g v-else-if="decoration.itemId === 'tree'" class="object-bob">
                <path d="M-4.5 -2L-3.5 -35H3.5L5.5 -2Z" fill="#8c5836" stroke="#6d4226" stroke-width="1.5"/>
                <circle cx="-13" cy="-37" r="17" fill="#52a438"/>
                <circle cx="13" cy="-38" r="17" fill="#5eb642"/>
                <circle cy="-53" r="20" fill="#77cd51"/>
                <circle cx="-7" cy="-55" r="4" fill="#ffb1c3"/>
                <circle cx="10" cy="-38" r="4" fill="#ffb1c3"/>
                <circle cx="-12" cy="-35" r="3.5" fill="#fff0a6"/>
              </g>

              <!-- 5. Canteiro de flores (cor livre nas pétalas) -->
              <g v-else-if="decoration.itemId === 'flowers'" class="object-bob">
                <ellipse cy="-4" rx="25" ry="10.5" fill="#9a6446" stroke="#7a4c33" stroke-width="1.6"/>
                <ellipse cy="-6" rx="21" ry="8" fill="#69b848"/>
                <g v-for="(offsetX, idx) in [-13, 0, 13]" :key="idx" :transform="`translate(${offsetX} ${idx === 1 ? -17 : -13})`">
                  <path d="M0 0V9" stroke="#3f8522" stroke-width="2"/>
                  <circle cy="-3.5" r="4.2" :fill="idx === 1 ? getDecorationShade(decoration.color, '#ff7e9e').light : getDecorationShade(decoration.color, '#ff7e9e').hex"/>
                  <circle cx="-3.5" cy="0" r="4.2" :fill="idx === 1 ? getDecorationShade(decoration.color, '#ff7e9e').light : getDecorationShade(decoration.color, '#ff7e9e').hex"/>
                  <circle cx="3.5" cy="0" r="4.2" :fill="idx === 1 ? getDecorationShade(decoration.color, '#ff7e9e').light : getDecorationShade(decoration.color, '#ff7e9e').hex"/>
                  <circle cy="0" r="2.6" fill="#fff3b0"/>
                </g>
              </g>

              <!-- 6. Fonte de pedra -->
              <g v-else-if="decoration.itemId === 'fountain'" class="fountain-animation">
                <ellipse cy="-3" rx="27" ry="11.5" fill="#92aeb0" stroke="#628285" stroke-width="2"/>
                <ellipse cy="-5" rx="21" ry="8" fill="#74c9e4"/>
                <path d="M-15 -8V-20Q0 -32 15 -20V-8Z" fill="#b7cdcc" stroke="#628285" stroke-width="1.8"/>
                <ellipse cy="-21" rx="11" ry="4.5" fill="#8ad8f0" stroke="#628285" stroke-width="1.5"/>
                <path d="M0 -22V-42" stroke="#9be6fa" stroke-width="3" stroke-linecap="round"/>
                <circle class="fountain-drop d1" cx="-7" cy="-34" r="2.4" fill="#bcefff"/>
                <circle class="fountain-drop d2" cx="7" cy="-35" r="2.4" fill="#bcefff"/>
                <circle class="fountain-drop d3" cx="0" cy="-44" r="3" fill="#e6faff"/>
              </g>

              <!-- 7. Pedra decorativa -->
              <g v-else-if="decoration.itemId === 'rock'">
                <path d="M-20 -3L-15 -21L-3 -29L12 -24L21 -6L14 1H-14Z" fill="#a8aaa0" stroke="#73796e" stroke-width="1.8" stroke-linejoin="round"/>
                <path d="M6 -1L11 -13L20 -15L24 -4L19 2Z" fill="#94978d" stroke="#73796e" stroke-width="1.6" stroke-linejoin="round"/>
                <path d="M-11 -19L-3 -25L4 -23" fill="none" stroke="#d8d9ce" stroke-width="2.6" stroke-linecap="round"/>
                <ellipse cx="4" cy="-15" rx="6" ry="2.8" fill="#6eb344" opacity=".8"/>
              </g>

              <!-- 8. Fogueira -->
              <g v-else-if="decoration.itemId === 'campfire'">
                <ellipse cy="-2" rx="18" ry="8" fill="#6b5e55" opacity=".5"/>
                <line x1="-13" y1="0" x2="13" y2="-9" stroke="#7a4b2a" stroke-width="4.2" stroke-linecap="round"/>
                <line x1="-12" y1="-9" x2="13" y2="0" stroke="#965e36" stroke-width="4.2" stroke-linecap="round"/>
                <g class="flame-anim">
                  <path d="M0 -34 Q12 -18 8 -6 Q0 0 -8 -6 Q-12 -18 0 -34 Z" fill="#ff7b29"/>
                  <path d="M0 -24 Q7 -14 5 -6 Q0 -2 -5 -6 Q-7 -14 0 -24 Z" fill="#ffd43b"/>
                </g>
              </g>

              <!-- 9. Espantalho -->
              <g v-else-if="decoration.itemId === 'scarecrow'" class="object-bob">
                <line x1="0" y1="1" x2="0" y2="-38" stroke="#8c5836" stroke-width="4" stroke-linecap="round"/>
                <line x1="-16" y1="-25" x2="16" y2="-25" stroke="#a86d43" stroke-width="4" stroke-linecap="round"/>
                <path d="M-9 -27H9L11 -13H-11Z" fill="#6c9a8b" stroke="#4f7568" stroke-width="1.5"/>
                <circle cx="0" cy="-38" r="8.5" fill="#ffe0a3" stroke="#b88446" stroke-width="1.8"/>
                <path d="M-13 -43H13L0 -55Z" fill="#d99b4e" stroke="#9e6d32" stroke-width="1.5"/>
                <circle cx="-2.8" cy="-39" r="1.3" fill="#424b3f"/>
                <circle cx="2.8" cy="-39" r="1.3" fill="#424b3f"/>
              </g>

              <!-- 10. Coreto de madeira -->
              <g v-else-if="decoration.itemId === 'gazebo'">
                <ellipse cy="-3" rx="30" ry="12" fill="#e6cfa8" stroke="#a87c4f" stroke-width="2"/>
                <path d="M-24 -6V-34 M24 -6V-34 M-10 -2V-30 M10 -2V-30" stroke="#91613c" stroke-width="3.5" stroke-linecap="round"/>
                <path d="M-24 -14L0 -9L24 -14" fill="none" stroke="#b88655" stroke-width="2.5"/>
                <polygon
                  points="-33,-33 0,-58 33,-33 0,-21"
                  :fill="getDecorationShade(decoration.color, '#e87a64').hex"
                  :stroke="getDecorationShade(decoration.color, '#e87a64').dark"
                  stroke-width="2"
                  stroke-linejoin="round"
                />
                <circle cy="-59" r="3" fill="#ffd166"/>
              </g>

              <!-- 11. Casinha de pássaros -->
              <g v-else-if="decoration.itemId === 'birdhouse'" class="object-bob">
                <path d="M0 1V-16" stroke="#8c5836" stroke-width="3.8" stroke-linecap="round"/>
                <path d="M-12 -16V-37H12V-16Z" fill="#e2a66b" stroke="#95613c" stroke-width="1.8"/>
                <path
                  d="M-17 -37L0 -53L17 -37Z"
                  :fill="getDecorationShade(decoration.color, '#e87a64').hex"
                  :stroke="getDecorationShade(decoration.color, '#e87a64').dark"
                  stroke-width="1.8"
                  stroke-linejoin="round"
                />
                <circle cy="-28" r="4.5" fill="#633c28"/>
                <line x1="0" y1="-21" x2="0" y2="-18" stroke="#8c5836" stroke-width="2.5" stroke-linecap="round"/>
              </g>

              <!-- 12. Lago ornamental -->
              <g v-else-if="decoration.itemId === 'pond'">
                <ellipse cy="-3" rx="29" ry="13" fill="#74c6d6" stroke="#dceec8" stroke-width="3"/>
                <ellipse cy="-5" rx="20" ry="7.5" fill="#b4edf0"/>
                <path d="M-12 -6q7 -5 14 0t13 0" fill="none" stroke="#fff" stroke-width="1.8" opacity=".8"/>
                <ellipse cx="-10" cy="-8" rx="6" ry="3" fill="#6eb344"/>
                <circle cx="-10" cy="-9.5" r="2.5" fill="#ff9ebb"/>
              </g>

              <!-- 13. Cogumelos decorativos -->
              <g v-else-if="decoration.itemId === 'mushroom'" class="object-bob">
                <path d="M-6 -2L-4.5 -20H4.5L6 -2Z" fill="#fff0d5" stroke="#cbb899" stroke-width="1.5"/>
                <path
                  d="M-18 -19Q-15 -39 0 -39Q15 -39 18 -19Q0 -12 -18 -19Z"
                  :fill="getDecorationShade(decoration.color, '#e87a64').hex"
                  :stroke="getDecorationShade(decoration.color, '#e87a64').dark"
                  stroke-width="1.8"
                />
                <circle cx="-7" cy="-27" r="2.6" fill="#fff5e0"/>
                <circle cx="6" cy="-31" r="3" fill="#fff5e0"/>
                <circle cx="10" cy="-22" r="2.2" fill="#fff5e0"/>
                <path d="M11 0L12 -11H16L17 0Z" fill="#fff0d5" stroke="#cbb899" stroke-width="1.3"/>
                <path
                  d="M6 -10Q8 -21 14 -21Q20 -21 22 -10Q14 -6 6 -10Z"
                  :fill="getDecorationShade(decoration.color, '#e87a64').light"
                  :stroke="getDecorationShade(decoration.color, '#e87a64').dark"
                  stroke-width="1.5"
                />
              </g>

              <!-- 14. Arco de flores -->
              <g v-else-if="decoration.itemId === 'arch'">
                <path d="M-26 1V-27Q-26 -55 0 -55Q26 -55 26 -27V1" fill="none" stroke="#8e6546" stroke-width="6.5" stroke-linecap="round"/>
                <path d="M-25 -32Q-15 -47 -5 -49 M7 -49Q20 -44 25 -30" fill="none" stroke="#5b9b48" stroke-width="6.5" stroke-linecap="round"/>
                <circle cx="-18" cy="-42" r="5.5" :fill="getDecorationShade(decoration.color, '#f08aa6').hex"/>
                <circle cx="0" cy="-55" r="5.5" :fill="getDecorationShade(decoration.color, '#f08aa6').light"/>
                <circle cx="19" cy="-41" r="5.5" :fill="getDecorationShade(decoration.color, '#f08aa6').hex"/>
              </g>

              <!-- 15. Balanço de jardim -->
              <g v-else-if="decoration.itemId === 'swing'">
                <path d="M-22 0L-14 -51 M22 0L14 -51" stroke="#8c5836" stroke-width="4" stroke-linecap="round"/>
                <path d="M-16 -51H16" stroke="#8c5836" stroke-width="4.5" stroke-linecap="round"/>
                <g class="swing-seat">
                  <path d="M-9 -50V-13 M9 -50V-13" stroke="#b37a4b" stroke-width="1.8"/>
                  <path
                    d="M-14 -13H14L11 -7H-11Z"
                    :fill="getDecorationShade(decoration.color, '#c78a53').hex"
                    :stroke="getDecorationShade(decoration.color, '#c78a53').dark"
                    stroke-width="1.8"
                  />
                </g>
              </g>

              <!-- 16. Cerca viva -->
              <g v-else-if="decoration.itemId === 'hedge'" class="object-bob">
                <circle cx="-15" cy="-10" r="13" fill="#4f9639"/>
                <circle cx="0" cy="-16" r="16" fill="#6eb64d"/>
                <circle cx="15" cy="-10" r="13" fill="#579f3d"/>
                <circle cx="-8" cy="-19" r="3" fill="#ffb3c6"/>
                <circle cx="8" cy="-13" r="3" fill="#fff0a6"/>
              </g>

              <!-- 17. Lanterna de chão -->
              <g v-else-if="decoration.itemId === 'lantern'">
                <circle cx="0" cy="-24" r="17" fill="#ffe680" class="lamp-halo" :class="{ lit: theme.ambientLight }"/>
                <path d="M-11 -4H11L8 -32H-8Z" fill="#d7a55d" stroke="#8c633d" stroke-width="1.8"/>
                <path d="M-7 -7L-5 -28H5L7 -7Z" fill="#fff3ad"/>
                <path d="M-12 -32L0 -40L12 -32Z" fill="#76543b"/>
                <circle cx="0" cy="-42" r="2.5" fill="#76543b"/>
              </g>

              <!-- 18. Catavento -->
              <g v-else-if="decoration.itemId === 'windmill'">
                <path d="M-3.5 1L-2 -36H2L3.5 1Z" fill="#9c663f" stroke="#754929" stroke-width="1.4"/>
                <g transform="translate(0 -36)">
                  <g class="windmill-blades">
                    <path d="M0 0L-3 -21L3 -21Z" fill="#ff9ebb" stroke="#b5657e" stroke-width="1.2"/>
                    <path d="M0 0L21 -3L21 3Z" fill="#ffd166" stroke="#b58d35" stroke-width="1.2"/>
                    <path d="M0 0L3 21L-3 21Z" fill="#a0c4ff" stroke="#5b7eb5" stroke-width="1.2"/>
                    <path d="M0 0L-21 3L-21 -3Z" fill="#b9fbc0" stroke="#589c60" stroke-width="1.2"/>
                  </g>
                  <circle r="3.5" fill="#754929"/>
                </g>
              </g>

              <!-- 19. Estátua de jardim -->
              <g v-else-if="decoration.itemId === 'statue'">
                <path d="M-16 -2H16L13 -10H-13Z" fill="#9fa59b" stroke="#6e756c" stroke-width="1.8"/>
                <path d="M-9 -10L-6.5 -32H6.5L9 -10Z" fill="#c5c9bd" stroke="#7e857a" stroke-width="1.8"/>
                <circle cy="-40" r="8.5" fill="#c5c9bd" stroke="#7e857a" stroke-width="1.8"/>
                <path d="M-6 -47L0 -55L6 -47" fill="#a6aca1"/>
              </g>

              <!-- 20. Cesta de piquenique -->
              <g v-else-if="decoration.itemId === 'picnic'">
                <polygon
                  points="-26,-4 0,-15 26,-4 0,6"
                  :fill="getDecorationShade(decoration.color, '#f08aa6').hex"
                  stroke="#fff"
                  stroke-width="1.5"
                />
                <polygon
                  points="-14,-4 0,-10 14,-4 0,1"
                  :fill="getDecorationShade(decoration.color, '#f08aa6').light"
                  opacity=".75"
                />
                <path d="M-11 -9H11L9 -1H-9Z" fill="#d99a60" stroke="#8f5b36" stroke-width="1.6"/>
                <path d="M-12 -12H12V-9H-12Z" fill="#f2d6a5" stroke="#8f5b36" stroke-width="1.5"/>
                <path d="M-7 -12Q0 -21 7 -12" fill="none" stroke="#8f5b36" stroke-width="2.2"/>
              </g>

              <!-- Indicador de seleção -->
              <ellipse v-if="selectedDecorationId === decoration.id" cy="1" rx="32" ry="13" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 4"/>
            </g>

            <!-- Espaços livres para posicionar ou mover objetos -->
            <g v-if="selectedItemId || selectedDecorationId">
              <g
                v-for="slot in slots"
                :key="slot.id"
                class="placement-slot"
                :class="{ occupied: isSlotOccupied(slot) }"
                @click.stop="placeAtSlot(slot)"
              >
                <template v-if="!isSlotOccupied(slot)">
                  <ellipse
                    :cx="slot.x"
                    :cy="slot.y"
                    rx="23"
                    ry="11.5"
                    fill="#ffffff"
                    fill-opacity=".42"
                    stroke="#ffffff"
                    stroke-width="2"
                    stroke-dasharray="4 3"
                  />
                  <circle
                    :cx="slot.x"
                    :cy="slot.y"
                    r="3.5"
                    fill="#ffffff"
                  />
                </template>
              </g>
            </g>

            <!-- Balão diário -->
            <g v-if="balloonAvailableToday" class="balloon" @click="popBalloon">
              <line x1="760" y1="125" x2="760" y2="156" stroke="#fff" stroke-width="2"/>
              <ellipse cx="760" cy="102" rx="18" ry="22" fill="#ff6b6b"/>
              <ellipse cx="754" cy="94" rx="4.5" ry="7.5" fill="#ffb8b8" opacity=".8"/>
              <path d="M755 123h10l-5 7z" fill="#ff6b6b"/>
              <path d="M760 90v-8" stroke="#fff" stroke-width="2" opacity=".7"/>
            </g>

            <!-- Borboletas -->
            <g transform="translate(520 215)" class="butterfly-wrap">
              <g class="butterfly butterfly-one">
                <path d="M0 0Q-11 -13 -13 -2Q-11 5 0 2.5Z" fill="#ffd43b"/>
                <path d="M0 0Q11 -13 13 -2Q11 5 0 2.5Z" fill="#ff922b"/>
                <path d="M0 -2V6" stroke="#5c4033" stroke-width="1.8" stroke-linecap="round"/>
              </g>
            </g>
            <g transform="translate(690 265)" class="butterfly-wrap">
              <g class="butterfly butterfly-two">
                <path d="M0 0Q-10 -11 -11 -2Q-10 5 0 2.5Z" fill="#d8b4fe"/>
                <path d="M0 0Q10 -11 11 -2Q10 5 0 2.5Z" fill="#a78bfa"/>
                <path d="M0 -2V5.5" stroke="#5c4033" stroke-width="1.8"/>
              </g>
            </g>
          </svg>

          <div class="dialogue">
            <div class="dialogue-badge">
              <Sparkles :size="12" />
              <span>Seu guia</span>
            </div>
            <p>{{ activeDialogue }}</p>
          </div>
        </div>

        <div class="scene-footer">
          <div class="scene-tip">
            <Sparkles :size="15" />
            <span>{{ selectedItemId ? 'Toque em um círculo branco no gramado para posicionar.' : selectedDecorationId ? 'Toque em outro espaço livre para mover o objeto.' : 'Toque no correio para ler a motivação do dia ou clique na casa para pintar.' }}</span>
          </div>

          <button v-if="selectedItemId || selectedDecorationId" class="cancel-button" type="button" @click="cancelSelection">
            Cancelar
          </button>
        </div>
      </section>

      <aside class="decorate-panel">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">PERSONALIZE</span>
            <h2>Decore seu mundo</h2>
          </div>
          <div class="panel-icon"><Sprout :size="20"/></div>
        </div>

        <div class="tab-switch">
          <button type="button" :class="{ active: activeTab === 'inventory' }" @click="activeTab = 'inventory'">
            <Package :size="16"/> Inventário
          </button>
          <button type="button" :class="{ active: activeTab === 'shop' }" @click="activeTab = 'shop'">
            <ShoppingBag :size="16"/> Loja
          </button>
        </div>

        <div v-if="activeTab === 'inventory'" class="inventory-content">
          <div class="inventory-summary">
            <span>Seus objetos</span>
            <strong>{{ inventoryWithDetails.reduce((sum, item) => sum + item.quantity, 0) }} itens</strong>
          </div>

          <div v-if="inventoryWithDetails.length" class="item-list">
            <button
              v-for="item in inventoryWithDetails"
              :key="item.itemId"
              type="button"
              class="inventory-item"
              :class="{ chosen: selectedItemId === item.itemId }"
              @click="selectInventoryItem(item.itemId)"
            >
              <span class="item-emoji">{{ item.details.icon }}</span>
              <span class="item-info">
                <strong>{{ item.details.name }}</strong>
                <small>{{ item.details.description }}</small>
              </span>
              <span class="item-quantity">x{{ item.quantity }}</span>
            </button>
          </div>

          <div v-else class="empty-state">
            <Package :size="30"/>
            <strong>Seu inventário está vazio</strong>
            <p>Visite a loja para encontrar novas decorações.</p>
            <button type="button" @click="activeTab = 'shop'">Visitar loja</button>
          </div>

          <div v-if="selectedDecoration" class="selected-object">
            <div class="selected-object-title">
              <Move :size="16"/>
              <strong>{{ selectedCatalogItem?.name ?? 'Objeto selecionado' }}</strong>
            </div>

            <div v-if="selectedCatalogItem?.colorable" class="deco-color-picker">
              <label class="color-picker-control compact">
                <span>Cor do objeto</span>
                <input
                  type="color"
                  :value="selectedDecoration.color ?? '#e87a64'"
                  aria-label="Escolher qualquer cor para o objeto"
                  @input="onDecorationColorInput"
                />
                <code>{{ (selectedDecoration.color ?? '#e87a64').toUpperCase() }}</code>
              </label>
            </div>

            <button type="button" class="store-button" @click="storeDecoration">
              <Package :size="15"/> Guardar no inventário
            </button>
          </div>

          <div class="inventory-help">
            <Sparkles :size="16"/>
            <p>Selecione um objeto no inventário e toque em um espaço livre. Clique em um objeto colocado para escolher qualquer cor ou mover.</p>
          </div>
        </div>

        <div v-else class="shop-content">
          <div class="shop-intro">
            <span>Um pouco de carinho muda tudo.</span>
            <small>20 tipos de decoração para transformar seu refúgio.</small>
          </div>

          <div class="shop-list">
            <div v-for="item in catalog" :key="item.id" class="shop-item">
              <span class="shop-emoji">{{ item.icon }}</span>
              <div class="shop-info">
                <strong>{{ item.name }}</strong>
                <small>{{ item.description }}</small>
                <span class="item-price"><Coins :size="13"/> {{ item.price }}</span>
              </div>
              <button
                type="button"
                class="buy-button"
                :disabled="coins < item.price"
                @click="buyItem(item)"
              >
                <span v-if="coins >= item.price">Comprar</span>
                <Lock v-else :size="15"/>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </main>

    <section class="progress-card">
      <div class="progress-heading">
        <div>
          <span class="eyebrow">SUA JORNADA</span>
          <h2>Seu mundo está florescendo</h2>
          <p>{{ placedCount }} decorações espalhadas pelo seu espaço.</p>
        </div>
        <div class="progress-number">{{ progress }}%</div>
      </div>
      <div class="progress-track">
        <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
      </div>
      <div class="progress-bottom">
        <span><Leaf :size="14"/> Cada pequeno detalhe faz parte da sua história.</span>
        <span>{{ placedCount }} / {{ slots.length }} espaços decorados</span>
      </div>
    </section>

    <section class="quick-care">
      <div class="care-heading">
        <div>
          <span class="eyebrow">CUIDE DO SEU REFÚGIO</span>
          <h2>Pequenas interações</h2>
        </div>
        <Heart :size="20"/>
      </div>
      <div class="care-actions">
        <button type="button" @click="inspectMailbox">
          <Mail :size="17"/>
          {{ mailUnreadToday ? 'Correio de hoje (Novo)' : 'Relê motivação do dia' }}
        </button>
        <button type="button" @click="shakeTree('left')"><Sparkles :size="17"/> Balançar árvore</button>
        <button type="button" @click="waterGarden"><Heart :size="17"/> {{ wateredFlowers ? 'Flores cuidadas' : 'Regar flores' }}</button>
        <button type="button" @click="popBalloon">
          <BookOpen :size="17"/>
          {{ balloonAvailableToday ? 'Balão do dia (Versículo)' : 'Versículo de hoje já lido' }}
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.world-page {
  --sage: #789879;
  --sage-dark: #526f55;
  --sage-light: #edf4e9;
  --cream: #fffdf7;
  --cream-deep: #f6f0e3;
  --border: #e8e1d2;
  --ink: #424b3f;
  --muted: #879080;
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;
  padding: 16px 18px 38px;
  color: var(--ink);
  font-family: 'Nunito Sans', 'Nunito', system-ui, sans-serif;
  box-sizing: border-box;
}

.world-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px;
  margin-bottom: 22px;
}

.world-heading {
  display: flex;
  align-items: center;
  gap: 14px;
}

.heading-icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 16px;
  background: #e4efe0;
  color: #638765;
  box-shadow: inset 0 0 0 1px #d6e5d2;
  flex-shrink: 0;
}

.eyebrow {
  display: block;
  color: #82947b;
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 1.5px;
}

.title-row {
  display: flex;
  align-items: center;
}

.world-heading h1 {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 3px 0 1px;
  font-size: 25px;
  line-height: 1.2;
  font-weight: 900;
  color: #424b3f;
  cursor: pointer;
}

.edit-icon {
  opacity: 0.45;
  transition: opacity 0.2s;
}

.world-heading h1:hover .edit-icon {
  opacity: 0.9;
}

.island-name-input {
  margin: 3px 0 1px;
  padding: 2px 8px;
  font-size: 22px;
  font-weight: 900;
  font-family: inherit;
  color: #424b3f;
  background: #fffdf7;
  border: 1.5px solid #a9c5a0;
  border-radius: 10px;
  outline: none;
}

.world-heading p {
  margin: 0;
  font-size: 12px;
  color: var(--muted);
}

.header-info {
  display: flex;
  align-items: center;
  gap: 9px;
}

.coin-pill,
.level-pill {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
}

.coin-pill {
  color: #98702c;
  background: #fff4d7;
  border: 1px solid #f1dfac;
}

.coin-pill svg { color: #d8a43d; }
.coin-pill strong { font-size: 14px; }

.level-pill {
  background: #edf4e9;
  color: #628364;
  border: 1px solid #dce9d6;
}

.world-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 18px;
  align-items: start;
}

.scene-card,
.decorate-panel,
.progress-card,
.quick-care {
  background: var(--cream);
  border: 1px solid var(--border);
  border-radius: 22px;
  box-shadow: 0 6px 22px rgba(78, 75, 56, .055);
  overflow: hidden;
}

.scene-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 13px 17px;
  background: #fffefa;
  border-bottom: 1px solid #eee8dc;
}

.scene-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 800;
  color: #677563;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.paint-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 999px;
  background: #edf4e9;
  color: #5f7e60;
  border: 1px solid #d5e4cf;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  transition: .2s;
}

.paint-button:hover,
.paint-button.open {
  background: #e1ede0;
}

.weather-button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 12px;
  border-radius: 999px;
  background: #fff7e7;
  color: #92713a;
  border: 1px solid #efdfbd;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  transition: .2s;
}

.weather-button:hover {
  transform: translateY(-1px);
  background: #fff0d1;
}

.house-palette-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  padding: 10px 17px;
  background: #faf6ec;
  border-bottom: 1px solid #ece4d3;
}

.color-picker-control {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.color-picker-control span {
  font-size: 10px;
  font-weight: 800;
  color: #6c7866;
  text-transform: uppercase;
  letter-spacing: .6px;
}

.color-picker-control input[type="color"] {
  width: 28px;
  height: 24px;
  padding: 0;
  border: 1px solid #cfc6b2;
  border-radius: 7px;
  background: transparent;
  cursor: pointer;
}

.color-picker-control code {
  font-size: 10px;
  font-weight: 700;
  color: #5f6c5a;
  background: #fffdf7;
  padding: 2px 6px;
  border-radius: 6px;
  border: 1px solid #e6decb;
}

.scene-viewport {
  position: relative;
  width: 100%;
  overflow: hidden;
  transition: background .6s ease;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.sun-glow {
  position: absolute;
  width: 95px;
  height: 95px;
  top: 7%;
  right: 12%;
  border-radius: 50%;
  filter: blur(9px);
  opacity: .92;
  box-shadow: 0 0 65px 25px rgba(255, 244, 158, .62);
}

.sun-glow.moon {
  width: 55px;
  height: 55px;
  filter: blur(2px);
  box-shadow: 0 0 35px 12px rgba(235, 245, 255, .48);
}

.cloud {
  position: absolute;
  width: 76px;
  height: 23px;
  border-radius: 30px;
  opacity: .9;
  animation: drift 30s ease-in-out infinite;
}

.cloud::before,
.cloud::after {
  content: '';
  position: absolute;
  background: inherit;
  border-radius: 50%;
}

.cloud::before {
  width: 34px;
  height: 34px;
  top: -15px;
  left: 13px;
}

.cloud::after {
  width: 27px;
  height: 27px;
  top: -10px;
  right: 10px;
}

.cloud-one { top: 12%; left: 8%; }
.cloud-two {
  top: 20%;
  left: 53%;
  transform: scale(.8);
  animation-duration: 38s;
}

.stars {
  position: absolute;
  inset: 0;
  pointer-events: none;
  color: #fff6b3;
}

.stars span {
  position: absolute;
  animation: twinkle 2s ease-in-out infinite alternate;
}

.stars span:nth-child(1) { top: 10%; left: 22%; }
.stars span:nth-child(2) { top: 17%; left: 48%; animation-delay: .5s; }
.stars span:nth-child(3) { top: 8%; right: 28%; animation-delay: 1s; }
.stars span:nth-child(4) { top: 29%; right: 12%; animation-delay: 1.4s; }
.stars span:nth-child(5) { top: 35%; left: 70%; animation-delay: .8s; }
.stars span:nth-child(6) { top: 24%; left: 14%; animation-delay: 1.2s; }

.rain-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}

.rain-layer i {
  position: absolute;
  top: -20px;
  width: 2px;
  height: 14px;
  border-radius: 3px;
  background: rgba(255,255,255,.75);
  animation: rainFall 1s linear infinite;
}

.island-svg {
  display: block;
  position: relative;
  z-index: 1;
  width: 100%;
  height: auto;
  overflow: visible;
}

.tree-interactive,
.house-interactive,
.mailbox,
.flower-bed,
.pond-decoration,
.balloon,
.placed-decoration {
  cursor: pointer;
}

.tree-interactive {
  transform-box: fill-box;
  transform-origin: center bottom;
}

.tree-interactive:hover,
.house-interactive:hover,
.mailbox:hover,
.flower-bed:hover,
.pond-decoration:hover {
  filter: brightness(1.06);
}

.tree-interactive.shaking {
  animation: treeShake .45s ease-in-out;
}

.balloon {
  transform-box: fill-box;
  transform-origin: center;
  animation: balloonFloat 3s ease-in-out infinite;
}

.butterfly-wrap {
  pointer-events: none;
}

.butterfly {
  animation: butterflyFly 5s ease-in-out infinite;
}

.butterfly-two {
  animation-delay: -2.5s;
  animation-duration: 6s;
}

.smoke {
  animation: smokeRise 3s ease-out infinite;
}

.smoke-two { animation-delay: 1.5s; }

.sway-gentle {
  transform-box: fill-box;
  transform-origin: bottom center;
  animation: gentleSway 3.6s ease-in-out infinite;
}

.placed-decoration {
  transition: filter .2s ease;
}

.placed-decoration:hover {
  filter: brightness(1.1) drop-shadow(0 3px 5px rgba(39, 72, 35, .22));
}

.placed-decoration.selected {
  filter: drop-shadow(0 0 6px rgba(255,255,255,.95));
}

.object-bob {
  transform-box: fill-box;
  transform-origin: center bottom;
  animation: objectBob 3.4s ease-in-out infinite;
  animation-delay: var(--delay, 0s);
}

.fountain-animation {
  animation: fountainMove 2s ease-in-out infinite;
}

.lamp-halo {
  opacity: .14;
  transform-box: fill-box;
  transform-origin: center;
  animation: lampPulse 2.8s ease-in-out infinite;
}

.lamp-halo.lit {
  opacity: .42;
}

.flame-anim {
  transform-box: fill-box;
  transform-origin: bottom center;
  animation: flameFlicker .9s ease-in-out infinite alternate;
}

.fountain-drop {
  animation: dropSplash 1.4s ease-out infinite;
}
.fountain-drop.d2 { animation-delay: .45s; }
.fountain-drop.d3 { animation-delay: .9s; }

.windmill-blades {
  transform-box: fill-box;
  transform-origin: center center;
  animation: windmillRotate 8s linear infinite;
}

.swing-seat {
  transform-box: fill-box;
  transform-origin: top center;
  animation: swingMove 2.8s ease-in-out infinite;
}

.placement-slot {
  cursor: pointer;
}

.placement-slot:hover ellipse {
  fill: #ffffff;
  fill-opacity: .78;
  stroke: #f5fff0;
}

.dialogue {
  position: relative;
  z-index: 4;
  margin: -8px 15px 14px;
  padding: 13px 16px;
  border-radius: 16px;
  background: rgba(255,253,246,.97);
  border: 1px solid #e8dec8;
  box-shadow: 0 5px 15px rgba(81,75,55,.1);
}

.dialogue-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 4px;
  color: #82966f;
  font-size: 10px;
  font-weight: 900;
  letter-spacing: .8px;
  text-transform: uppercase;
}

.dialogue p {
  margin: 0;
  color: #5b5d50;
  font-size: 12.5px;
  line-height: 1.5;
  font-weight: 650;
}

.scene-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-top: 1px solid #eee8dc;
  background: #fffefa;
}

.scene-tip {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #83917a;
  font-size: 11px;
  font-weight: 700;
}

.scene-tip svg {
  flex-shrink: 0;
  color: #91a77d;
}

.cancel-button {
  padding: 7px 11px;
  border: 1px solid #eadfd2;
  border-radius: 10px;
  background: #fff8ef;
  color: #997c62;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  flex-shrink: 0;
}

.decorate-panel { padding: 17px; }

.panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 15px;
}

.panel-heading h2,
.progress-heading h2,
.care-heading h2 {
  margin: 4px 0 0;
  font-size: 17px;
  font-weight: 900;
  color: #485346;
}

.panel-icon {
  display: grid;
  place-items: center;
  width: 39px;
  height: 39px;
  border-radius: 13px;
  color: #739373;
  background: #edf4e9;
}

.tab-switch {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px;
  border-radius: 13px;
  background: #f2f0e8;
  gap: 4px;
}

.tab-switch button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 5px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: #8b9184;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}

.tab-switch button.active {
  background: white;
  color: #658365;
  box-shadow: 0 2px 6px rgba(65,70,50,.08);
}

.inventory-content,
.shop-content { padding-top: 14px; }

.inventory-summary {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  color: #7d8577;
  font-size: 11px;
  font-weight: 700;
}

.inventory-summary strong { color: #789276; }

.item-list,
.shop-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.inventory-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px;
  text-align: left;
  border: 1px solid #ebe6d9;
  border-radius: 13px;
  background: #fffefa;
  cursor: pointer;
  transition: .16s;
}

.inventory-item:hover,
.inventory-item.chosen {
  border-color: #a9c5a0;
  background: #f1f7ed;
}

.item-emoji,
.shop-emoji {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 12px;
  background: #f2f1e7;
  font-size: 21px;
}

.item-info,
.shop-info {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.item-info strong,
.shop-info strong {
  font-size: 11px;
  color: #535e4f;
}

.item-info small,
.shop-info small {
  font-size: 9.5px;
  line-height: 1.35;
  color: #99998d;
}

.item-quantity {
  padding: 4px 7px;
  border-radius: 8px;
  background: #edf4e9;
  color: #688768;
  font-size: 10px;
  font-weight: 900;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 25px 10px;
  text-align: center;
  color: #9aa391;
}

.empty-state strong {
  margin-top: 9px;
  color: #687565;
  font-size: 12px;
}

.empty-state p {
  font-size: 10px;
  line-height: 1.4;
}

.empty-state button {
  padding: 8px 13px;
  border: 0;
  border-radius: 9px;
  background: #789879;
  color: white;
  font-size: 10px;
  font-weight: 800;
  cursor: pointer;
}

.selected-object {
  margin-top: 13px;
  padding: 12px;
  border: 1px solid #dce8d5;
  border-radius: 13px;
  background: #f4f8ef;
}

.selected-object-title {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #6c8a68;
  font-size: 11px;
}

.deco-color-picker {
  margin: 10px 0;
}

.store-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  width: 100%;
  padding: 9px;
  margin-top: 8px;
  border: 1px solid #d9e5d1;
  border-radius: 9px;
  background: white;
  color: #6d886b;
  font-size: 10px;
  font-weight: 800;
  cursor: pointer;
}

.inventory-help {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 14px;
  padding: 11px;
  border-radius: 12px;
  background: #f8f3e8;
  color: #a18b61;
}

.inventory-help svg {
  flex-shrink: 0;
  margin-top: 1px;
}

.inventory-help p {
  margin: 0;
  font-size: 10px;
  line-height: 1.45;
}

.shop-intro {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-bottom: 12px;
}

.shop-intro span {
  font-size: 11px;
  font-weight: 800;
  color: #66775e;
}

.shop-intro small {
  font-size: 10px;
  color: #99998d;
}

.shop-list { max-height: 650px; overflow-y: auto; padding-right: 3px; }

.shop-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 0;
  border-bottom: 1px solid #f0ebdf;
}

.shop-emoji {
  width: 35px;
  height: 35px;
  font-size: 19px;
}

.item-price {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  color: #b28b43;
  font-size: 10px;
  font-weight: 900;
}

.buy-button {
  min-width: 54px;
  padding: 7px 8px;
  border: 0;
  border-radius: 9px;
  background: #789879;
  color: white;
  font-size: 9px;
  font-weight: 900;
  cursor: pointer;
}

.buy-button:disabled {
  background: #e6e5dc;
  color: #a2a398;
  cursor: not-allowed;
}

.progress-card {
  margin-top: 18px;
  padding: 18px 20px;
}

.progress-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.progress-heading p {
  margin: 5px 0 0;
  color: #92978a;
  font-size: 11px;
}

.progress-number {
  padding: 7px 12px;
  border-radius: 999px;
  background: #eaf3e8;
  color: #6f906e;
  font-size: 14px;
  font-weight: 900;
}

.progress-track {
  height: 11px;
  margin-top: 15px;
  padding: 2px;
  border-radius: 999px;
  background: #eeeadf;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #8fc77b, #75b7a1);
  transition: width .4s ease;
}

.progress-bottom {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
  color: #92978a;
  font-size: 10px;
}

.progress-bottom span:first-child {
  display: flex;
  align-items: center;
  gap: 5px;
}

.quick-care {
  margin-top: 18px;
  padding: 17px 20px;
}

.care-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #d99a9c;
}

.care-heading h2 { font-size: 15px; }

.care-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 14px;
}

.care-actions button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 12px;
  border: 1px solid #dfe8d8;
  border-radius: 12px;
  background: #f3f8ef;
  color: #688765;
  font-size: 10px;
  font-weight: 800;
  cursor: pointer;
  transition: .16s;
}

.care-actions button:hover {
  background: #e8f2e2;
  transform: translateY(-1px);
}

@keyframes drift {
  0%, 100% { transform: translateX(-10px); }
  50% { transform: translateX(25px); }
}

@keyframes treeShake {
  0%, 100% { transform: rotate(0); }
  25% { transform: rotate(-5deg); }
  50% { transform: rotate(5deg); }
  75% { transform: rotate(-3deg); }
}

@keyframes balloonFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}

@keyframes butterflyFly {
  0%, 100% { transform: translate(0, 0) rotate(0); }
  50% { transform: translate(22px, -17px) rotate(8deg); }
}

@keyframes smokeRise {
  0% { transform: translateY(0) scale(.8); opacity: .8; }
  100% { transform: translateY(-22px) scale(1.3); opacity: 0; }
}

@keyframes rainFall {
  0% { transform: translateY(0); opacity: .8; }
  100% { transform: translateY(380px); opacity: 0; }
}

@keyframes twinkle {
  from { opacity: .35; transform: scale(.85); }
  to { opacity: 1; transform: scale(1.15); }
}

@keyframes gentleSway {
  0%, 100% { transform: rotate(-1.6deg); }
  50% { transform: rotate(1.6deg); }
}

@keyframes objectBob {
  0%, 100% { transform: translateY(0) rotate(-1deg); }
  50% { transform: translateY(-2.5px) rotate(1deg); }
}

@keyframes lampPulse {
  0%, 100% { transform: scale(.95); }
  50% { transform: scale(1.1); }
}

@keyframes flameFlicker {
  0% { transform: scale(.96, 1.04) rotate(-2deg); }
  100% { transform: scale(1.04, .96) rotate(2deg); }
}

@keyframes dropSplash {
  0% { transform: translateY(0); opacity: .95; }
  100% { transform: translateY(10px); opacity: 0; }
}

@keyframes fountainMove {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-1.5px); }
}

@keyframes windmillRotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes swingMove {
  0%, 100% { transform: rotate(-6deg); }
  50% { transform: rotate(6deg); }
}

@media (max-width: 1100px) {
  .world-layout {
    grid-template-columns: minmax(0, 1fr) 300px;
    gap: 12px;
  }
}

@media (max-width: 850px) {
  .world-layout { grid-template-columns: 1fr; }
  .decorate-panel { padding: 16px; }
  .shop-list { max-height: none; }
}

@media (max-width: 760px) {
  .world-page { padding: 10px 10px 30px; }
  .world-heading h1 { font-size: 21px; }
  .scene-toolbar { padding: 11px 12px; }
  .dialogue { margin: -5px 10px 11px; padding: 12px 14px; }
  .progress-card,
  .quick-care { padding: 15px; }
}

@media (max-width: 430px) {
  .world-header { align-items: flex-start; }
  .header-info { width: 100%; }
  .coin-pill,
  .level-pill { justify-content: center; flex: 1; }
  .scene-label { font-size: 10px; }
  .weather-button { padding: 7px 9px; font-size: 10px; }
  .progress-bottom { flex-direction: column; }
  .care-actions { display: grid; grid-template-columns: 1fr; }
  .care-actions button { justify-content: flex-start; }
}
</style>