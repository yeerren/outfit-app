import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import type { ClothingItem, UserProfile } from '@/types'
import { CATEGORY_LABELS } from '@/types'

export default function Friends() {
  const { user, profile, updateProfile } = useAuth()
  const [publicUsers, setPublicUsers] = useState<(UserProfile & { clothing_count: number })[]>([])
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null)
  const [userItems, setUserItems] = useState<ClothingItem[]>([])

  useEffect(() => {
    fetchPublicUsers()
  }, [])

  useEffect(() => {
    if (selectedUser) fetchUserItems(selectedUser.id)
  }, [selectedUser])

  async function fetchPublicUsers() {
    const { data } = await supabase
      .from('profiles')
      .select('id, username, avatar_url, wardrobe_public')
      .eq('wardrobe_public', true)
      .neq('id', user?.id || '')

    if (!data) return

    const withCount = await Promise.all(
      data.map(async (p) => {
        const { count } = await supabase
          .from('clothing_items')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', p.id)
        return { ...p, clothing_count: count || 0 }
      })
    )
    setPublicUsers(withCount as (UserProfile & { clothing_count: number })[])
  }

  async function fetchUserItems(userId: string) {
    const { data } = await supabase
      .from('clothing_items')
      .select('*')
      .eq('user_id', userId)
    setUserItems(data || [])
  }

  async function toggleWardrobePublic() {
    await updateProfile({ wardrobe_public: !profile?.wardrobe_public })
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 mb-4">好友衣橱</h2>

      <div className="bg-white rounded-xl shadow p-4 mb-6">
        <div className="flex items-center justify-between">
          <span>是否开放我的衣橱给好友查看</span>
          <button
            onClick={toggleWardrobePublic}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              profile?.wardrobe_public ? 'bg-primary-500' : 'bg-gray-300'
            }`}
          >
            <span
              className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                profile?.wardrobe_public ? 'left-7' : 'left-1'
              }`}
            />
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          {profile?.wardrobe_public ? '好友可以看到你的衣橱' : '衣橱仅自己可见'}
        </p>
      </div>

      <h3 className="font-medium text-gray-700 mb-3">开放衣橱的好友</h3>

      {selectedUser ? (
        <div>
          <button
            onClick={() => setSelectedUser(null)}
            className="text-primary-600 text-sm mb-4"
          >
            ← 返回列表
          </button>
          <h4 className="font-medium mb-4">{selectedUser.username} 的衣橱</h4>
          {userItems.length === 0 ? (
            <p className="text-gray-500">Ta 的衣橱是空的</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {userItems.map((item) => (
                <div key={item.id}>
                  <div className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-sm text-gray-600 truncate mt-1">{item.name}</p>
                  <p className="text-xs text-gray-400">{CATEGORY_LABELS[item.category]}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : publicUsers.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-4xl mb-2">👥</p>
          <p>暂无开放衣橱的好友</p>
          <p className="text-sm mt-1">开放你的衣橱，好友也可以看到你</p>
        </div>
      ) : (
        <div className="space-y-2">
          {publicUsers.map((u) => (
            <button
              key={u.id}
              onClick={() => setSelectedUser(u)}
              className="w-full flex items-center justify-between p-4 bg-white rounded-xl shadow hover:shadow-md transition-shadow text-left"
            >
              <span className="font-medium">{u.username}</span>
              <span className="text-sm text-gray-500">{u.clothing_count} 件衣物</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
