import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { nativeBridge } from './nativeBridge.js';
import { sourceCatalog } from './sourceCatalog.js';

const tabs = [
  { id: 'home', label: '推荐', icon: '⌂' },
  { id: 'discover', label: '发现', icon: '◈' },
  { id: 'library', label: '音乐库', icon: '♫' },
  { id: 'sources', label: '音源', icon: '⌁' },
  { id: 'me', label: '我的', icon: '○' },
];

const messageOf = error => error instanceof Error ? error.message : String(error || '操作失败');
const trackId = track => String(track?.id ?? track?.url ?? track?.path ?? '');

export default function App() {
  const [tab, setTab] = useState('home');
  const [query, setQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [tracks, setTracks] = useState([]);
  const [player, setPlayer] = useState({ playing: false, currentTrack: null, position: 0, duration: 0 });
  const [connected, setConnected] = useState(nativeBridge.available);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [copiedSource, setCopiedSource] = useState('');

  const current = player.currentTrack;
  const title = current?.title || current?.name || '尚未播放';
  const artist = current?.artist || current?.singer || '选择一首歌曲开始聆听';

  const run = useCallback(async (action, payload = {}) => {
    setBusy(true);
    setNotice('');
    try {
      const result = await nativeBridge.request(action, payload);
      return result;
    } catch (error) {
      setNotice(messageOf(error));
      return null;
    } finally {
      setBusy(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    setConnected(nativeBridge.available);
    if (!nativeBridge.available) return;
    const result = await run('app.bootstrap');
    if (!result) return;
    if (result.player) setPlayer(previous => ({ ...previous, ...result.player }));
    if (Array.isArray(result.tracks)) setTracks(result.tracks);
  }, [run]);

  useEffect(() => {
    refresh();
    const offPlayer = nativeBridge.subscribe('player.state', state => {
      if (state && typeof state === 'object') setPlayer(previous => ({ ...previous, ...state }));
    });
    const offTracks = nativeBridge.subscribe('library.changed', items => {
      if (Array.isArray(items)) setTracks(items);
    });
    const offConnection = nativeBridge.subscribe('bridge.ready', () => {
      setConnected(true);
      refresh();
    });
    return () => { offPlayer(); offTracks(); offConnection(); };
  }, [refresh]);

  useEffect(() => {
    if (!query.trim() || !nativeBridge.available) return;
    const timer = setTimeout(async () => {
      const result = await run('search.query', { keyword: query.trim(), types: ['song', 'artist', 'album'] });
      if (Array.isArray(result?.tracks)) setTracks(result.tracks);
      else if (Array.isArray(result?.results)) setTracks(result.results);
    }, 350);
    return () => clearTimeout(timer);
  }, [query, run]);

  const visible = useMemo(() => tracks, [tracks]);

  const copySource = async source => {
    try {
      await navigator.clipboard.writeText(source.url);
      setCopiedSource(source.id);
      setNotice(`已复制「${source.name}」地址，可在音源管理中选择在线导入。`);
    } catch {
      setNotice('复制失败，请打开上游仓库复制音源地址。');
    }
  };

  const playTrack = async track => {
    if (!track) return;
    const result = await run('player.play', { track });
    if (result?.player) setPlayer(previous => ({ ...previous, ...result.player }));
    else if (result?.currentTrack) setPlayer(previous => ({ ...previous, ...result }));
  };

  const control = async action => {
    const result = await run(action);
    if (result?.player) setPlayer(previous => ({ ...previous, ...result.player }));
    else if (result && typeof result === 'object') setPlayer(previous => ({ ...previous, ...result }));
  };

  const loadTab = async nextTab => {
    setTab(nextTab);
    if (nextTab === 'library') {
      const result = await run('library.list', { limit: 100 });
      if (Array.isArray(result?.tracks)) setTracks(result.tracks);
    } else if (nextTab === 'sources') {
      await run('sources.list');
    } else if (nextTab === 'discover') {
      const result = await run('discover.recommendations');
      if (Array.isArray(result?.tracks)) setTracks(result.tracks);
    }
  };

  return <main className="shell">
    <div className="ambient ambient-a"/><div className="ambient ambient-b"/>
    <header className="topbar">
      <div className="brand"><span className="brand-mark">LX</span><div><b>LX MUSIC</b><small>LIQUID GLASS EDITION</small></div></div>
      <button className="icon-button" aria-label="搜索" onClick={() => setShowSearch(value => !value)}>⌕</button>
    </header>
    {showSearch && <div className="search-wrap"><span>⌕</span><input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="搜索歌曲、歌手、专辑"/><button onClick={() => { setQuery(''); setShowSearch(false); }}>取消</button></div>}
    <section className="hero">
      <div className="eyebrow">YOUR MUSIC, YOUR SPACE</div>
      <h1>让每一首歌<br/><em>都有自己的光。</em></h1>
      <p>连接原生音乐引擎，播放你的真实音乐。</p>
      <div className="hero-orb"><div className="orb-core">♫</div><i/><i/><i/></div>
      <div className="hero-foot"><span>LIQUID GLASS / 01</span><span>{connected ? '原生播放器已连接' : '等待 Android 原生播放器'}</span></div>
    </section>
    <section className="section-head"><div><small>{tab.toUpperCase()} / MUSIC</small><h2>{tabs.find(item => item.id === tab)?.label || '为你精选'}</h2></div><button className="text-button" onClick={() => loadTab('library')}>刷新音乐库 ↗</button></section>
    {notice && <div className="bridge-notice" role="status">{notice}</div>}
    {tab === 'sources' ? <section className="source-area">
      <div className="source-intro"><b>发现可用音源</b><p>选择第三方维护的洛雪兼容 JS 音源，复制地址后在播放器的「音源管理 → 在线导入」中添加。导入前请先查看上游说明。</p></div>
      {sourceCatalog.map(source => <article className="source-card" key={source.id}>
        <div className="source-card-top"><div><b>{source.name}</b><small>{source.platforms}</small></div><span className="source-tag">JS 音源</span></div>
        <p>{source.status}</p>
        <div className="source-actions"><button className="retry-button" onClick={() => copySource(source)}>{copiedSource === source.id ? '已复制地址' : '复制导入地址'}</button><a href={source.upstream} target="_blank" rel="noreferrer">查看上游项目 ↗</a></div>
      </article>)}
      <p className="source-warning">安全提醒：JS 音源属于可执行插件，可能访问网络并处理请求。只导入可信来源；软件应在导入前展示来源、权限和风险提示，不自动执行未经确认的脚本。音源可用性及版权授权由上游服务方决定。</p>
    </section> : !connected ? <section className="empty-state"><div className="empty-icon">⌁</div><h3>尚未连接原生播放器</h3><p>当前页面还没有接入 Android 原生桥接服务。为避免误导，这里不会展示虚构歌曲或假播放状态。</p><button className="retry-button" onClick={refresh}>重新连接</button></section> :
      visible.length ? <section className="track-list">{visible.map((track, index) => <button className="track" key={trackId(track) || index} onClick={() => playTrack(track)}><span className="cover"><b>♫</b></span><span className="track-info"><b>{track.title || track.name || '未知歌曲'}</b><small>{track.artist || track.singer || track.album || '未知艺术家'}</small></span><span className="more">•••</span></button>)}</section> :
      <section className="empty-state compact"><div className="empty-icon">♫</div><h3>{busy ? '正在读取…' : '音乐库暂时为空'}</h3><p>连接音源或扫描本地音乐后，歌曲会显示在这里。</p></section>}
    <section className="feature-card"><div><small>LISTEN WITHOUT LIMITS</small><h3>你的音乐，<br/>由你定义。</h3><p>本地音乐、在线音源与个人歌单，统一管理。</p></div><div className="feature-disc">♫</div></section>
    <div className="mini-player"><div className="mini-cover">♫</div><div className="mini-meta"><b>{title}</b><small>{artist}</small></div><button className="play-button" disabled={!connected || busy} onClick={() => control(player.playing ? 'player.pause' : 'player.resume')}>{player.playing ? 'Ⅱ' : '▶'}</button><button className="play-button next-button" disabled={!connected || busy} onClick={() => control('player.next')}>»</button></div>
    <nav className="tabbar">{tabs.map(item => <button key={item.id} className={tab === item.id ? 'tab active' : 'tab'} onClick={() => loadTab(item.id)}><span>{item.icon}</span><small>{item.label}</small></button>)}</nav>
    <footer>DESIGNED FOR THE WAY YOU LISTEN <span>·</span> LX MUSIC</footer>
  </main>;
}
