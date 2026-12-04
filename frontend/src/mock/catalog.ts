import type { Category, ProductDetail } from '../api/types'

export const categories: Category[] = [
  { id: 1, name: '影音设备' },
  { id: 2, name: '电脑外设' },
  { id: 3, name: '智能穿戴' },
  { id: 4, name: '桌面配件' },
]

export const products: ProductDetail[] = [
  { id: 1, name: 'Nova Sound Pro 无线降噪耳机', price: 899, stock: 28, category_id: 1, image: '/images/headphones.jpg', description: '包耳式设计与柔软耳垫适合长时间佩戴。支持主动降噪与通透模式，可以在通勤和办公时快速切换。' },
  { id: 2, name: 'KeyForm 75 无线机械键盘', price: 499, stock: 45, category_id: 2, image: '/images/keyboard.jpg', description: '紧凑的 75% 配列保留方向键和功能键。支持蓝牙与有线连接，适用于办公和日常输入。' },
  { id: 3, name: 'Pulse Watch S2 智能手表', price: 699, stock: 19, category_id: 3, image: '/images/watch.jpg', description: '轻量表身、清晰彩屏与可更换表带。支持运动记录、消息提醒和日常活动查看。' },
  { id: 4, name: 'AirTone Mini 真无线耳机', price: 329, stock: 63, category_id: 1, image: '/images/earbuds.jpg', description: '小巧的充电盒便于随身携带，支持触控播放和通话。' },
  { id: 5, name: 'Orbit M2 无线鼠标', price: 159, stock: 32, category_id: 2, image: '/images/mouse.jpg', description: '贴合手掌的曲线设计，配备静音按键与可调灵敏度。' },
  { id: 6, name: 'Pocket Beat 便携蓝牙音箱', price: 259, stock: 16, category_id: 1, image: '/images/speaker.jpg', description: '适合小空间和户外休闲的便携音箱，兼顾清晰人声与扎实低频。' },
  { id: 7, name: 'Link 6 合一 USB-C 扩展坞', price: 219, stock: 38, category_id: 4, image: '/images/hub.jpg', description: '通过一根 USB-C 线连接显示器、存储设备和电源。' },
  { id: 8, name: 'Arc 铝合金笔记本支架', price: 189, stock: 0, category_id: 4, image: '/images/stand.jpg', description: '可调高度与角度，折叠结构方便收纳，底部留有散热空间。' },
  { id: 9, name: 'KeyForm 75 静音版机械键盘', price: 549, stock: 13, category_id: 2, image: '/images/keyboard.jpg', description: '采用静音轴体，适合共享办公环境。' },
  { id: 10, name: 'Pulse Watch S2 运动版', price: 799, stock: 22, category_id: 3, image: '/images/watch.jpg', description: '舒适的运动表带，适合日常跑步与训练记录。' },
  { id: 11, name: 'Nova Sound Lite 无线耳机', price: 559, stock: 20, category_id: 1, image: '/images/headphones.jpg', description: '轻量的折叠结构，适合旅行和日常通勤。' },
  { id: 12, name: 'Link Pro USB-C 扩展坞', price: 299, stock: 12, category_id: 4, image: '/images/hub.jpg', description: '为桌面设备提供扩展连接，支持视频输出及存储设备连接。' },
]
