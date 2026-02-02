import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import type { Outfit } from '@/types'

export default function SavedOutfits() {
  const { user } = useAuth()
  const [outfits, setOutfits] = useState<Outfit[]>([])

  useEffect(() => {
    if (user) fetchOutfits()
  }, [user])

  async function fetchOutfits() {
    if (!user) return
    const { data } = await supabase
      .from('outfits')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setOutfits(data || [])
  }

  async function handleDelete(id: string) {
    if (!confirm('确定删除这套搭配？')) return
    await supabase.from('outfits').delete().eq('id', id)
    fetchOutfits()
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 mb-4">已保存的搭配</h2>

      {outfits.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-4xl mb-2">💾</p>
          <p>还没有保存任何搭配</p>
          <p className="text-sm mt-1">去「搭配」页面组合并保存吧</p>
        </div>
      ) : (
        <div className="space-y-4">
          {outfits.map((outfit) => (
            <div
              key={outfit.id}
              className="bg-white rounded-xl shadow p-4 flex gap-4 items-center"
            >
              <div className="flex gap-2 flex-wrap flex-1">
                {(outfit.image_urls || []).slice(0, 5).map((url, i) => (
                  <div key={i} className="w-14 h-14 rounded-lg overflow-hidden bg-gray-100">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{outfit.name}</p>
                <p className="text-xs text-gray-400">
                  {new Date(outfit.created_at).toLocaleDateString('zh-CN')}
                </p>
              </div>
              <button
                onClick={() => handleDelete(outfit.id)}
                className="text-red-500 text-sm hover:underline"
              >
                删除
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
