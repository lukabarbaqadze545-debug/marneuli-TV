'use client';

import { ArrowUpRight, ChevronLeft, ChevronRight, Download, Pause, Play, Plus, Search, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { languageLabels, languages, type Lang } from '@/lib/data';
import { initialMedia, loadMedia, mediaClips, mediaStages, mediaStorage, samples, subtitleFile, subtitleLanguages, timestamp, type Cue, type MediaEdit, type MediaStage, type SubtitleLang } from '@/lib/media';
import { write } from '@/lib/storage';
import { Brand, Empty, Image, LanguageSwitcher, useCopy, useLanguage, useText } from './ui';

const workspaceTabs = ['Transcript', 'Translation', 'Short-form'] as const;
type MediaTab = typeof workspaceTabs[number];

export function MediaStudio() {
  const tx = useCopy();
  const t = useText();
  const interfaceLanguage = useLanguage();
  const [library, setLibrary] = useState(initialMedia);
  const [clipId, setClipId] = useState(mediaClips[0].id);
  const [tab, setTab] = useState<MediaTab>('Transcript');
  const [search, setSearch] = useState('');
  const [captionLanguage, setLanguage] = useState<SubtitleLang>();
  const [sourceLanguage, setSourceLanguage] = useState<Lang>();
  const source = sourceLanguage ?? interfaceLanguage;
  const language = captionLanguage && captionLanguage !== source ? captionLanguage : (source === 'ka' ? 'az' : 'ka');
  const [captions, setCaptions] = useState(true);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [notice, setNotice] = useState('');
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => setLibrary(loadMedia()), []);
  const clip = mediaClips.find(item => item.id === clipId)!;
  const edit = library[clipId];
  const matching = mediaClips.filter(item => [...item.title, item.town, tx(item.town)].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  const active = edit.cues.find(cue => time >= cue.start && time < cue.end);
  const cue = edit.cues.find(item => item.id === selected) ?? active ?? edit.cues[0];
  const isShort = tab === 'Short-form';
  const sorted = [...edit.cues].sort((a,b) => a.start - b.start);
  const valid = sorted.every((item, index) => Number.isFinite(item.start) && Number.isFinite(item.end) && item.start >= 0 &&
    item.start < item.end && item.end <= clip.duration && (!index || item.start >= sorted[index - 1].end));
  const rangeValid = edit.from >= 0 && edit.from < edit.to && edit.to <= clip.duration;
  const validCaptions = edit.cues.some(item => item.text.ka.trim() || item.text.az.trim());

  function update(next: MediaEdit, revise = false) {
    const latest = loadMedia();
    const changed = { ...latest, [clipId]: revise ? { ...next, stage: 'Draft' as const } : next };
    write(mediaStorage, changed);
    setLibrary(changed);
    setNotice('');
  }
  function seek(value: number) {
    const position = Math.max(0, Math.min(clip.duration, value));
    if (video.current) video.current.currentTime = position;
    setTime(position);
  }
  function selectCue(item: Cue) { setSelected(item.id); seek(item.start); }
  function setCue(item: Cue) { update({ ...edit, cues: edit.cues.map(c => c.id === item.id ? item : c) }, true); }
  function openClip(id: string) {
    setClipId(id); setPlaying(false); setTime(0); setSelected(undefined); setNotice('');
  }
  async function togglePlayback() {
    const player = video.current;
    if (!player) return;
    if (!player.paused) { player.pause(); return; }
    if (isShort && rangeValid && (player.currentTime < edit.from || player.currentTime >= edit.to)) seek(edit.from);
    try { await player.play(); } catch { setNotice('Playback could not start.'); }
  }
  function addCue() {
    const start = Math.max(0, Math.min(clip.duration - 0.1, time));
    const item = { id: crypto.randomUUID(), start: Number(start.toFixed(2)), end: Math.min(clip.duration, Number((start + 1.5).toFixed(2))), text: { en: '', ka: '', az: '', ru: '' } };
    update({ ...edit, cues: [...edit.cues, item] }, true);
    setSelected(item.id);
  }
  function setStage(stage: MediaStage) {
    if (stage !== 'Draft' && (!valid || !validCaptions || !rangeValid)) {
      setNotice('Check cue timing, clip range and subtitle text before review.');
      return;
    }
    update({ ...edit, stage, published: stage === 'Published' ? sorted : edit.published });
    setNotice(stage === 'Published' ? 'Published to the video archive in this browser.' : 'Editorial status updated.');
  }
  function exportFile(format: 'srt' | 'vtt') {
    if (!valid || !sorted.some(item => item.text[language].trim())) {
      setNotice('Add subtitles in the selected language and check cue timing before export.');
      return;
    }
    const file = new Blob([subtitleFile(sorted, language, format)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${clipId}.${language}.${format}`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice(format === 'srt' ? 'SRT file exported.' : 'VTT file exported.');
  }

  return <div className="media-desk">
    <header className="media-top">
      <Brand light/>
      <span>{tx('Media Studio')}</span>
      <div><LanguageSwitcher/><Link className="text-link" href="/dashboard">{tx('Editorial dashboard')} <ArrowUpRight size={15}/></Link></div>
    </header>
    <main className="media-wrap">
      <div className="media-heading">
        <div><div className="eyebrow">{tx('VIDEO PRODUCTION')}</div><h1>{tx('Media Studio')}</h1><p>{tx('Prepare regional video, multilingual subtitles and short-form cuts.')}</p></div>
        <div className="media-actions">
          <button className="button secondary" onClick={() => exportFile('srt')}><Download size={16}/>{tx('Export SRT')}</button>
          <button className="button secondary" onClick={() => exportFile('vtt')}><Download size={16}/>{tx('Export VTT')}</button>
        </div>
      </div>
      <div className="media-layout">
        <aside className="media-panel media-archive">
          <div className="media-panel-head"><h2>{tx('Archive')}</h2><span>{matching.length}</span></div>
          <label className="input-icon"><Search size={16}/><input aria-label={tx('Search video archive')} placeholder={tx('Search video archive')} value={search} onChange={event => setSearch(event.target.value)}/></label>
          <div className="media-asset-list">{matching.map(item => <button key={item.id} className="media-asset" aria-pressed={clipId === item.id} onClick={() => openClip(item.id)}>
            <Image name={item.image} alt=""/><span>{t(item.title)}<small>{tx(item.town)} · {timestamp(item.duration).slice(3,8)}</small></span>
          </button>)}</div>
          {!matching.length && <Empty>{tx('No matching videos.')}</Empty>}
          <Link className="text-link media-archive-link" href="/archive">{tx('Open public archive')} <ArrowUpRight size={15}/></Link>
        </aside>
        <section className="media-panel media-edit">
          <div className="media-panel-head"><div><span className="eyebrow">{tx(isShort && edit.vertical ? 'VERTICAL PREVIEW' : 'SOURCE MONITOR')}</span><h2>{t(clip.title)}</h2></div><span className="media-ratio">{isShort && edit.vertical ? '9:16' : '16:9'}</span></div>
          <div className="edit-player-shell">
            <div className={isShort && edit.vertical ? 'edit-player portrait' : 'edit-player'}>
              <video aria-label={t(clip.title)} key={clip.id} ref={video} poster={`/media/${clip.image}.webp`} src={`/media/${clip.id}.mp4`} playsInline preload="metadata"
                onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onTimeUpdate={event => {
                  const position = event.currentTarget.currentTime;
                  if (isShort && rangeValid && position >= edit.to && edit.to < clip.duration) {
                    event.currentTarget.pause(); seek(edit.to);
                  } else setTime(position);
                }}/>
              {captions && active?.text[language] && <div className="subtitle-overlay" lang={language}>{active.text[language]}</div>}
            </div>
          </div>
          <div className="media-transport">
            <button className="icon-btn" onClick={() => seek(time - 1)} aria-label={tx('Back one second')}><ChevronLeft size={18}/></button>
            <button className="icon-btn media-play" onClick={togglePlayback} aria-label={tx(playing ? 'Pause' : 'Play')}>{playing ? <Pause size={18}/> : <Play size={18}/>}</button>
            <button className="icon-btn" onClick={() => seek(time + 1)} aria-label={tx('Forward one second')}><ChevronRight size={18}/></button>
            <output>{timestamp(time).slice(3)} / {timestamp(clip.duration).slice(3,8)}</output>
            <button className="subtitle-toggle" aria-pressed={captions} onClick={() => setCaptions(!captions)}>{tx('Subtitles')}</button>
          </div>
          <div className="edit-timeline">
            <div className="timeline-heading"><h3>{tx('Editing timeline')}</h3><span>{tx(isShort ? 'Clip range' : 'Subtitle cues')}</span></div>
            <input type="range" aria-label={tx('Timeline playhead')} min="0" max={clip.duration} step=".01" value={time} onChange={event => seek(Number(event.target.value))}/>
            <div className="timeline-ticks">{[0, .25, .5, .75, 1].map(fraction => <span key={fraction}>{timestamp(fraction * clip.duration).slice(3,8)}</span>)}</div>
            <div className="timeline-track" aria-label={tx(isShort ? 'Clip range' : 'Subtitle cues')}>{isShort && rangeValid
              ? <div className="timeline-clip" style={{ left: `${edit.from / clip.duration * 100}%`, width: `${(edit.to - edit.from) / clip.duration * 100}%` }}/>
              : sorted.map((item,index) => <button key={item.id} aria-pressed={cue?.id === item.id}
              onClick={() => selectCue(item)} aria-label={`${tx('Cue')} ${index + 1}`}
              style={{ left: `${Math.max(0, Math.min(99, item.start / clip.duration * 100))}%`, width: `${Math.max(4, Math.min(100, (item.end - item.start) / clip.duration * 100))}%` }}>{index + 1}</button>)}</div>
          </div>
        </section>
        <aside className="media-panel media-inspector">
          <div className="media-panel-head"><h2>{tx('Editor')}</h2><span className="media-stage">{tx(edit.stage)}</span></div>
          <div className="media-tabs" role="group" aria-label={tx('Editing tools')}>{workspaceTabs.map(item => <button key={item} aria-pressed={tab === item}
            onClick={() => setTab(item)}>{tx(item)}</button>)}</div>
          <div className="media-fields">
            {isShort ? <>
              <p>{tx('Set an in and out point and preview the cut in a vertical frame.')}</p>
              <button className="button secondary" aria-pressed={edit.vertical} onClick={() => update({ ...edit, vertical: !edit.vertical })}>{tx('Vertical preview')} · 9:16</button>
              <div className="media-time-fields">{(['from','to'] as const).map(key => <label key={key}>{tx(key === 'from' ? 'In point (s)' : 'Out point (s)')}
                <input type="number" aria-label={tx(key === 'from' ? 'In point (s)' : 'Out point (s)')} min="0" max={clip.duration} step=".01" value={edit[key]} onChange={event => update({ ...edit, [key]: Number(event.target.value) }, true)}/>
                <button className="text-link" onClick={() => update({ ...edit, [key]: Number(time.toFixed(2)) }, true)}>{tx('Set from playhead')}</button>
              </label>)}</div>
              <p>{tx('Clip settings are saved locally for preview and review.')}</p>
              {!rangeValid && <p role="alert">{tx('The out point must follow the in point and stay within the clip.')}</p>}
            </> : <>
              <div className="media-time-fields">
                <label>{tx('Source language')}<select aria-label={tx('Source language')} value={source} onChange={event => {
                  const next = event.target.value as Lang;
                  setSourceLanguage(next);
                  if (next === language) setLanguage(subtitleLanguages.find(item => item !== next));
                }}>{languages.map(item => <option key={item} value={item}>{languageLabels[item]}</option>)}</select></label>
                <label>{tx('Subtitle language')}<select aria-label={tx('Subtitle language')} value={language} onChange={event => setLanguage(event.target.value as SubtitleLang)}>
                  {subtitleLanguages.map(item => <option key={item} value={item} disabled={tab === 'Translation' && item === source}>{languageLabels[item]}</option>)}</select></label>
              </div>
              <div className="cue-list">{sorted.map((item,index) => <button key={item.id} aria-pressed={cue?.id === item.id} onClick={() => selectCue(item)}>
                <span>{tx('Cue')} {index + 1}</span><time>{timestamp(item.start).slice(3)} – {timestamp(item.end).slice(3)}</time></button>)}</div>
              {cue && <>
                <div className="media-time-fields"><label>{tx('Start (s)')}<input type="number" step=".01" min="0" max={clip.duration} value={cue.start} onChange={event => setCue({ ...cue, start: Number(event.target.value) })}/></label>
                  <label>{tx('End (s)')}<input type="number" step=".01" min="0" max={clip.duration} value={cue.end} onChange={event => setCue({ ...cue, end: Number(event.target.value) })}/></label></div>
                <div className={tab === 'Translation' ? 'translation-pair' : ''}>
                  <label>{tx(tab === 'Translation' ? 'Source transcript' : 'Transcript text')}<textarea aria-label={tx(tab === 'Translation' ? 'Source transcript' : 'Transcript text')} lang={source} value={cue.text[source]} onChange={event => setCue({ ...cue, text: { ...cue.text, [source]: event.target.value } })}/></label>
                  {tab === 'Translation' && <label>{tx('Translation')}<textarea aria-label={tx('Translation')} lang={language} value={cue.text[language]}
                    onChange={event => setCue({ ...cue, text: { ...cue.text, [language]: event.target.value } })}/></label>}
                </div>
              </>}
              <div className="media-actions"><button className="text-link" onClick={addCue}><Plus size={15}/>{tx('Add cue')}</button>{cue &&
                <button className="text-link" onClick={() => { update({ ...edit, cues: edit.cues.filter(item => item.id !== cue.id) }, true); setSelected(undefined); }}><Trash2 size={14}/>{tx('Delete cue')}</button>}</div>
              {!valid && <p role="alert">{tx('Cues must fit the clip and must not overlap.')}</p>}
            </>}
          </div>
          <div className="media-review">
            <h3>{tx('Editorial review')}</h3>
            <div className="media-actions">{mediaStages[edit.stage].map(stage => <button key={stage} className={stage === 'Draft' ? 'button secondary' : 'button'}
              onClick={() => setStage(stage)}>{tx(({ Draft:'Return to draft', 'In review':'Submit for review', Approved:'Approve', Published:'Publish' })[stage])}</button>)}</div>
            {edit.published && <Link className="text-link" href={`/archive?video=${clipId}`}>{tx('View published video')} <ArrowUpRight size={14}/></Link>}
          </div>
        </aside>
      </div>
      <div className="media-simulation"><div><strong>{tx('Simulated AI tools')}</strong><p>{tx('This demo uses a bundled sample transcript. No transcription or translation service is connected.')}</p></div>
        <button className="button secondary" onClick={() => {
          const scripted = samples(clipId);
          if (edit.cues.length && !edit.cues.every((item, index) => JSON.stringify(item) === JSON.stringify(scripted[index]))) {
            setNotice('Remove edited cues before loading the sample transcript.');
            return;
          }
          update({ ...edit, cues: scripted }, true); setSelected(undefined); setNotice('Sample transcript loaded.');
        }}>{tx('Load sample transcript')}</button>
      </div>
      {notice && <p className="media-status" role="status">{tx(notice)}</p>}
    </main>
  </div>;
}
