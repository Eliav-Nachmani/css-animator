
import { AlertCircle, Check, CloudUpload, Folder, Layers, Loader2, RefreshCw, Settings2, X, Sparkles, Zap, Activity, Sun, Moon, Cloud, Sliders, MoveVertical, MoveHorizontal, Repeat, GripVertical, Search, ChevronRight, Home, ArrowLeft, FileCode, Lock, Unlock, Download, Pencil, Save, ExternalLink, Link as LinkIcon, ChevronDown, Clock, RotateCcw, Monitor, Type, File, Maximize2, Minimize2, RefreshCcw, ChevronUp, Search as SearchIcon } from 'lucide-react';
import React, { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { getCleanFilename, getUniqueFilename, sanitizePathSegment } from '../utils/htmlHelpers';

const DEFAULT_WEBHOOK = 'https://upload-image-432677421246.us-central1.run.app';

const ANIMATION_CSS = `
  @keyframes spin-cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes spin-ccw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
  @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(var(--pulse-intensity, 1.1)); } }
  @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(var(--float-dist, -20px)); } }
  @keyframes vibrate { 0% { transform: translate(0,0); } 25% { transform: translate(var(--vib-dist, 2px), calc(-1 * var(--vib-dist, 2px))); } 50% { transform: translate(calc(-1 * var(--vib-dist, 2px)), var(--vib-dist, 2px)); } 75% { transform: translate(var(--vib-dist, 2px), var(--vib-dist, 2px)); } 100% { transform: translate(0,0); } }
  @keyframes shake { 0%, 100% { transform: translateX(0); } 10%, 30%, 50%, 70%, 90% { transform: translateX(calc(-1 * var(--vib-dist, 5px))); } 20%, 40%, 60%, 80% { transform: translateX(var(--vib-dist, 5px)); } }
  @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(var(--bounce-dist, -40px)); } }
  @keyframes slide-up { 0% { transform: translateY(var(--slide-start, 100px)); } 100% { transform: translateY(var(--slide-end, 0px)); } }
  @keyframes slide-down { 0% { transform: translateY(var(--slide-start, -100px)); } 100% { transform: translateY(var(--slide-end, 0px)); } }
  @keyframes slide-left { 0% { transform: translateX(var(--slide-start, 100px)); } 100% { transform: translateX(var(--slide-end, 0px)); } }
  @keyframes slide-right { 0% { transform: translateX(var(--slide-start, -100px)); } 100% { transform: translateX(var(--slide-end, 0px)); } }
  @keyframes zoom-in { 0% { transform: scale(0); } 100% { transform: scale(1); } }
  @keyframes zoom-out { 0% { transform: scale(2); } 100% { transform: scale(1); } }
  @keyframes expand { 0% { transform: scale(var(--expand-start, 0)); } 100% { transform: scale(1); } }
  @keyframes shrink { 0% { transform: scale(1); } 100% { transform: scale(var(--shrink-end, 0)); } }
  @keyframes flip-3d { 0% { transform: perspective(400px) rotateY(0); } 100% { transform: perspective(400px) rotateY(360deg); } }
  @keyframes glitch { 0% { clip-path: inset(20% 0 30% 0); } 20% { clip-path: inset(60% 0 10% 0); } 40% { clip-path: inset(40% 0 50% 0); } 60% { clip-path: inset(80% 0 5% 0); } 80% { clip-path: inset(10% 0 70% 0); } 100% { clip-path: inset(30% 0 20% 0); } }
  @keyframes fade-pulse { 0%, 100% { opacity: 1; } 50% { opacity: var(--opacity-intensity, 0.2); } }
  @keyframes fade-in { 0% { opacity: 0; } 100% { opacity: 1; } }
  @keyframes fade-out { 0% { opacity: 1; } 100% { opacity: 0; } }
  @keyframes swing { 0% { transform: rotate(var(--swing-deg, 15deg)); } 50% { transform: rotate(calc(-1 * var(--swing-deg, 15deg))); } 100% { transform: rotate(var(--swing-deg, 15deg)); } }
  @keyframes heartbeat { 0% { transform: scale(1); } 14% { transform: scale(var(--pulse-intensity, 1.3)); } 28% { transform: scale(1); } 42% { transform: scale(var(--pulse-intensity, 1.3)); } 70% { transform: scale(1); } }
  @keyframes blur-in { 0% { filter: blur(var(--blur-amount, 10px)); opacity: 0; } 100% { filter: blur(0); opacity: 1; } }
  @keyframes blur-out { 0% { filter: blur(0); opacity: 1; } 100% { filter: blur(var(--blur-amount, 10px)); opacity: 0; } }
  @keyframes wobble { 0% { transform: translateX(0%); } 15% { transform: translateX(calc(-1 * var(--vib-dist, 10px))) rotate(-5deg); } 30% { transform: translateX(calc(0.8 * var(--vib-dist, 10px))) rotate(3deg); } 45% { transform: translateX(calc(-0.6 * var(--vib-dist, 10px))) rotate(-3deg); } 60% { transform: translateX(calc(0.4 * var(--vib-dist, 10px))) rotate(2deg); } 75% { transform: translateX(calc(-0.2 * var(--vib-dist, 10px))) rotate(-1deg); } 100% { transform: translateX(0%); } }
  @keyframes roll-in { 0% { transform: translateX(-100%) rotate(-120deg); opacity: 0; } 100% { transform: translateX(0px) rotate(0deg); opacity: 1; } }
  @keyframes roll-out { 0% { transform: translateX(0px) rotate(0deg); opacity: 1; } 100% { transform: translateX(100%) rotate(120deg); opacity: 0; } }
  @keyframes rubber-band { 0% { transform: scale3d(1, 1, 1); } 30% { transform: scale3d(var(--pulse-intensity, 1.25), 0.75, 1); } 40% { transform: scale3d(0.75, var(--pulse-intensity, 1.25), 1); } 50% { transform: scale3d(1.15, 0.85, 1); } 65% { transform: scale3d(0.95, 1.05, 1); } 75% { transform: scale3d(1.05, 0.95, 1); } 100% { transform: scale3d(1, 1, 1); } }
  @keyframes tada { 0% { transform: scale3d(1, 1, 1); } 10%, 20% { transform: scale3d(.9, .9, .9) rotate3d(0, 0, 1, -3deg); } 30%, 50%, 70%, 90% { transform: scale3d(var(--pulse-intensity, 1.1), var(--pulse-intensity, 1.1), var(--pulse-intensity, 1.1)) rotate3d(0, 0, 1, 3deg); } 40%, 60%, 80% { transform: scale3d(var(--pulse-intensity, 1.1), var(--pulse-intensity, 1.1), var(--pulse-intensity, 1.1)) rotate3d(0, 0, 1, -3deg); } 100% { transform: scale3d(1, 1, 1); } }
`;

type AnimationType = 
  | 'fade-in' | 'fade-out' 
  | 'slide-up' | 'slide-down' 
  | 'slide-left' | 'slide-right' 
  | 'zoom-in' | 'zoom-out' 
  | 'expand' | 'shrink' 
  | 'blur-in' | 'blur-out' 
  | 'roll-in' | 'roll-out'
  | 'pulse' | 'heartbeat' 
  | 'fade-pulse' | 'float' 
  | 'bounce' | 'spin-cw' 
  | 'spin-ccw' | 'swing' 
  | 'wobble' | 'vibrate' 
  | 'shake' | 'flip-3d' 
  | 'glitch' | 'rubber-band' | 'tada';

const ANIMATION_LIST: {id: AnimationType, name: string}[] = [
  {id: 'fade-in', name: 'Fade In'},
  {id: 'fade-out', name: 'Fade Out'},
  {id: 'slide-up', name: 'Slide Up'},
  {id: 'slide-down', name: 'Slide Down'},
  {id: 'slide-left', name: 'Slide Left'},
  {id: 'slide-right', name: 'Slide Right'},
  {id: 'expand', name: 'Expand'},
  {id: 'shrink', name: 'Shrink'},
  {id: 'zoom-in', name: 'Zoom In'},
  {id: 'zoom-out', name: 'Zoom Out'},
  {id: 'blur-in', name: 'Blur In'},
  {id: 'blur-out', name: 'Blur Out'},
  {id: 'roll-in', name: 'Roll In'},
  {id: 'roll-out', name: 'Roll Out'},
  {id: 'spin-cw', name: 'Spin CW'},
  {id: 'spin-ccw', name: 'Spin CCW'},
  {id: 'swing', name: 'Swing'},
  {id: 'float', name: 'Float'},
  {id: 'bounce', name: 'Bounce'},
  {id: 'pulse', name: 'Pulse'},
  {id: 'heartbeat', name: 'Heartbeat'},
  {id: 'fade-pulse', name: 'Opacity Pulse'},
  {id: 'wobble', name: 'Wobble'},
  {id: 'vibrate', name: 'Vibrate'},
  {id: 'shake', name: 'Shake'},
  {id: 'flip-3d', name: '3D Flip'},
  {id: 'glitch', name: 'Glitch'},
  {id: 'rubber-band', name: 'Rubber Band'},
  {id: 'tada', name: 'Tada'}
];

const EASING_OPTIONS = [
  { id: 'linear', name: 'Linear' },
  { id: 'ease', name: 'Ease' },
  { id: 'ease-in', name: 'Ease In' },
  { id: 'ease-out', name: 'Ease Out' },
  { id: 'ease-in-out', name: 'Ease In-Out' },
  { id: 'cubic-bezier(0.34, 1.56, 0.64, 1)', name: 'Pop Out' },
  { id: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)', name: 'Back In-Out' },
  { id: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)', name: 'Back Out' },
  { id: 'cubic-bezier(0.19, 1, 0.22, 1)', name: 'Exponential Out' },
  { id: 'step-start', name: 'Step Start' },
  { id: 'step-end', name: 'Step End' },
];

interface AnimationSettings {
  speed: number;
  delay: number;
  iterationCount: string;
  isInfinite: boolean;
  slideStart: number;
  slideEnd: number;
  intensity: number;
  distance: number;
  opacityLevel: number;
  swingDeg: number;
  blurAmount: number;
  easing: string;
  expandStart: number;
  shrinkEnd: number;
}

const DEFAULT_ANIM_SETTINGS: AnimationSettings = {
  speed: 2,
  delay: 0,
  iterationCount: '1',
  isInfinite: true,
  slideStart: 100,
  slideEnd: 0,
  intensity: 1.2,
  distance: 20,
  opacityLevel: 0.2,
  swingDeg: 15,
  blurAmount: 10,
  easing: 'ease-in-out',
  expandStart: 0,
  shrinkEnd: 0
};

interface StageAsset {
  id: string;
  file: File;
  localUrl: string;
  cloudUrl?: string;
  filename: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  width: number;
  animations: AnimationType[];
  animSettings: Record<string, AnimationSettings>;
}

interface GCSContent {
  name: string;
  type: 'folder' | 'file';
}

const AnimationSelector = ({ 
  activeAnims, 
  onToggle, 
  title = "More Animations..." 
}: { 
  activeAnims: AnimationType[], 
  onToggle: (anim: AnimationType) => void,
  title?: string
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredList = ANIMATION_LIST.slice(12).filter(a => 
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-black uppercase tracking-tight py-2.5 px-4 outline-none focus:border-brand-accent flex items-center justify-between transition-all hover:bg-slate-200 group"
      >
        <span className="flex items-center gap-2">
          {activeAnims.filter(a => ANIMATION_LIST.findIndex(al => al.id === a) >= 12).length > 0 && (
            <span className="w-4 h-4 rounded-full bg-brand-accent text-white flex items-center justify-center text-[8px] animate-in zoom-in">
              {activeAnims.filter(a => ANIMATION_LIST.findIndex(al => al.id === a) >= 12).length}
            </span>
          )}
          {title}
        </span>
        <ChevronDown size={14} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-[60] left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-2 border-b border-slate-100 flex items-center gap-2">
             <SearchIcon size={12} className="text-slate-400 ml-2" />
             <input 
              autoFocus
              type="text" 
              placeholder="Filter effects..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-[10px] font-bold uppercase py-1.5 px-1 outline-none placeholder:text-slate-300"
             />
          </div>
          <div className="max-h-[320px] overflow-y-auto custom-scrollbar p-1">
            {filteredList.length === 0 && (
              <div className="py-8 text-center text-slate-300 text-[9px] font-black uppercase">No results</div>
            )}
            {filteredList.map(anim => {
              const isActive = activeAnims.includes(anim.id);
              return (
                <button 
                  key={anim.id} 
                  onClick={() => onToggle(anim.id)} 
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[10px] font-black uppercase transition-all ${isActive ? 'bg-brand-accent/10 text-brand-accent' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  <span className="truncate">{anim.name}</span>
                  {isActive ? <Check size={12} className="shrink-0 animate-in zoom-in" /> : <div className="w-3 h-3 border border-slate-200 rounded shrink-0"></div>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export const AssetRemapper: React.FC = () => {
  const [webhookUrl, setWebhookUrl] = useState(() => localStorage.getItem('pardot_webhook_url') || DEFAULT_WEBHOOK);
  const [publicBucketUrl, setPublicBucketUrl] = useState(() => localStorage.getItem('pardot_bucket_url') || 'https://storage.googleapis.com/imgs-slxdev/');
  const [bucketName, setBucketName] = useState(() => localStorage.getItem('pardot_bucket_name') || 'imgs-slxdev');
  
  const [stageAssets, setStageAssets] = useState<StageAsset[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [showGlobalSettings, setShowGlobalSettings] = useState(false);
  
  const [canvasWidth, setCanvasWidth] = useState(600);
  const [canvasHeight, setCanvasHeight] = useState(600);
  const [stageBg, setStageBg] = useState<'dark' | 'light'>('dark');
  const [refreshKey, setRefreshKey] = useState(0);
  
  const [globalAnimations, setGlobalAnimations] = useState<AnimationType[]>([]);
  const [globalAnimSettings, setGlobalAnimSettings] = useState<Record<string, AnimationSettings>>({});

  const [showCloudModal, setShowCloudModal] = useState(false);
  const [cloudModalTab, setCloudModalTab] = useState<'upload' | 'config'>('upload');
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{type: 'success' | 'error' | 'info', text: string} | null>(null);
  
  const [folderMode, setFolderMode] = useState<'existing' | 'new'>('new');
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderParent, setNewFolderParent] = useState('');
  const [targetFolder, setTargetFolder] = useState('');
  
  const [allKnownFolders, setAllKnownFolders] = useState<string[]>([]);
  const [currentViewContents, setCurrentViewContents] = useState<GCSContent[]>([]);
  const [isLoadingFolders, setIsLoadingFolders] = useState(false);
  const [navPath, setNavPath] = useState('');
  const [folderError, setFolderError] = useState<string | null>(null);

  const [isCopied, setIsCopied] = useState(false);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);

  useEffect(() => {
    localStorage.setItem('pardot_webhook_url', webhookUrl);
    localStorage.setItem('pardot_bucket_url', publicBucketUrl);
    localStorage.setItem('pardot_bucket_name', bucketName);
  }, [webhookUrl, publicBucketUrl, bucketName]);

  const calculateFitParams = (imgW: number, imgH: number, canvasW: number, canvasH: number) => {
    const imgAR = imgW / imgH;
    const canvasAR = canvasW / canvasH;
    let x = 0, y = 0, width = 100;

    if (imgAR > canvasAR) {
      width = 100;
      const heightInArtboardUnits = canvasW / imgAR;
      y = ((canvasH - heightInArtboardUnits) / 2) / canvasH * 100;
      x = 0;
    } else {
      const widthInArtboardUnits = canvasH * imgAR;
      width = (widthInArtboardUnits / canvasW) * 100;
      x = ((canvasW - widthInArtboardUnits) / 2) / canvasW * 100;
      y = 0;
    }
    return { x, y, width };
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const seenNames = new Set<string>(stageAssets.map(a => a.filename));
    Array.from(files).forEach(file => {
      const cleanName = getCleanFilename(file.name);
      const uniqueName = getUniqueFilename(cleanName, seenNames);
      seenNames.add(uniqueName);
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const { x, y, width } = calculateFitParams(img.width, img.height, canvasWidth, canvasHeight);
        const asset: StageAsset = {
          id: Math.random().toString(36).substring(7),
          file, localUrl: url, filename: uniqueName,
          x, y,
          scale: 1, rotation: 0,
          width, 
          animations: [], animSettings: {},
        };
        setStageAssets(prev => [...prev, asset]);
      };
      img.src = url;
    });
  };

  const updateAsset = (id: string, updates: Partial<StageAsset>) => {
    setStageAssets(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const fitAssetToCanvas = (assetId: string) => {
    const asset = stageAssets.find(a => a.id === assetId);
    if (!asset) return;
    const img = new Image();
    img.onload = () => {
      const { x, y, width } = calculateFitParams(img.width, img.height, canvasWidth, canvasHeight);
      updateAsset(assetId, { x, y, width, scale: 1, rotation: 0 });
    };
    img.src = asset.localUrl;
  };

  const toggleAnimation = (assetId: string, anim: AnimationType) => {
    const asset = stageAssets.find(a => a.id === assetId);
    if (!asset) return;
    const nextAnims = asset.animations.includes(anim) ? asset.animations.filter(a => a !== anim) : [...asset.animations, anim];
    const nextSettings = { ...asset.animSettings };
    if (!nextSettings[anim]) {
        nextSettings[anim] = { ...DEFAULT_ANIM_SETTINGS };
    }
    updateAsset(assetId, { animations: nextAnims, animSettings: nextSettings });
  };

  const toggleGlobalAnimation = (anim: AnimationType) => {
    const nextAnims = globalAnimations.includes(anim) ? globalAnimations.filter(a => a !== anim) : [...globalAnimations, anim];
    const nextSettings = { ...globalAnimSettings };
    if (!nextSettings[anim]) {
        nextSettings[anim] = { ...DEFAULT_ANIM_SETTINGS };
    }
    setGlobalAnimations(nextAnims);
    setGlobalAnimSettings(nextSettings);
  };

  const removeAsset = (id: string) => {
    setStageAssets(prev => prev.filter(a => a.id !== id));
    if (selectedAssetId === id) setSelectedAssetId(null);
  };

  const handleWebhookUpload = async () => {
    if (stageAssets.length === 0) return;
    setIsUploading(true);
    setStatusMessage(null);
    try {
      const folder = (folderMode === 'new' ? targetFolder : navPath).replace(/^\/+|\/+$/g, '').trim() || 'studio-assets';
      for (const asset of stageAssets) {
        if (asset.cloudUrl) continue;
        const formData = new FormData();
        formData.append('bucket', bucketName);
        formData.append('path', folder);
        formData.append('file', asset.file, asset.filename);

        const response = await fetch(webhookUrl, { 
          method: 'POST', 
          body: formData 
        });

        const resText = await response.text();
        let resData: any = {};
        try {
          resData = JSON.parse(resText);
        } catch (e) {
          resData = { success: true, message: resText };
        }

        if (!response.ok) {
          throw new Error(`Upload failed for ${asset.filename}: ${resData.message || response.statusText}`);
        }

        const cleanFolder = folder.replace(/\/+$/, '');
        const constructedUrl = `${publicBucketUrl.replace(/\/+$/, '')}/${cleanFolder}/${encodeURIComponent(asset.filename)}`;
        updateAsset(asset.id, { cloudUrl: resData.url || constructedUrl });
      }
      setStatusMessage({ type: 'success', text: 'All assets synced successfully to Cloud Storage' });
    } catch (err: any) {
      console.error('Upload error:', err);
      setStatusMessage({ type: 'error', text: err.message || 'Server sync failed. Check webhook and CORS.' });
    } finally {
      setIsUploading(false);
    }
  };

  const fetchPathContents = async (prefix: string = '') => {
    setIsLoadingFolders(true);
    setFolderError(null);
    try {
      const cleanPrefix = prefix ? (prefix.endsWith('/') ? prefix : prefix + '/') : '';
      const gcsBase = `https://storage.googleapis.com/${bucketName}/?delimiter=/&prefix=${encodeURIComponent(cleanPrefix)}`;
      
      let res = await fetch(gcsBase).catch(() => null);
      if (!res || !res.ok) {
        res = await fetch(`https://corsproxy.io/?${encodeURIComponent(gcsBase)}`).catch(() => null);
      }

      if (res && res.ok) {
          const text = await res.text();
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(text, "text/xml");
          const contents: GCSContent[] = [];
          const commonPrefixes = xmlDoc.getElementsByTagName("CommonPrefixes");
          for (let i = 0; i < commonPrefixes.length; i++) {
              const p = commonPrefixes[i].getElementsByTagName("Prefix")[0]?.textContent;
              if (p) {
                  const name = p.slice(cleanPrefix.length).replace(/\/$/, '');
                  if (name) contents.push({ name, type: 'folder' });
              }
          }
          const gcsContents = xmlDoc.getElementsByTagName("Contents");
          for (let i = 0; i < gcsContents.length; i++) {
              const k = gcsContents[i].getElementsByTagName("Key")[0]?.textContent;
              if (k && k !== cleanPrefix) {
                  const name = k.slice(cleanPrefix.length);
                  if (name && !name.includes('/')) contents.push({ name, type: 'file' });
              }
          }
          setCurrentViewContents(contents.sort((a, b) => {
              if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
              return a.name.localeCompare(b.name);
          }));
          if (!prefix) {
            setAllKnownFolders(prev => {
                const newFound = contents.filter(c => c.type === 'folder').map(c => c.name);
                const combined = Array.from(new Set([...prev, ...newFound]));
                return combined.sort();
            });
          }
      } else {
        throw new Error("Access restricted or bucket not found.");
      }
    } catch (e: any) {
      setFolderError("Failed to fetch bucket contents. Direct GCS listing may be restricted.");
    } finally {
      setIsLoadingFolders(false);
    }
  };

  const handleNavigate = (folderName: string) => {
    const newPath = navPath ? `${navPath.replace(/\/$/, '')}/${folderName}/` : `${folderName}/`;
    setNavPath(newPath);
    setTargetFolder(newPath);
    fetchPathContents(newPath);
  };

  const handleNavigateUp = () => {
    const parts = navPath.split('/').filter(p => p);
    parts.pop();
    const newPath = parts.length > 0 ? parts.join('/') + '/' : '';
    setNavPath(newPath);
    setTargetFolder(newPath);
    fetchPathContents(newPath);
  };

  useEffect(() => {
    if (showCloudModal && cloudModalTab === 'upload') {
        fetchPathContents(navPath);
    }
  }, [showCloudModal, cloudModalTab]);

  useEffect(() => {
    if (folderMode === 'new') {
        const parent = newFolderParent ? newFolderParent.replace(/\/+$/, '') : '';
        const childRaw = newFolderName.trim().replace(/^\/+|\/+$/g, '');
        const child = sanitizePathSegment(childRaw);
        if (parent && child) setTargetFolder(`${parent}/${child}`);
        else if (child) setTargetFolder(child);
        else if (parent) setTargetFolder(parent);
        else setTargetFolder('');
    }
  }, [newFolderParent, newFolderName, folderMode]);

  const generateFullCode = () => {
    const usedAnims = new Set<string>();
    stageAssets.forEach(a => a.animations.forEach(anim => usedAnims.add(anim)));
    globalAnimations.forEach(anim => usedAnims.add(anim));

    const filteredCss = ANIMATION_CSS.trim().split('\n')
      .filter(line => {
        const match = line.match(/@keyframes\s+([\w-]+)/);
        return match && usedAnims.has(match[1]);
      })
      .join('\n  ');

    const layerItems = stageAssets.map((a, idx) => {
      const url = a.cloudUrl || a.localUrl;
      const leftPct = a.x;
      const topPct = a.y;
      const widthPct = a.width;
      
      let content = `<img src="${url}" style="display: block; width: 100%; height: auto;" />`;
      
      a.animations.forEach(anim => {
        const settings = a.animSettings[anim] || DEFAULT_ANIM_SETTINGS;
        const vars = [
          `--slide-start: ${settings.slideStart}px;`,
          `--slide-end: ${settings.slideEnd}px;`,
          `--pulse-intensity: ${settings.intensity};`,
          `--float-dist: -${settings.distance}px;`,
          `--vib-dist: ${settings.distance}px;`,
          `--bounce-dist: -${settings.distance * 2}px;`,
          `--opacity-intensity: ${settings.opacityLevel};`,
          `--swing-deg: ${settings.swingDeg}deg;`,
          `--blur-amount: ${settings.blurAmount}px;`,
          `--expand-start: ${settings.expandStart};`,
          `--shrink-end: ${settings.shrinkEnd};`,
        ].join(' ');
        const iterationVal = settings.isInfinite ? 'infinite' : settings.iterationCount;
        content = `<div style="animation: ${anim} ${settings.speed}s ${settings.easing || 'ease-in-out'} ${settings.delay}s ${iterationVal} forwards; ${vars}">${content}</div>`;
      });

      const transformStr = `rotate(${a.rotation}deg)`;

      return `<div style="position: absolute; left: ${leftPct}%; top: ${topPct}%; width: ${widthPct}%; transform: ${transformStr}; transform-origin: center center; z-index: ${idx};">${content}</div>`;
    }).join('');

    let finalHtml = layerItems;
    finalHtml = `<div style="position: relative; width: 100%; aspect-ratio: ${canvasWidth}/${canvasHeight};">${finalHtml}</div>`;

    globalAnimations.forEach(anim => {
        const settings = globalAnimSettings[anim] || DEFAULT_ANIM_SETTINGS;
        const vars = [
          `--slide-start: ${settings.slideStart}px;`,
          `--slide-end: ${settings.slideEnd}px;`,
          `--pulse-intensity: ${settings.intensity};`,
          `--float-dist: -${settings.distance}px;`,
          `--vib-dist: ${settings.distance}px;`,
          `--bounce-dist: -${settings.distance * 2}px;`,
          `--opacity-intensity: ${settings.opacityLevel};`,
          `--swing-deg: ${settings.swingDeg}deg;`,
          `--blur-amount: ${settings.blurAmount}px;`,
          `--expand-start: ${settings.expandStart};`,
          `--shrink-end: ${settings.shrinkEnd};`,
        ].join(' ');
        const iterationVal = settings.isInfinite ? 'infinite' : settings.iterationCount;
        finalHtml = `<div style="width: 100%; height: 100%; animation: ${anim} ${settings.speed}s ${settings.easing || 'ease-in-out'} ${settings.delay}s ${iterationVal} forwards; ${vars}">${finalHtml}</div>`;
    });

    return `<div class="motion-studio-export" style="position: relative; width: 100%; max-width: ${canvasWidth}px; margin: 0 auto; overflow: hidden; background: transparent;"><style>\n  ${filteredCss}\n</style>${finalHtml}</div>`.trim();
  };

  const copyToClipboard = () => {
    const code = generateFullCode();
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggingIdx(index);
    e.dataTransfer.effectAllowed = 'move';
    const img = new Image();
    img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    e.dataTransfer.setDragImage(img, 0, 0);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggingIdx === null || draggingIdx === index) return;
    
    const newAssets = [...stageAssets];
    const draggedItem = newAssets[draggingIdx];
    newAssets.splice(draggingIdx, 1);
    newAssets.splice(index, 0, draggedItem);
    
    setDraggingIdx(index);
    setStageAssets(newAssets);
  };

  const handleDragEnd = () => {
    setDraggingIdx(null);
  };

  const renderAnimationController = (animId: AnimationType, settings: AnimationSettings, onChange: (updated: AnimationSettings) => void, onRemove: () => void) => {
    const isSlideAnim = animId.includes('slide');
    const isDistanceAnim = ['float', 'bounce', 'shake', 'vibrate', 'wobble'].includes(animId);
    const isIntensityAnim = ['pulse', 'heartbeat', 'rubber-band', 'tada', 'zoom-in', 'zoom-out'].includes(animId);
    const isOpacityAnim = ['fade-pulse'].includes(animId);
    const isSwingAnim = ['swing'].includes(animId);
    const isBlurAnim = ['blur-in', 'blur-out'].includes(animId);
    const isExpandAnim = animId === 'expand';
    const isShrinkAnim = animId === 'shrink';

    return (
      <div key={animId} className="space-y-4 p-4 bg-slate-50 border border-slate-200 rounded-xl animate-in slide-in-from-top-2" onPointerDown={e => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase text-brand-accent tracking-widest">{animId.replace('-', ' ')}</span>
          <button onClick={onRemove} className="text-slate-300 hover:text-brand-danger transition-colors"><X size={14}/></button>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Speed</span><span>{settings.speed}s</span></div>
              <input type="range" min="0.1" max="10" step="0.1" value={settings.speed} onChange={e => onChange({...settings, speed: parseFloat(e.target.value)})} />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Delay</span><span>{settings.delay}s</span></div>
              <input type="range" min="0" max="10" step="0.1" value={settings.delay} onChange={e => onChange({...settings, delay: parseFloat(e.target.value)})} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 items-end">
             <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Easing</label>
                <div className="relative">
                  <select 
                    value={settings.easing || 'ease-in-out'} 
                    onChange={e => onChange({...settings, easing: e.target.value})} 
                    className="w-full bg-white border border-slate-200 rounded-lg text-[10px] font-black uppercase py-2 px-3 outline-none focus:border-brand-accent appearance-none hover:bg-slate-50 transition-colors"
                  >
                    {EASING_OPTIONS.map(opt => (
                      <option key={opt.id} value={opt.id}>{opt.name}</option>
                    ))}
                  </select>
                  <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
             </div>

             {isDistanceAnim && (
                <div className="space-y-1">
                   <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Intensity</span><span>{settings.distance}px</span></div>
                   <input type="range" min="1" max="500" step="1" value={settings.distance} onChange={e => onChange({...settings, distance: parseInt(e.target.value)})} />
                </div>
             )}
             {isIntensityAnim && (
                <div className="space-y-1">
                   <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Intensity</span><span>{settings.intensity}x</span></div>
                   <input type="range" min="0.1" max="4" step="0.05" value={settings.intensity} onChange={e => onChange({...settings, intensity: parseFloat(e.target.value)})} />
                </div>
             )}
             {isOpacityAnim && (
                <div className="space-y-1">
                   <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Min Opacity</span><span>{settings.opacityLevel}</span></div>
                   <input type="range" min="0" max="1" step="0.05" value={settings.opacityLevel} onChange={e => onChange({...settings, opacityLevel: parseFloat(e.target.value)})} />
                </div>
             )}
             {isSwingAnim && (
                <div className="space-y-1">
                   <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Swing Deg</span><span>{settings.swingDeg}°</span></div>
                   <input type="range" min="1" max="180" step="1" value={settings.swingDeg} onChange={e => onChange({...settings, swingDeg: parseInt(e.target.value)})} />
                </div>
             )}
             {isBlurAnim && (
                <div className="space-y-1">
                   <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Blur Amt</span><span>{settings.blurAmount}px</span></div>
                   <input type="range" min="0" max="50" step="1" value={settings.blurAmount} onChange={e => onChange({...settings, blurAmount: parseInt(e.target.value)})} />
                </div>
             )}
             {isExpandAnim && (
                <div className="space-y-1">
                   <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Start Scale</span><span>{settings.expandStart}x</span></div>
                   <input type="range" min="0" max="2" step="0.1" value={settings.expandStart} onChange={e => onChange({...settings, expandStart: parseFloat(e.target.value)})} />
                </div>
             )}
             {isShrinkAnim && (
                <div className="space-y-1">
                   <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>End Scale</span><span>{settings.shrinkEnd}x</span></div>
                   <input type="range" min="0" max="2" step="0.1" value={settings.shrinkEnd} onChange={e => onChange({...settings, shrinkEnd: parseFloat(e.target.value)})} />
                </div>
             )}
          </div>
          
          {isSlideAnim && (
            <div className="grid grid-cols-2 gap-4 pt-1 border-t border-slate-200/50 mt-1">
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Start Pos</span><span>{settings.slideStart}px</span></div>
                <input type="range" min="-2000" max="2000" step="1" value={settings.slideStart} onChange={e => onChange({...settings, slideStart: parseInt(e.target.value)})} />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>End Pos</span><span>{settings.slideEnd}px</span></div>
                <input type="range" min="-2000" max="2000" step="1" value={settings.slideEnd} onChange={e => onChange({...settings, slideEnd: parseInt(e.target.value)})} />
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2 border-t border-slate-200/50">
            <button onClick={() => onChange({...settings, isInfinite: !settings.isInfinite})} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${settings.isInfinite ? 'bg-brand-accent text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-400'}`}>
              <Repeat size={12} /> {settings.isInfinite ? 'Infinite' : 'Finite'}
            </button>
            {!settings.isInfinite && (
              <div className="flex-1 flex items-center gap-2">
                <span className="text-[10px] font-black text-slate-400 uppercase">Loops:</span>
                <div className="relative flex-1">
                   <input 
                    type="number" 
                    min="1" 
                    value={settings.iterationCount} 
                    onChange={e => onChange({...settings, iterationCount: e.target.value})} 
                    className="w-full bg-white border border-slate-200 rounded pl-2 pr-10 py-1 text-[11px] font-bold outline-none focus:border-brand-accent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" 
                   />
                   <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-center border-l border-slate-200 overflow-hidden rounded-r-lg">
                      <button 
                        type="button"
                        onClick={() => {
                          const val = parseInt(settings.iterationCount) || 1;
                          onChange({...settings, iterationCount: (val + 1).toString()});
                        }}
                        className="flex-1 px-1.5 bg-white hover:bg-slate-100 text-slate-400 hover:text-brand-accent transition-colors flex items-center justify-center border-b border-slate-200"
                      >
                        <ChevronUp size={12} />
                      </button>
                      <button 
                        type="button"
                        onClick={() => {
                          const val = parseInt(settings.iterationCount) || 1;
                          if (val > 1) onChange({...settings, iterationCount: (val - 1).toString()});
                        }}
                        className="flex-1 px-1.5 bg-white hover:bg-slate-100 text-slate-400 hover:text-brand-accent transition-colors flex items-center justify-center"
                      >
                        <ChevronDown size={12} />
                      </button>
                   </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 h-full min-h-[850px] animate-in fade-in duration-500 font-sans items-start">
      <style>{ANIMATION_CSS}</style>
      
      <div className="w-full lg:max-w-[420px] flex flex-col gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
          <h2 className="text-[13.5px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-4">
            <span className="w-10 h-10 bg-brand-primary text-white rounded-full flex items-center justify-center text-[15px] font-black leading-none shrink-0 shadow-sm">1</span>
            Upload Assets
          </h2>
          <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }} className="border-2 border-dashed border-slate-200 rounded-xl p-7 text-center hover:border-brand-accent hover:bg-brand-accent/5 transition-all cursor-pointer group" onClick={() => { const input = document.createElement('input'); input.type = 'file'; input.multiple = true; input.onchange = (e) => handleFiles((e.target as HTMLInputElement).files); input.click(); }}>
            <CloudUpload size={24} className="mx-auto text-brand-accent mb-2 group-hover:scale-110" />
            <p className="text-[13px] font-black text-slate-600 uppercase tracking-tight">Drop images or click</p>
          </div>
          {stageAssets.length > 0 && (
            <button onClick={() => { setShowCloudModal(true); setCloudModalTab('upload'); }} className="w-full flex items-center justify-center gap-2 py-4 bg-brand-primary text-white rounded-xl text-[12px] font-black uppercase shadow-lg hover:opacity-95 active:scale-95 transition-all"><Cloud size={15} /> Sync to Cloud</button>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col min-h-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <h2 className="text-[13.5px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-4">
              <span className="w-10 h-10 bg-brand-primary text-white rounded-full flex items-center justify-center text-[15px] font-black leading-none shrink-0 shadow-sm">2</span>
              Layers & Animation
            </h2>
            <Layers size={14} className="text-slate-300" />
          </div>
          <div className="max-h-[550px] overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {stageAssets.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-slate-300 gap-3 opacity-40">
                <Activity size={56} />
                <p className="text-[13px] font-black uppercase">Canvas is empty</p>
              </div>
            ) : [...stageAssets].reverse().map((asset, revIdx) => {
              const actualIdx = stageAssets.length - 1 - revIdx;
              const isSelected = selectedAssetId === asset.id;
              const isDragging = draggingIdx === actualIdx;
              
              return (
                <div 
                  key={asset.id} 
                  draggable={draggingIdx !== null && draggingIdx === actualIdx}
                  onDragOver={(e) => handleDragOver(e, actualIdx)}
                  onDragEnd={handleDragEnd}
                  className={`group relative p-4 rounded-xl border transition-all ${isDragging ? 'opacity-40 scale-95 shadow-lg border-brand-accent' : ''} ${isSelected ? 'border-brand-accent bg-brand-accent/5 shadow-sm' : 'border-slate-100 bg-slate-50/50 hover:border-slate-300 hover:bg-white'}`}
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className="text-slate-300 shrink-0 cursor-grab active:cursor-grabbing hover:text-brand-accent p-1"
                      onMouseDown={() => setDraggingIdx(actualIdx)}
                      onDragStart={(e) => handleDragStart(e, actualIdx)}
                    >
                      <GripVertical size={16}/>
                    </div>
                    <div className="w-12 h-12 bg-white border border-slate-200 rounded-lg overflow-hidden flex items-center justify-center shrink-0 cursor-pointer shadow-sm" onClick={() => setSelectedAssetId(isSelected ? null : asset.id)}>
                        <img src={asset.localUrl} alt="prev" className="max-w-full max-h-full object-contain p-1" />
                    </div>
                    <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setSelectedAssetId(isSelected ? null : asset.id)}>
                      <p className="text-[14px] font-black text-slate-700 truncate uppercase tracking-tighter">{asset.filename}</p>
                    </div>
                    <button onClick={() => removeAsset(asset.id)} className="p-2 text-slate-300 hover:text-brand-danger rounded-md"><X size={16}/></button>
                  </div>
                  {isSelected && (
                    <div className="mt-5 pt-5 border-t border-slate-200 space-y-6 animate-in slide-in-from-top-2">
                       <div className="space-y-4 px-1">
                          <div className="flex items-center justify-between mb-2">
                             <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Transformations</h4>
                             <button onClick={() => fitAssetToCanvas(asset.id)} className="flex items-center gap-2 px-2 py-1 rounded text-[9px] font-black uppercase transition-all bg-slate-200 text-slate-500 hover:bg-brand-primary hover:text-white shadow-sm">
                                <Maximize2 size={10} /> Reset
                             </button>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-x-4 gap-y-4 animate-in fade-in zoom-in-95">
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Pos X</span><span>{asset.x.toFixed(1)}%</span></div>
                              <input type="range" min="-150" max="150" step="0.5" value={asset.x} onChange={e => updateAsset(asset.id, { x: parseFloat(e.target.value) })} />
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Pos Y</span><span>{asset.y.toFixed(1)}%</span></div>
                              <input type="range" min="-150" max="150" step="0.5" value={asset.y} onChange={e => updateAsset(asset.id, { y: parseFloat(e.target.value) })} />
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Width</span><span>{asset.width.toFixed(1)}%</span></div>
                              <input type="range" min="1" max="400" step="1" value={asset.width} onChange={e => updateAsset(asset.id, { width: parseFloat(e.target.value) })} />
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>Rotation</span><span>{asset.rotation}°</span></div>
                              <input type="range" min="0" max="360" step="1" value={asset.rotation} onChange={e => updateAsset(asset.id, { rotation: parseInt(e.target.value) })} />
                            </div>
                          </div>
                       </div>

                       <div className="space-y-3">
                          <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Animations</h4>
                          <div className="grid grid-cols-3 gap-2">
                             {ANIMATION_LIST.slice(0, 12).map(anim => (
                                 <button key={anim.id} title={anim.name} onClick={() => toggleAnimation(asset.id, anim.id)} className={`text-[9px] py-1.5 rounded border font-black uppercase transition-all truncate px-1 ${asset.animations.includes(anim.id) ? 'bg-brand-primary text-white border-brand-primary shadow-sm' : 'bg-white border-slate-200 text-slate-400 hover:border-brand-accent'}`}>
                                     {anim.name}
                                 </button>
                             ))}
                          </div>
                          <div className="mt-2">
                             <AnimationSelector 
                                activeAnims={asset.animations} 
                                onToggle={(anim) => toggleAnimation(asset.id, anim)} 
                                title="Effects & Movement..."
                             />
                          </div>
                       </div>

                       {asset.animations.length > 0 && (
                          <div className="space-y-4 mt-4">
                             {asset.animations.map(animId => renderAnimationController(
                                animId, 
                                asset.animSettings[animId] || DEFAULT_ANIM_SETTINGS, 
                                (updated) => {
                                  const nextSettings = { ...asset.animSettings, [animId]: updated };
                                  updateAsset(asset.id, { animSettings: nextSettings });
                                },
                                () => toggleAnimation(asset.id, animId)
                             ))}
                          </div>
                       )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col min-h-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between cursor-pointer" onClick={() => setShowGlobalSettings(!showGlobalSettings)}>
            <h2 className="text-[13.5px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-4">
              <span className="w-10 h-10 bg-brand-primary text-white rounded-full flex items-center justify-center text-[15px] font-black leading-none shrink-0 shadow-sm">3</span>
              Project Settings
            </h2>
            <div className={`transition-transform duration-300 ${showGlobalSettings ? 'rotate-180' : ''}`}><ChevronDown size={14} className="text-slate-300" /></div>
          </div>
          {showGlobalSettings && (
            <div className="p-6 space-y-6 animate-in slide-in-from-top-2">
               <div className="grid grid-cols-2 gap-5">
                 <div className="space-y-1.5">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-tight">Artboard Ref Width</label>
                    <input 
                      type="number" 
                      value={canvasWidth} 
                      onChange={e => setCanvasWidth(parseInt(e.target.value) || 0)} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-[14px] font-bold outline-none focus:border-brand-accent transition-colors" 
                    />
                 </div>
                 <div className="space-y-1.5">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-tight">Artboard Ref Height</label>
                    <input 
                      type="number" 
                      value={canvasHeight} 
                      onChange={e => setCanvasHeight(parseInt(e.target.value) || 0)} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-[14px] font-bold outline-none focus:border-brand-accent transition-colors" 
                    />
                 </div>
               </div>

               <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Global Animation Engine</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {ANIMATION_LIST.slice(0, 12).map(anim => (
                        <button key={anim.id} onClick={() => toggleGlobalAnimation(anim.id)} className={`text-[9px] py-1.5 rounded border font-black uppercase transition-all truncate px-1 ${globalAnimations.includes(anim.id) ? 'bg-brand-primary text-white border-brand-primary shadow-sm' : 'bg-white border-slate-200 text-slate-400 hover:border-brand-accent'}`}>
                            {anim.name}
                        </button>
                    ))}
                  </div>
                  <div className="mt-2">
                     <AnimationSelector 
                        activeAnims={globalAnimations} 
                        onToggle={toggleGlobalAnimation} 
                        title="Effects & Movement..."
                     />
                  </div>
                  <div className="space-y-3 mt-4">
                    {globalAnimations.map(animId => renderAnimationController(
                      animId, 
                      globalAnimSettings[animId] || DEFAULT_ANIM_SETTINGS, 
                      (updated) => setGlobalAnimSettings({...globalAnimSettings, [animId]: updated}),
                      () => toggleGlobalAnimation(animId)
                    ))}
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-6 lg:sticky lg:top-24 w-full h-[calc(100vh-140px)]" ref={previewContainerRef}>
        <div className="flex-1 relative rounded-3xl border border-slate-200 bg-white overflow-y-auto flex flex-col items-center p-6 shadow-inner group custom-scrollbar">
           <div className="w-full flex items-center justify-center min-h-full">
              <div 
                key={refreshKey} 
                className={`relative shadow-2xl transition-all duration-500 ${stageBg === 'dark' ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`} 
                style={{ 
                  width: '100%',
                  maxWidth: `${canvasWidth}px`,
                  aspectRatio: `${canvasWidth}/${canvasHeight}`,
                  height: 'auto',
                  margin: '0 auto',
                  overflow: 'hidden'
                }}
              >
                <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                  {(() => {
                      let content = (
                          <>
                          {stageAssets.map((asset, idx) => {
                              const url = asset.localUrl;
                              const leftPct = asset.x;
                              const topPct = asset.y;
                              const widthPct = asset.width;

                              let itemContent = <img src={url} style={{ display: 'block', width: '100%', height: 'auto' }} draggable={false} />;
                              asset.animations.forEach(anim => {
                                  const settings = asset.animSettings[anim] || DEFAULT_ANIM_SETTINGS;
                                  const vars: any = {
                                    '--slide-start': `${settings.slideStart}px`,
                                    '--slide-end': `${settings.slideEnd}px`,
                                    '--pulse-intensity': settings.intensity,
                                    '--float-dist': `-${settings.distance}px`,
                                    '--vib-dist': `${settings.distance}px`,
                                    '--bounce-dist': `-${settings.distance * 2}px`,
                                    '--opacity-intensity': settings.opacityLevel,
                                    '--swing-deg': `${settings.swingDeg}deg`,
                                    '--blur-amount': `${settings.blurAmount}px`,
                                    '--expand-start': settings.expandStart,
                                    '--shrink-end': settings.shrinkEnd,
                                  };
                                  const iterationVal = settings.isInfinite ? 'infinite' : settings.iterationCount;
                                  itemContent = <div key={anim} style={{ ...vars, animation: `${anim} ${settings.speed}s ${settings.easing || 'ease-in-out'} ${settings.delay}s ${iterationVal} forwards` }}>{itemContent}</div>;
                              });
                              
                              const transformStr = `rotate(${asset.rotation}deg)`;
                              
                              return (
                                  <div key={asset.id} style={{ position: 'absolute', left: `${leftPct}%`, top: `${topPct}%`, width: `${widthPct}%`, zIndex: idx, transform: transformStr, transformOrigin: 'center center' }}>
                                      {itemContent}
                                  </div>
                              );
                          })}
                          </>
                      );
                      
                      globalAnimations.forEach(anim => {
                          const settings = globalAnimSettings[anim] || DEFAULT_ANIM_SETTINGS;
                          const vars: any = {
                            '--slide-start': `${settings.slideStart}px`,
                            '--slide-end': `${settings.slideEnd}px`,
                            '--pulse-intensity': settings.intensity,
                            '--float-dist': `-${settings.distance}px`,
                            '--vib-dist': `${settings.distance}px`,
                            '--bounce-dist': `-${settings.distance * 2}px`,
                            '--opacity-intensity': settings.opacityLevel,
                            '--swing-deg': `${settings.swingDeg}deg`,
                            '--blur-amount': `${settings.blurAmount}px`,
                            '--expand-start': settings.expandStart,
                            '--shrink-end': settings.shrinkEnd,
                          };
                          const iterationVal = settings.isInfinite ? 'infinite' : settings.iterationCount;
                          content = <div key={anim} style={{ ...vars, width: '100%', height: '100%', animation: `${anim} ${settings.speed}s ${settings.easing || 'ease-in-out'} ${settings.delay}s ${iterationVal} forwards` }}>{content}</div>;
                      });
                      
                      return content;
                  })()}
                </div>
              </div>
           </div>

           <div className="absolute top-6 right-6 flex items-center gap-3">
              <button onClick={() => setRefreshKey(prev => prev + 1)} className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-brand-accent hover:border-brand-accent transition-all shadow-sm active:scale-95" title="Restart Preview">
                 <RefreshCcw size={18}/>
              </button>
              <button onClick={() => setStageBg(stageBg === 'dark' ? 'light' : 'dark')} className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-brand-accent hover:border-brand-accent transition-all shadow-sm active:scale-95">
                 {stageBg === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}
              </button>
           </div>

           <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-slate-900/80 backdrop-blur rounded-full border border-white/10 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300">
             <Maximize2 size={12} className="text-brand-accent" />
             <span className="text-[11px] font-black text-white uppercase tracking-widest">
               {canvasWidth} <span className="text-slate-500">×</span> {canvasHeight} 
               <span className="text-[9px] text-brand-accent ml-1">RESPONSIVE</span>
             </span>
           </div>
        </div>

        <button onClick={copyToClipboard} className={`w-full flex items-center justify-center gap-2 py-4 max-w-[420px] mx-auto rounded-xl text-[12px] font-black uppercase shadow-lg transition-all ${isCopied ? 'bg-emerald-500 text-white shadow-emerald-500/20' : 'bg-brand-primary text-white hover:opacity-95 active:scale-95'}`}>
          <div className="flex items-center gap-2">
            {isCopied ? <Check size={18} /> : <Zap size={18} fill="currentColor" />}
            <span>{isCopied ? 'COPIED TO CLIPBOARD' : 'COPY EMBED CODE'}</span>
          </div>
        </button>
      </div>

      {showCloudModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/90 backdrop-blur-sm p-4">
            <div className="bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-700 flex flex-col max-h-[90vh] overflow-hidden">
                <div className="flex items-center justify-between px-8 py-5 border-b border-slate-700">
                    <div className="flex gap-8">
                        <button onClick={() => setCloudModalTab('upload')} className={`text-[11px] font-black uppercase tracking-widest pb-5 -mb-5.5 border-b-2 transition-all ${cloudModalTab === 'upload' ? 'text-white border-brand-accent' : 'text-slate-400 border-transparent hover:text-white'}`}>Cloud Sync</button>
                        <button onClick={() => setCloudModalTab('config')} className={`text-[11px] font-black uppercase tracking-widest pb-5 -mb-5.5 border-b-2 transition-all ${cloudModalTab === 'config' ? 'text-white border-transparent border-b-2' : 'text-slate-400 border-transparent hover:text-white'}`} style={cloudModalTab === 'config' ? { borderColor: '#1cafec'} : {}}>Config</button>
                    </div>
                    <button onClick={() => setShowCloudModal(false)} className="text-slate-400 hover:text-white transition-colors"><X size={20}/></button>
                </div>
                
                <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
                    {cloudModalTab === 'upload' && (
                        <div className="space-y-8">
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 block">Target Destination</label>
                                <div className="flex bg-slate-900 p-1.5 rounded-xl mb-6 border border-slate-700 shadow-inner">
                                    <button onClick={() => setFolderMode('new')} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-lg transition-all ${folderMode === 'new' ? 'bg-brand-accent text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>Create New Folder</button>
                                    <button onClick={() => { setFolderMode('existing'); fetchPathContents(navPath); }} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-lg transition-all ${folderMode === 'existing' ? 'bg-slate-700 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>Existing Folder</button>
                                </div>
                                
                                {folderMode === 'new' ? (
                                    <div className="space-y-5 bg-slate-900/50 p-6 rounded-2xl border border-slate-700 shadow-xl">
                                        <div className="space-y-1.5">
                                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2"><Folder size={11} /> Select Parent Directory</label>
                                            <div className="relative">
                                              <select value={newFolderParent} onChange={(e) => setNewFolderParent(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm text-slate-300 py-3.5 px-4 outline-none focus:border-brand-accent appearance-none transition-all shadow-sm font-mono">
                                                  <option value="">(Root Folder /)</option>
                                                  {allKnownFolders.map(f => <option key={f} value={f}>{f}</option>)}
                                              </select>
                                              <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">New Folder Segment</label>
                                            <input type="text" value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} placeholder="e.g. holiday-campaign-2024" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-5 py-3.5 text-sm text-white font-mono outline-none focus:border-brand-accent shadow-sm transition-all" />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden flex flex-col min-h-[300px] shadow-xl">
                                        <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center gap-4">
                                            <button onClick={handleNavigateUp} className={`p-2.5 rounded-lg transition-all ${navPath ? 'bg-slate-800 text-white hover:bg-slate-700' : 'text-slate-700 cursor-not-allowed'}`} disabled={!navPath} title="Go Up"><ArrowLeft size={16}/></button>
                                            <div className="flex-1 text-[11px] font-mono text-brand-accent truncate tracking-tighter bg-slate-900/50 py-2.5 px-4 rounded-xl border border-slate-800 shadow-inner">{navPath || '/root'}</div>
                                            <button onClick={() => fetchPathContents(navPath)} className="p-2.5 text-slate-500 hover:text-white transition-colors" title="Refresh"><RefreshCw size={15} className={isLoadingFolders ? "animate-spin" : ""}/></button>
                                        </div>
                                        <div className="max-h-80 overflow-y-auto custom-scrollbar">
                                            {isLoadingFolders ? (
                                                <div className="p-24 text-center text-slate-500 flex flex-col items-center gap-4">
                                                    <Loader2 size={32} className="animate-spin text-brand-accent" />
                                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Listing Contents...</span>
                                                </div>
                                            ) : folderError ? (
                                                <div className="p-16 text-center text-brand-danger text-xs font-black leading-relaxed opacity-80 uppercase tracking-widest">{folderError}</div>
                                            ) : currentViewContents.length > 0 ? (
                                              <ul className="divide-y divide-slate-800/50">
                                                {currentViewContents.map((item, i) => (
                                                    <li key={i} onClick={() => item.type === 'folder' && handleNavigate(item.name)} className={`px-6 py-4 flex items-center gap-4 transition-all ${item.type === 'folder' ? 'cursor-pointer hover:bg-slate-800/50 text-slate-300' : 'text-slate-500 cursor-default opacity-80'}`}>
                                                        {item.type === 'folder' ? <Folder size={16} className="text-brand-accent" /> : <File size={16} className="text-slate-600" />}
                                                        <span className={`text-sm tracking-tight ${item.type === 'folder' ? 'font-bold' : 'font-medium font-mono text-[12px]'}`}>{item.name}</span>
                                                        {item.type === 'folder' && <ChevronRight size={14} className="ml-auto opacity-20" />}
                                                    </li>
                                                ))}
                                              </ul>
                                            ) : (
                                                <div className="p-24 text-center text-slate-600 text-[10px] font-black uppercase tracking-widest italic opacity-50">Folder is empty</div>
                                            )}
                                        </div>
                                    </div>
                                )}
                                {targetFolder && (
                                    <div className="mt-6 p-5 bg-emerald-900/10 border border-emerald-500/30 rounded-2xl flex items-center gap-4 shadow-sm animate-in zoom-in-95">
                                        <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-inner"><Check size={18} /></div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-emerald-500/70 uppercase tracking-[0.2em]">Deployment Path Ready</div>
                                            <div className="text-[11px] text-emerald-400 font-mono truncate tracking-tighter">gs://{bucketName}/{targetFolder}</div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    {cloudModalTab === 'config' && (
                        <div className="space-y-6">
                            <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-700 space-y-8 shadow-xl">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Webhook Endpoint (Cloud Run)</label>
                                    <input type="text" value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-5 py-4 text-sm text-slate-200 font-mono outline-none focus:border-brand-accent shadow-inner transition-all" />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Cloud Bucket Identifier</label>
                                    <input type="text" value={bucketName} onChange={(e) => setBucketName(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-5 py-4 text-sm text-slate-200 font-mono outline-none focus:border-brand-accent shadow-inner transition-all" />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Public Access URL (Cdn)</label>
                                    <input type="text" value={publicBucketUrl} onChange={(e) => setPublicBucketUrl(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-5 py-4 text-sm text-slate-200 font-mono outline-none focus:border-brand-accent shadow-inner transition-all" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="flex justify-end px-8 py-6 border-t border-slate-700 bg-slate-900/30">
                    <button onClick={handleWebhookUpload} disabled={isUploading || stageAssets.length === 0 || !targetFolder} className="bg-brand-accent hover:opacity-90 text-white font-black text-[12px] uppercase tracking-[0.3em] py-5 px-12 rounded-2xl min-w-[280px] flex items-center justify-center gap-4 disabled:opacity-30 transition-all active:scale-95 shadow-2xl">
                        {isUploading ? <Loader2 size={18} className="animate-spin"/> : <CloudUpload size={20} />} 
                        {isUploading ? 'SYNCHRONIZING...' : 'START CLOUD SYNC'}
                    </button>
                </div>
            </div>
        </div>
      )}

      {statusMessage && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[200] animate-in slide-in-from-top-12">
          <div className={`px-10 py-6 rounded-[2rem] shadow-2xl border-2 flex items-center gap-6 font-black text-[14px] uppercase tracking-[0.15em] min-w-[420px] backdrop-blur-md ${statusMessage.type === 'error' ? 'bg-orange-50/90 border-brand-danger text-brand-danger shadow-brand-danger/20' : 'bg-emerald-50/90 border-emerald-400 text-emerald-600 shadow-emerald-400/20'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-inner ${statusMessage.type === 'error' ? 'bg-brand-danger/10' : 'bg-emerald-500/10'}`}>
              {statusMessage.type === 'error' ? <AlertCircle size={24}/> : <Check size={24}/>}
            </div>
            {statusMessage.text}
            <button onClick={() => setStatusMessage(null)} className="ml-auto opacity-30 hover:opacity-100"><X size={18}/></button>
          </div>
        </div>
      )}
    </div>
  );
};
