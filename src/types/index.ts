export type ClothingCategory = 'top' | 'bottom' | 'shoes' | 'hat' | 'accessory' | 'other'

export interface ClothingItem {
  id: string
  user_id: string
  name: string
  category: ClothingCategory
  image_url: string
  created_at: string
}

export interface Outfit {
  id: string
  user_id: string
  name: string
  top_id?: string
  bottom_id?: string
  shoes_id?: string
  hat_id?: string
  accessory_id?: string
  image_urls?: string[]
  created_at: string
}

export interface UserProfile {
  id: string
  username: string
  avatar_url?: string
  wardrobe_public: boolean
  created_at: string
}

export const CATEGORY_LABELS: Record<ClothingCategory, string> = {
  top: '上衣',
  bottom: '裤子',
  shoes: '鞋子',
  hat: '帽子',
  accessory: '配饰',
  other: '其他',
}
