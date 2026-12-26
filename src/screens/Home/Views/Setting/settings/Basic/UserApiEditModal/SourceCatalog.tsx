import { useState } from 'react'
import { View, TouchableOpacity } from 'react-native'
import Text from '@/components/common/Text'
import { createStyle, toast } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import { httpFetch } from '@/utils/request'
import { handleImportScript } from './action'

const sources = [
  { id: 'juhe', name: '洛雪聚合音源', url: 'https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/juhe.js', note: '第三方维护 · 可用性以源站为准' },
  { id: 'fish', name: 'Fish 音源', url: 'https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/fish-music.js', note: '第三方维护 · 可用性以源站为准' },
  { id: 'xingchen', name: '星尘音源', url: 'https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/xingchen.js', note: '第三方维护 · 可用性以源站为准' },
  { id: 'kh', name: 'K×H 音源', url: 'https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/kh.js', note: '第三方维护 · 可用性以源站为准' },
  { id: 'gdstudio', name: 'GD Studio 音源', url: 'https://raw.githubusercontent.com/wangxanshen/lx-music-source/main/gdstudio-source.js', note: '第三方维护 · 可用性以源站为准' },
]

export default () => {
  const theme = useTheme()
  const [loading, setLoading] = useState('')
  const importSource = async(source: typeof sources[number]) => {
    if (loading) return
    setLoading(source.id)
    try {
      const script = await httpFetch(source.url).promise.then(resp => resp.body) as string
      if (!script || script.length > 9_000_000) throw new Error('音源文件为空或超过大小限制')
      await handleImportScript(script)
    } catch (error: any) {
      toast('导入失败：' + (error?.message || String(error)), 'long')
    } finally {
      setLoading('')
    }
  }
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>推荐 JS 音源（第三方）</Text>
      <Text style={styles.note}>导入后可在上方音源列表选择。JS 音源可执行网络请求，请仅导入可信来源；可用性与版权由上游负责。</Text>
      {sources.map(source => (
        <View key={source.id} style={styles.row}>
          <View style={styles.info}>
            <Text>{source.name}</Text>
            <Text size={11} color={theme['c-500']}>{source.note}</Text>
          </View>
          <TouchableOpacity disabled={!!loading} onPress={() => { void importSource(source) }} style={[styles.button, { backgroundColor: theme['c-button-background'], opacity: loading && loading !== source.id ? 0.45 : 1 }]}>
            <Text color={theme['c-button-font']} size={12}>{loading === source.id ? '导入中…' : '导入'}</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  )
}

const styles = createStyle({
  container: { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(128,128,128,0.25)' },
  heading: { fontSize: 13, marginBottom: 5 },
  note: { fontSize: 11, opacity: 0.75, marginBottom: 7 },
  row: { minHeight: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  info: { flex: 1, paddingRight: 8 },
  button: { minWidth: 54, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 7, alignItems: 'center' },
})
