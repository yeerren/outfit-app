import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import type { ClothingItem } from '@/types'
import { CATEGORY_LABELS, type ClothingCategory } from '@/types'

const CATEGORIES: ClothingCategory[] = ['top', 'bottom', 'shoes', 'hat', 'accessory', 'other']

export default function Wardrobe() {
  const { user } = useAuth()
  const [items, setItems] = useState<ClothingItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<ClothingCategory | 'all'>('all')
  const [showUpload, setShowUpload] = useState(false)
  const [uploadCategory, setUploadCategory] = useState<ClothingCategory>('top')
  const [uploadName, setUploadName] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (user) fetchItems()
  }, [user])

  async function fetchItems() {
    if (!user) return
    const { data } = await supabase
      .from('clothing_items')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setItems(data || [])
    setLoading(false)
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !user) return

    setUploading(true)
    try {
      const ext = file.name.split('.').pop() || 'jpg'
      const path = `${user.id}/${Date.now()}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('wardrobe')
        .upload(path, file, { upsert: false })

      if (uploadError) throw uploadError

      const { data: urlData } = supabase.storage.from('wardrobe').getPublicUrl(path)
      const imageUrl = urlData.publicUrl

      const { error: insertError } = await supabase.from('clothing_items').insert({
        user_id: user.id,
        name: uploadName || `我的${CATEGORY_LABELS[uploadCategory]}`,
        category: uploadCategory,
        image_url: imageUrl,
      })

      if (insertError) throw insertError

      setShowUpload(false)
      setUploadName('')
      setUploadCategory('top')
      fetchItems()
    } catch (err) {
      alert(err instanceof Error ? err.message : '上传失败')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('确定要删除这件衣物吗？')) return
    await supabase.from('clothing_items').delete().eq('id', id)
    fetchItems()
  }

  const filteredItems = filter === 'all' ? items : items.filter((i) => i.category === filter)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">我的衣橱</h2>
        <button
          onClick={() => setShowUpload(true)}
          className="px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors"
        >
          + 上传
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-full whitespace-nowrap ${
            filter === 'all' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
          }`}
        >
          全部
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`px-4 py-2 rounded-full whitespace-nowrap ${
              filter === c ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="aspect-square bg-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-4xl mb-2">👕</p>
          <p>还没有衣物，快来上传吧！</p>
          <button
            onClick={() => setShowUpload(true)}
            className="mt-4 text-primary-600 font-medium"
          >
            点击上传
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <div key={item.id} className="group relative">
              <div className="aspect-square rounded-xl overflow-hidden bg-gray-100 shadow">
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="mt-1 text-sm text-gray-600 truncate">{item.name}</p>
              <p className="text-xs text-gray-400">{CATEGORY_LABELS[item.category]}</p>
              <button
                onClick={() => handleDelete(item.id)}
                className="absolute top-2 right-2 w-8 h-8 bg-red-500/90 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-sm"
              >
                删
              </button>
            </div>
          ))}
        </div>
      )}

      {showUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold mb-4">上传衣物</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as ClothingCategory)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">名称（可选）</label>
                <input
                  type="text"
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  placeholder="如：白色T恤"
                  className="w-full px-4 py-2 rounded-xl border border-gray-200"
                />
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleUpload}
                className="hidden"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex-1 py-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600 disabled:opacity-50"
                >
                  {uploading ? '上传中...' : '选择照片'}
                </button>
                <button
                  onClick={() => {
                    setShowUpload(false)
                    setUploadName('')
                  }}
                  className="px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
