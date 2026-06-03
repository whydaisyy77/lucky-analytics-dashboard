import { ref } from 'vue'

const firstNames = ['Alex', 'Maria', 'Dmitri', 'Sofia', 'Luca', 'Anna', 'Erik', 'Elena', 'Marco', 'Olga',
  'Ivan', 'Katja', 'Stefan', 'Vera', 'Nick', 'Petra', 'Boris', 'Inna', 'Tobias', 'Yana',
  'Patrick', 'Irena', 'Hans', 'Natalia', 'Carlos', 'Emma', 'Leon', 'Julia', 'Marek', 'Sara',
  'Adrian', 'Dana', 'Florian', 'Vika', 'Sven', 'Monika', 'Piotr', 'Lena', 'Javier', 'Kira']

const lastNames = ['Kovalenko', 'Nowak', 'Müller', 'Garcia', 'Schmidt', 'Shevchenko', 'Kowalski', 'Fischer',
  'Weber', 'Meyer', 'Becker', 'Schulz', 'Ivanov', 'Petrov', 'Sidorov', 'López', 'Martínez',
  'González', 'Rodríguez', 'Hernández', 'Wiśniewski', 'Wójcik', 'Kowalczyk', 'Kamińska',
  'Lewandowski', 'Zieliński', 'Woźniak', 'Szymański', 'Dąbrowski', 'Krajewski']

const countries = ['Ukraine', 'Poland', 'Germany', 'Spain', 'Canada', 'France', 'Italy', 'Brazil', 'Mexico', 'Austria']
const countryCodes = { Ukraine: 'UA', Poland: 'PL', Germany: 'DE', Spain: 'ES', Canada: 'CA', France: 'FR', Italy: 'IT', Brazil: 'BR', Mexico: 'MX', Austria: 'AT' }

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }
function randFloat(min, max) { return parseFloat((Math.random() * (max - min) + min).toFixed(2)) }
function randomItem(arr) { return arr[Math.floor(Math.random() * arr.length)] }

function generateUsername(first, last) {
  const patterns = [
    () => `${first.toLowerCase()}_${last.toLowerCase().slice(0, 4)}${rand(10, 99)}`,
    () => `${first.toLowerCase()}${rand(100, 9999)}`,
    () => `${last.toLowerCase()}${first[0].toLowerCase()}${rand(10, 99)}`,
    () => `lucky_${first.toLowerCase()}${rand(1, 999)}`
  ]
  return patterns[rand(0, patterns.length - 1)]()
}

const statuses = ['Active', 'Active', 'Active', 'Inactive', 'VIP', 'VIP', 'Banned', 'New']

export const players = Array.from({ length: 75 }, (_, i) => {
  const first = randomItem(firstNames)
  const last = randomItem(lastNames)
  const country = randomItem(countries)
  return {
    id: `PLR-${String(10001 + i).padStart(5, '0')}`,
    username: generateUsername(first, last),
    name: `${first} ${last}`,
    country,
    countryCode: countryCodes[country],
    deposit: rand(50, 45000),
    totalBets: rand(100, 500000),
    status: randomItem(statuses),
    registeredAt: new Date(Date.now() - rand(0, 365 * 24 * 60 * 60 * 1000)).toISOString(),
    lastSeen: new Date(Date.now() - rand(0, 30 * 24 * 60 * 60 * 1000)).toISOString(),
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${first}${last}`
  }
})

const depositMethods = ['Visa', 'Mastercard', 'Crypto', 'PayPal', 'Bank Transfer', 'Skrill', 'Neteller']
const depositStatuses = ['Success', 'Success', 'Success', 'Pending', 'Failed']

export const deposits = Array.from({ length: 120 }, (_, i) => {
  const player = randomItem(players)
  const daysAgo = rand(0, 60)
  const d = new Date(Date.now() - daysAgo * 86400000 - rand(0, 86400000))
  return {
    id: `DEP-${String(50001 + i).padStart(6, '0')}`,
    player: player.username,
    playerId: player.id,
    country: player.country,
    amount: rand(20, 5000),
    currency: 'USD',
    method: randomItem(depositMethods),
    status: randomItem(depositStatuses),
    date: d.toISOString(),
    timestamp: d.getTime()
  }
}).sort((a, b) => b.timestamp - a.timestamp)

export const games = [
  { id: 1, name: 'Lucky Slots', type: 'Slots', icon: '🎰', players: 4812, revenue: 128540, popularity: 94, trend: +12, rtp: 96.5, sessions: 28440 },
  { id: 2, name: 'Texas Poker', type: 'Poker', icon: '🃏', players: 2341, revenue: 87200, popularity: 78, trend: +5, rtp: 97.2, sessions: 14520 },
  { id: 3, name: 'Blackjack Pro', type: 'Blackjack', icon: '🂡', players: 1987, revenue: 54300, popularity: 71, trend: -2, rtp: 99.5, sessions: 11230 },
  { id: 4, name: 'Roulette Royale', type: 'Roulette', icon: '🎡', players: 1654, revenue: 43100, popularity: 65, trend: +8, rtp: 97.3, sessions: 9870 },
  { id: 5, name: 'Crash X', type: 'Crash', icon: '🚀', players: 3210, revenue: 98760, popularity: 88, trend: +21, rtp: 97.0, sessions: 22100 },
  { id: 6, name: 'Baccarat Elite', type: 'Baccarat', icon: '💎', players: 892, revenue: 34500, popularity: 52, trend: +3, rtp: 98.9, sessions: 5640 }
]

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const analyticsData = {
  revenueByMonth: [142000, 158000, 171000, 163000, 187000, 198000, 221000, 208000, 235000, 258000, 291000, 346000],
  registrationsByMonth: [890, 1020, 1140, 980, 1250, 1380, 1520, 1420, 1670, 1830, 2100, 2450],
  conversionRate: [3.2, 3.5, 3.8, 3.4, 4.1, 4.4, 4.8, 4.6, 5.1, 5.4, 5.9, 6.2],
  playerRetention: [62, 64, 67, 65, 69, 71, 73, 72, 75, 77, 79, 82],
  avgDeposit: [180, 195, 210, 188, 225, 240, 258, 245, 270, 285, 310, 334],
  topCountries: [
    { name: 'Ukraine', players: 28450, revenue: 94200, flag: '🇺🇦' },
    { name: 'Poland', players: 21300, revenue: 78100, flag: '🇵🇱' },
    { name: 'Germany', players: 18900, revenue: 68500, flag: '🇩🇪' },
    { name: 'Spain', players: 15600, revenue: 52300, flag: '🇪🇸' },
    { name: 'Canada', players: 12800, revenue: 47900, flag: '🇨🇦' },
    { name: 'France', players: 10200, revenue: 38400, flag: '🇫🇷' },
    { name: 'Italy', players: 8700, revenue: 31200, flag: '🇮🇹' },
    { name: 'Brazil', players: 7300, revenue: 24600, flag: '🇧🇷' }
  ],
  months,
  revenueByDay: Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    value: rand(8000, 18000)
  }))
}

export const dashboardStats = {
  totalUsers: 128435,
  deposits: 1254300,
  revenue: 346120,
  activePlayers: 12534
}

export const aiInsights = [
  { id: 1, type: 'prediction', icon: '📈', title: 'Revenue Forecast', text: 'Revenue is projected to increase by 12% next week based on current player activity trends.', confidence: 87, tag: 'Growth' },
  { id: 2, type: 'retention', icon: '🔄', title: 'Retention Improved', text: 'Player retention improved by 8% following the loyalty rewards campaign launched last Monday.', confidence: 94, tag: 'Positive' },
  { id: 3, type: 'risk', icon: '⚠️', title: 'Risk Detection', text: '3 accounts flagged for unusual deposit patterns. Recommend manual review before processing.', confidence: 91, tag: 'Alert' },
  { id: 4, type: 'growth', icon: '🚀', title: 'VIP Growth', text: 'VIP segment shows 23% stronger growth than forecast. Upscale VIP benefits for next quarter.', confidence: 89, tag: 'VIP' },
  { id: 5, type: 'market', icon: '🌍', title: 'Market Opportunity', text: 'Canadian market showing 40% higher avg deposit than EU average. Consider targeted marketing.', confidence: 82, tag: 'Market' }
]

export const recentEvents = [
  { id: 1, type: 'deposit', icon: '💰', text: 'New deposit received', detail: '$2,400 from VIP player', time: '2m ago', color: '#22c55e' },
  { id: 2, type: 'vip', icon: '👑', text: 'New VIP player registered', detail: 'lucky_ivan88 reached Gold tier', time: '7m ago', color: '#a855f7' },
  { id: 3, type: 'spike', icon: '📊', text: 'Registration spike detected', detail: '+340% from Poland this hour', time: '15m ago', color: '#3b82f6' },
  { id: 4, type: 'campaign', icon: '📣', text: 'Marketing campaign launched', detail: 'Summer Bonus 2026 is live', time: '1h ago', color: '#eab308' },
  { id: 5, type: 'fraud', icon: '🛡️', text: 'Fraud alert resolved', detail: 'Account PLR-10042 cleared', time: '2h ago', color: '#ef4444' }
]

export const activityFeedData = [
  { type: 'registration', icon: '👤', text: 'New registration', user: 'nova_player221', country: '🇵🇱', time: 'just now' },
  { type: 'deposit', icon: '💳', text: 'Deposit $850', user: 'lucky_ivan88', country: '🇺🇦', time: '1m ago' },
  { type: 'vip', icon: '⭐', text: 'VIP Level Unlocked', user: 'maria_garcia99', country: '🇪🇸', time: '2m ago' },
  { type: 'registration', icon: '👤', text: 'New registration', user: 'stefan_k45', country: '🇩🇪', time: '3m ago' },
  { type: 'deposit', icon: '💳', text: 'Deposit $2,100', user: 'boss_player7', country: '🇨🇦', time: '4m ago' },
  { type: 'fraud', icon: '🚨', text: 'Fraud Alert', user: 'unknown_x99', country: '🌍', time: '6m ago' },
  { type: 'campaign', icon: '🎯', text: 'Campaign click', user: 'emma_w23', country: '🇩🇪', time: '7m ago' },
  { type: 'deposit', icon: '💳', text: 'Deposit $320', user: 'petrov_nn', country: '🇺🇦', time: '9m ago' }
]
