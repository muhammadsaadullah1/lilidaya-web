import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Camera,
  Check,
  Clock3,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Mic,
  Square,
  Trash2,
  UserRound,
  Video,
  X,
  Plus,
  Tag as TagIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, uploadFile } from '../lib/supabase';
import { MEMORY_TYPES, MOODS, type MemoryType, type Mood, type Person, type Tag } from '../types';
import { iconFor } from '../components/icons';
import { cn, formatEntryDate, localDateStr } from '../lib/utils';
import { useToast } from '../context/ToastContext';

type AttachmentKind = 'image' | 'video' | 'voice';
interface Attachment {
  id: string;
  kind: AttachmentKind;
  file: File | Blob;
  previewUrl?: string;
  duration?: number;
  name?: string;
}

export default function CreateMemoryPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();
  const { type } = useParams<{ type: string }>();

  const memoryType: MemoryType = (MEMORY_TYPES.find((t) => t.key === type)?.key as MemoryType) || 'diary';
  const typeInfo = MEMORY_TYPES.find((t) => t.key === memoryType) || MEMORY_TYPES[1];
  const TypeIcon = iconFor(typeInfo.icon);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<Mood | undefined>();
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [titleError, setTitleError] = useState(false);
  const [saving, setSaving] = useState(false);

  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [allPeople, setAllPeople] = useState<Person[]>([]);
  const [selectedPeople, setSelectedPeople] = useState<Person[]>([]);
  const [newPersonInput, setNewPersonInput] = useState('');

  const [location, setLocation] = useState<{ lat: number; lng: number; name?: string } | null>(null);
  const [locating, setLocating] = useState(false);

  const [isCapsule, setIsCapsule] = useState(false);
  const [capsuleDate, setCapsuleDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return localDateStr(d);
  });

  const [recording, setRecording] = useState(false);
  const [recElapsed, setRecElapsed] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const elapsedRef = useRef(0);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const today = useMemo(() => localDateStr(), []);
  const minCapsuleDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return localDateStr(d);
  }, []);

  useEffect(() => {
    if (!user) return;
    Promise.all([db.getTags(user.id), db.getPeople(user.id)])
      .then(([t, p]) => {
        setAllTags((t.data || []) as Tag[]);
        setAllPeople((p.data || []) as Person[]);
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      elapsedRef.current += 1;
      setRecElapsed(elapsedRef.current);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      attachments.forEach((a) => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addFiles = (files: FileList | null, kind: 'image' | 'video') => {
    if (!files) return;
    const next: Attachment[] = Array.from(files).map((file) => ({
      id: Math.random().toString(36).slice(2),
      kind,
      file,
      previewUrl: kind === 'image' ? URL.createObjectURL(file) : undefined,
      name: file.name,
    }));
    setAttachments((prev) => [...prev, ...next]);
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const att = prev.find((a) => a.id === id);
      if (att?.previewUrl) URL.revokeObjectURL(att.previewUrl);
      return prev.filter((a) => a.id !== id);
    });
  };

  const toggleTag = (tag: Tag) =>
    setSelectedTags((prev) => (prev.some((t) => t.id === tag.id) ? prev.filter((t) => t.id !== tag.id) : [...prev, tag]));

  const togglePerson = (p: Person) =>
    setSelectedPeople((prev) =>
      prev.some((x) => x.id === p.id) ? prev.filter((x) => x.id !== p.id) : [...prev, p],
    );

  const addTag = async () => {
    const name = newTagInput.trim();
    if (!user || !name) return;
    const { data } = await db.createTag(user.id, name);
    if (data) {
      const tag = data as Tag;
      setAllTags((prev) => [...prev, tag]);
      setSelectedTags((prev) => [...prev, tag]);
      setNewTagInput('');
    }
  };

  const addPerson = async () => {
    const name = newPersonInput.trim();
    if (!user || !name) return;
    const { data } = await db.createPerson(user.id, name);
    if (data) {
      const person = data as Person;
      setAllPeople((prev) => [...prev, person]);
      setSelectedPeople((prev) => [...prev, person]);
      setNewPersonInput('');
    }
  };

  const addLocation = async () => {
    if (!('geolocation' in navigator)) {
      toast('Location is not supported in this browser.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let name: string | undefined;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14`,
            { headers: { Accept: 'application/json' } },
          );
          if (res.ok) {
            const j = await res.json();
            name = (j.display_name || '')
              .split(',')
              .slice(0, 3)
              .map((s: string) => s.trim())
              .filter(Boolean)
              .join(', ');
          }
        } catch {
          /* name stays undefined */
        }
        setLocation({ lat, lng, name: name || undefined });
        setLocating(false);
      },
      () => {
        toast('Location permission denied. Enable it in your browser settings.', 'error');
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };

  const startRecording = async () => {
    if (recording) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      elapsedRef.current = 0;
      setRecElapsed(0);
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (blob.size > 0) {
          setAttachments((prev) => [
            ...prev,
            {
              id: Math.random().toString(36).slice(2),
              kind: 'voice',
              file: blob,
              duration: elapsedRef.current,
            },
          ]);
        }
        setRecording(false);
      };
      rec.start();
      recorderRef.current = rec;
      setRecording(true);
    } catch {
      toast('Microphone access is needed to record voice notes.', 'error');
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    recorderRef.current = null;
  };

  const save = async () => {
    if (!user) return;
    if (!title.trim()) {
      setTitleError(true);
      toast('Give your memory a title.', 'error');
      return;
    }
    if (!content.trim() && attachments.length === 0) {
      toast('Write something or attach media.', 'error');
      return;
    }
    setTitleError(false);
    setSaving(true);
    try {
      const uploaded: { url: string; type: 'image' | 'video' | 'audio'; dur?: number }[] = [];
      for (const att of attachments) {
        try {
          const mediaType = att.kind === 'voice' ? 'audio' : att.kind === 'video' ? 'video' : 'image';
          const url = await uploadFile(att.file, user.id, mediaType);
          uploaded.push({ url, type: mediaType, dur: att.duration });
        } catch (e: any) {
          toast(e?.message || 'Upload failed for one attachment.', 'error');
        }
      }

      const entryTime = new Date().toTimeString().split(' ')[0];
      let thumbUrl: string | null = null;
      const firstImage = uploaded.find((u) => u.type === 'image');
      if (firstImage) thumbUrl = firstImage.url;

      const { data, error } = await db.createJournalEntry(user.id, {
        title: title.trim(),
        content: content.trim() || '',
        type: memoryType,
        entry_date: today,
        entry_time: entryTime,
        mood: mood || null,
        media_url: uploaded[0]?.url || null,
        thumbnail_url: thumbUrl,
        tags: selectedTags.map((t) => ({ id: t.id, name: t.name })),
        people: selectedPeople.map((p) => ({ id: p.id, name: p.name })),
        capsule_open_date: isCapsule ? new Date(capsuleDate + 'T09:00:00').toISOString() : null,
        location_name: location?.name || null,
        location_lat: location?.lat ?? null,
        location_lng: location?.lng ?? null,
      });

      if (error) throw error;

      if (data) {
        for (const [idx, u] of uploaded.entries()) {
          await db.addJournalMedia(data.id, {
            media_type: u.type,
            media_url: u.url,
            thumbnail_url: u.type === 'image' ? u.url : null,
            duration: u.dur || null,
            position: idx,
          });
          await db.addMemoryBlock(data.id, {
            block_type: u.type,
            media_url: u.url,
            thumbnail_url: u.type === 'image' ? u.url : null,
            duration: u.dur || null,
            position: idx,
            size: u.type === 'image' ? 'full' : 'medium',
          });
        }
        if (isCapsule) {
          await db.createCapsule(user.id, data.id, capsuleDate);
        }
        toast('Memory saved 🌸', 'success');
        nav(`/memory/${data.id}`, { replace: true });
      }
    } catch (e: any) {
      toast(e?.message || 'Could not save this memory. Try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const canSave = title.trim().length > 0 && (content.trim().length > 0 || attachments.length > 0);

  return (
    <div className="mx-auto max-w-3xl animate-fadeUp">
      {/* Header */}
      <div className="sticky top-0 z-30 -mx-4 mb-6 flex items-center justify-between gap-2 border-b border-white/[0.06] bg-ink/85 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-10 lg:px-10">
        <button onClick={() => nav(-1)} className="icon-btn" aria-label="Close">
          <ArrowLeft size={20} />
        </button>
        <p className="min-w-0 truncate text-center text-sm text-muted">{formatEntryDate(today)}</p>
        <button
          onClick={save}
          disabled={!canSave || saving}
          className={cn(
            'flex h-10 items-center gap-1.5 rounded-full px-5 text-sm font-semibold transition',
            canSave ? 'bg-sakura text-ink hover:bg-sakura-light' : 'cursor-not-allowed text-faint',
          )}
        >
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
          {saving ? 'Saving' : 'Save'}
        </button>
      </div>

      {/* Type badge */}
      <span
        className="mb-4 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold"
        style={{ backgroundColor: typeInfo.color + '18', borderColor: typeInfo.color + '40', color: typeInfo.color }}
      >
        <TypeIcon size={14} />
        {typeInfo.label}
      </span>

      {/* Title */}
      <div className="mb-4">
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setTitleError(false);
          }}
          placeholder="Give this memory a title"
          autoFocus
          className={cn(
            'w-full border-none bg-transparent font-serif text-2xl italic text-cream outline-none placeholder:not-italic placeholder:text-faint sm:text-3xl',
            titleError && 'text-[#E88899] placeholder:text-[#E88899]/60',
          )}
        />
        {titleError && <p className="mt-1 text-xs font-medium text-[#E88899]">A title is required</p>}
      </div>

      {/* Moods */}
      <div className="no-scrollbar -mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1">
        {MOODS.map((m) => {
          const selected = mood === m.key;
          return (
            <button
              key={m.key}
              onClick={() => setMood(selected ? undefined : m.key)}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition',
                selected
                  ? 'ring-1 ring-inset'
                  : 'border-ink-border bg-ink-card text-muted hover:border-white/15',
              )}
              style={
                selected
                  ? { backgroundColor: m.color + '20', borderColor: m.color, color: m.color }
                  : undefined
              }
            >
              <span className="text-base">{m.emoji}</span>
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Attachment previews */}
      {attachments.length > 0 && (
        <div className="mb-5 flex gap-2.5 overflow-x-auto pb-1">
          {attachments.map((att) => (
            <div key={att.id} className="relative shrink-0">
              {att.kind === 'image' && att.previewUrl ? (
                <img src={att.previewUrl} alt="attachment" className="h-24 w-24 rounded-2xl object-cover" />
              ) : att.kind === 'video' ? (
                <div className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-2xl border border-ink-border bg-ink-input text-sakura">
                  <Video size={22} />
                  <span className="max-w-[80px] truncate px-1 text-[9px] text-muted">{att.name || 'Video'}</span>
                </div>
              ) : (
                <div className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-2xl border border-ink-border bg-ink-input text-sakura">
                  <Mic size={20} />
                  <span className="text-[9px] text-muted">{att.duration || 0}s</span>
                </div>
              )}
              <button
                onClick={() => removeAttachment(att.id)}
                className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-ink-border bg-ink-card text-muted transition hover:text-[#E88899]"
                aria-label="Remove attachment"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tags */}
      <div className="mb-4">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted">
          <TagIcon size={12} /> Tags
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {allTags.map((tag) => {
            const selected = selectedTags.some((t) => t.id === tag.id);
            return (
              <button key={tag.id} onClick={() => toggleTag(tag)} className={cn('chip', selected && 'chip-active')}>
                #{tag.name}
              </button>
            );
          })}
          <div className="flex items-center rounded-full border border-ink-border bg-ink-input px-3">
            <input
              value={newTagInput}
              onChange={(e) => setNewTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="+ New tag"
              className="h-8 w-20 bg-transparent text-xs text-cream outline-none placeholder:text-faint"
            />
            {newTagInput.trim() && (
              <button onClick={addTag} className="ml-1 text-sakura" aria-label="Add tag">
                <Plus size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* People */}
      <div className="mb-4">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted">
          <UserRound size={12} /> People
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {allPeople.map((p) => {
            const selected = selectedPeople.some((x) => x.id === p.id);
            return (
              <button
                key={p.id}
                onClick={() => togglePerson(p)}
                className={cn(
                  'chip',
                  selected && 'border-lavender/60 bg-lavender/15 text-lavender',
                )}
              >
                <UserRound size={11} />
                {p.name}
              </button>
            );
          })}
          <div className="flex items-center rounded-full border border-ink-border bg-ink-input px-3">
            <input
              value={newPersonInput}
              onChange={(e) => setNewPersonInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addPerson();
                }
              }}
              placeholder="+ Add person"
              className="h-8 w-24 bg-transparent text-xs text-cream outline-none placeholder:text-faint"
            />
            {newPersonInput.trim() && (
              <button onClick={addPerson} className="ml-1 text-lavender" aria-label="Add person">
                <Plus size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Location chip */}
      {location && (
        <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-mint/30 bg-mint/10 px-3.5 py-1.5 text-xs font-semibold text-mint">
          <MapPin size={13} />
          <span className="truncate">
            {location.name || `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}
          </span>
          <button onClick={() => setLocation(null)} className="text-muted hover:text-cream" aria-label="Remove location">
            <X size={13} />
          </button>
        </div>
      )}

      {/* Content */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What's on your mind?"
        rows={8}
        className="textarea min-h-[200px]"
      />

      {/* Time capsule */}
      <div className="card mt-4 flex items-center gap-3.5 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gold/10 text-gold">
          <Clock3 size={19} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-cream">Time capsule</p>
          <p className="mt-0.5 text-xs text-muted">Lock this memory until a future date</p>
        </div>
        <button
          onClick={() => setIsCapsule(!isCapsule)}
          className={cn(
            'relative h-7 w-12 shrink-0 rounded-full transition',
            isCapsule ? 'bg-sakura' : 'bg-ink-input',
          )}
          role="switch"
          aria-checked={isCapsule}
        >
          <span
            className={cn(
              'absolute top-1 h-5 w-5 rounded-full bg-ink transition-all',
              isCapsule ? 'left-6' : 'left-1',
            )}
          />
        </button>
      </div>

      {isCapsule && (
        <div className="mt-2.5 flex items-center gap-3 rounded-2xl border border-ink-border bg-ink-card px-4 py-3">
          <CalendarDays size={17} className="text-gold" />
          <label className="text-sm text-muted">Opens on</label>
          <input
            type="date"
            value={capsuleDate}
            min={minCapsuleDate}
            onChange={(e) => e.target.value && setCapsuleDate(e.target.value)}
            className="ml-auto rounded-xl border border-ink-border bg-ink-input px-3 py-2 text-sm text-cream outline-none focus:border-sakura/60 [color-scheme:dark]"
          />
        </div>
      )}

      {/* Recording bar */}
      {recording && (
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#E88899]/30 bg-[#E88899]/10 px-4 py-3">
          <span className="h-2.5 w-2.5 animate-pulseSoft rounded-full bg-[#E88899]" />
          <p className="flex-1 text-sm font-semibold text-[#E88899]">
            Recording {Math.floor(recElapsed / 60)}:{String(recElapsed % 60).padStart(2, '0')}
          </p>
          <button
            onClick={stopRecording}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E88899] text-white"
            aria-label="Stop recording"
          >
            <Square size={12} />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="card mt-5 grid grid-cols-5 gap-1 p-2">
        {[
          {
            icon: ImageIcon,
            label: 'Photo',
            action: () => imageInputRef.current?.click(),
          },
          {
            icon: Camera,
            label: 'Camera',
            action: () => cameraInputRef.current?.click(),
          },
          {
            icon: Video,
            label: 'Video',
            action: () => videoInputRef.current?.click(),
          },
          {
            icon: MapPin,
            label: locating ? 'Locating…' : location ? 'Located' : 'Location',
            action: addLocation,
            active: !!location,
          },
          {
            icon: recording ? Square : Mic,
            label: recording ? 'Stop' : 'Voice',
            action: recording ? stopRecording : startRecording,
            active: recording,
          },
        ].map((b) => {
          const Icon = b.icon;
          return (
            <button
              key={b.label}
              onClick={b.action}
              className="flex flex-col items-center gap-1 rounded-2xl py-2.5 transition hover:bg-white/[0.04]"
            >
              <span
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-xl',
                  b.active ? 'bg-[#E88899]/15 text-[#E88899]' : 'bg-ink-input text-muted',
                )}
              >
                <Icon size={18} />
              </span>
              <span className={cn('text-[10px] font-medium', b.active ? 'text-[#E88899]' : 'text-faint')}>
                {b.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Hidden file inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          addFiles(e.target.files, 'image');
          e.target.value = '';
        }}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          addFiles(e.target.files, 'image');
          e.target.value = '';
        }}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        hidden
        onChange={(e) => {
          addFiles(e.target.files, 'video');
          e.target.value = '';
        }}
      />
    </div>
  );
}
