import React, { useMemo, useState } from 'react';

const tabs = [
  { id: 'home', label: '推荐', icon: '⌂' },
  { id: 'discover', label: '发现', icon: '◈' },
  { id: 'library', label: '音乐库', icon: '♫' },
  { id: 'sources', label: '音源', icon: '⌁' },
  { id: 'me', label: '我的', icon: '○' },
];

const tracks = [
  { title: '夜空中最亮的星', artist: '逃跑计划', tag: '华语 · 摇滚', color: 'violet' },
  { title: '起风了', artist: '买辣椒也用券', tag: '华语 · 流行', color: 'blue' },
  { title: '稻香', artist: '周杰伦', tag: '华语 · 经典', color: 'amber' },
];

export default function App() {
  const [tab, setTab] = useState('home');
  const [query, setQuery] = useState('');
  const [playing, setPlaying] = useState(false);
  const [active, setActive] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const visible = useMemo(() => tracks.filter(t => `${t.title}${t.artist}`.toLowerCase().includes(query.toLowerCase())), [query]);
  const current = tracks[active];

  return <main className="shell">
    <div className="ambient ambient-a"/><div className="ambient ambient-b"/>
    <header className="topbar"><div className="brand"><span className="brand-mark">LX</span><div><b>LX MUSIC</b><small>LIQUID GLASS EDITION</small></div></div><button className="icon-button" aria-label="搜索" onClick={() => setShowSearch(v => !v)}>⌕</button></header>
    {showSearch && <div className="search-wrap"><span>⌕</span><input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="搜索歌曲、歌手、专辑"/><button onClick={() => {setQuery('');setShowSearch(false)}}>取消</button></div>}
    <section className="hero"><div className="eyebrow">YOUR MUSIC, YOUR SPACE</div><h1>让每一首歌<br/><em>都有自己的光。</em></h1><p>为热爱音乐的人，重新整理聆听体验。</p><div className="hero-orb"><div className="orb-core">♫</div><i/><i/><i/></div><div className="hero-foot"><span>LIQUID GLASS / 01</span><span>沉浸 · 简洁 · 自由</span></div></section>
    <section className="section-head"><div><small>CURATED FOR YOU</small><h2>{tab === 'home' ? '为你精选' : tabs.find(t => t.id === tab)?.label}</h2></div><button className="text-button" onClick={() => setTab('library')}>查看全部 ↗</button></section>
    <section className="track-list">{visible.map((track, i) => <button className="track" key={track.title} onClick={() => {setActive(tracks.indexOf(track));setPlaying(true)}}><span className={`cover ${track.color}`}><b>♫</b></span><span className="track-info"><b>{track.title}</b><small>{track.artist} · {track.tag}</small></span><span className="more">•••</span></button>)}</section>
    <section className="feature-card"><div><small>LISTEN WITHOUT LIMITS</small><h3>你的音乐，<br/>由你定义。</h3><p>连接你的音乐库与音源，打造专属聆听空间。</p></div><div className="feature-disc">♫</div></section>
    <div className="mini-player"><div className={`mini-cover ${current.color}`}>♫</div><div className="mini-meta"><b>{current.title}</b><small>{current.artist}</small></div><button className="play-button" onClick={() => setPlaying(v => !v)}>{playing ? 'Ⅱ' : '▶'}</button></div>
    <nav className="tabbar">{tabs.map(t => <button key={t.id} className={tab === t.id ? 'tab active' : 'tab'} onClick={() => setTab(t.id)}><span>{t.icon}</span><small>{t.label}</small></button>)}</nav>
    <footer>DESIGNED FOR THE WAY YOU LISTEN <span>·</span> LX MUSIC</footer>
  </main>;
}
