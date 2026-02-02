import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import type { ClothingItem } from '@/types'
import { CATEGORY_LABELS, type ClothingCategory } from '@/types'

type Selection = Partial<Record<ClothingCategory, ClothingItem | null>>

export default function Match() {
  const { user } = useAuth()
  const [items, setItems] = useState<ClothingItem[]>([])
  const [selection, setSelection] = useState<Selection>({})
  const [saving, setSaving] = useState(false)
  const [outfitName, setOutfitName] = useState('')
  const [showSave, setShowSave] = useState(false)

  useEffect(() => {
    if (user) fetchItems()
  }, [user])

  async function fetchItems() {
    if (!user) return
    const { data } = await supabase
      .from('clothing_items')
      .select('*')
      .eq('user_id', user.id)
    setItems(data || [])
  }

  const itemsByCategory = {
    top: items.filter((i) => i.category === 'top'),
    bottom: items.filter((i) => i.category === 'bottom'),
    shoes: items.filter((i) => i.category === 'shoes'),
    hat: items.filter((i) => i.category === 'hat'),
    accessory: items.filter((i) => i.category === 'accessory'),
    other: items.filter((i) => i.category === 'other'),
  }

  function selectItem(category: ClothingCategory, item: ClothingItem | null) {
    setSelection((s) => ({ ...s, [category]: item }))
  }

  const hasSelection = Object.values(selection).some(Boolean)

  async function handleSave() {
    if (!user || !outfitName.trim()) {
      alert('请为套装起个名字')
      return
    }
    setSaving(true)
    try {
      const imageUrls = [
        selection.top?.image_url,
        selection.bottom?.image_url,
        selection.shoes?.image_url,
        selection.hat?.image_url,
        selection.accessory?.image_url,
      ].filter(Boolean) as string[]

      await supabase.from('outfits').insert({
        user_id: user.id,
        name: outfitName,
        top_id: selection.top?.id || null,
        bottom_id: selection.bottom?.id || null,
        shoes_id: selection.shoes?.id || null,
        hat_id: selection.hat?.id || null,
        accessory_id: selection.accessory?.id || null,
        image_urls: imageUrls,
      })

      setShowSave(false)
      setOutfitName('')
      setSelection({})
    } catch (err) {
      alert(err instanceof Error ? err.message : '保存失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 mb-4">搭配套装</h2>
      <p className="text-gray-500 text-sm mb-4">选择不同分类的衣物组合成一套穿搭</p>

      <div className="space-y-6">
        {(['top', 'bottom', 'shoes', 'hat'] as const).map((cat) => (
          <div key={cat}>
            <h3 className="text-sm font-medium text-gray-600 mb-2">{CATEGORY_LABELS[cat]}</h3>
            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => selectItem(cat, null)}
                className={`flex-shrink-0 w-20 h-20 rounded-xl border-2 flex items-center justify-center ${
                  !selection[cat] ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
                }`}
              >
                不选
              </button>
              {itemsByCategory[cat].map((item) => (
                <button
                  key={item.id}
                  onClick={() => selectItem(cat, item)}
                  className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 ${
                    selection[cat]?.id === item.id ? 'border-primary-500' : 'border-gray-200'
                  }`}
                >
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
              {itemsByCategory[cat].length === 0 && (
                <span className="text-sm text-gray-400 py-4">暂无{CATEGORY_LABELS[cat]}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {hasSelection && (
        <div className="mt-6 p-4 bg-white rounded-xl shadow">
          <h3 className="font-medium mb-2">预览</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(selection).map(
              ([cat, item]) =>
                item && (
                  <div key={cat} className="w-16 h-16 rounded-lg overflow-hidden">
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                )
            )}
          </div>
          <button
            onClick={() => setShowSave(true)}
            className="mt-4 w-full py-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600"
          >
            保存这套搭配
          </button>
        </div>
      )}

      {showSave && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold mb-4">保存套装</h3>
            <input
              type="text"
              value={outfitName}
              onChange={(e) => setOutfitName(e.target.value)}
              placeholder="如：休闲周末装"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600 disabled:opacity-50"
              >
                {saving ? '保存中...' : '确定保存'}
              </button>
              <button
                onClick={() => setShowSave(false)}
                className="px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
