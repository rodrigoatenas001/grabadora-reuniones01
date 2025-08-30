import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Download, Mic, MicOff, Flag, Clock, FileText, Scissors, Share2, Calendar, Users, Save, Sparkles, Copy, Check } from "lucide-react";
import { createClient } from '@supabase/supabase-js';
import { gapi } from 'gapi-script';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

function formatTime(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const s = (totalSeconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

const MARKER_TYPES = [
  { key: "acuerdo", label: "Acuerdo" },
  { key: "tarea", label: "Tarea" },
  { key: "duda", label: "Duda" },
  { key: "nota", label: "Nota" },
] as const;

type MarkerType = typeof MARKER_TYPES[number]["key"];

type Marker = {
  id: string;
  tms: number;
  type: MarkerType;
  text: string;
};

export default function MeetingRecorderApp() {
  const [meetingTitle, setMeetingTitle] = useState("Reunión sin título");
  const [meetingDate, setMeetingDate] = useState<string>(() => new Date().toISOString().slice(0, 16));
  const [attendees, setAttendees] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [useVideo, setUseVideo] = useState(false);
  const [autoTranscribe, setAutoTranscribe] = useState(true);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startTimeRef = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const rafRef = useRef<number | null>(null);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);
  const [supportsSpeech, setSupportsSpeech] = useState(false);
  const recognitionRef = useRef<any>(null);
  const [transcript, setTranscript] = useState("");
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [markerType, setMarkerType] = useState<MarkerType>("nota");
  const [markerText, setMarkerText] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isRecording) return;
    const tick = () => {
      if (startTimeRef.current != null) {
        setElapsed(Date.now() - startTimeRef.current);
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isRecording]);

  useEffect(() => {
    const SR = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (SR) {
      setSupportsSpeech(true);
      const rec = new SR();
      rec.lang = "es-ES";
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event: any) => {
        let finalText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) finalText += res[0].transcript + " ";
        }
        if (finalText) setTranscript((prev) => (prev + " " + finalText).trim());
      };
      recognitionRef.current = rec;
    }
  }, []);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: useVideo });
      streamRef.current = stream;
      if (useVideo && videoEl) { videoEl.srcObject = stream; await videoEl.play(); }
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm";
      const mr = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mr;
      chunksRef.current = [];
      mr.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => { const blob = new Blob(chunksRef.current, { type: mr.mimeType }); setAudioURL(URL.createObjectURL(blob)); };
      mr.start(1000);
      startTimeRef.current = Date.now(); setElapsed(0); setIsRecording(true);
      if (autoTranscribe && supportsSpeech && recognitionRef.current) { try { recognitionRef.current.start(); } catch {} }
    } catch (err) { alert("No se pudo acceder al micrófono/cámara."); console.error(err); }
  }

  function stopRecording() { mediaRecorderRef.current?.stop(); streamRef.current?.getTracks().forEach(t => t.stop()); setIsRecording(false); startTimeRef.current = null; if (recognitionRef.current) { try { recognitionRef.current.stop(); } catch {} } }

  function addMarker() { if (startTimeRef.current == null) return; const id = crypto.randomUUID(); setMarkers(m => [...m, { id, tms: elapsed, type: markerType, text: markerText.trim() || markerType.toUpperCase() }]); setMarkerText(""); }
  function deleteMarker(id: string) { setMarkers(m => m.filter(x => x.id !== id)); }

  const minutes = useMemo(() => {
    const acc: { acuerdos: string[]; tareas: string[]; dudas: string[]; notas: string[] } = { acuerdos: [], tareas: [], dudas: [], notas: [] };
    markers.forEach(m => { const line = `${formatTime(m.tms)} — ${m.text}`; if (m.type === "acuerdo") acc.acuerdos.push(line); if (m.type === "tarea") acc.tareas.push(line); if (m.type === "duda") acc.dudas.push(line); if (m.type === "nota") acc.notas.push(line); });
    const lower = transcript.toLowerCase();
    const sentences = lower.split(/(?<=[\.\!\?])\s+/).map(s => s.trim()).filter(Boolean);
    const byKeyword = (kw: string[]) => sentences.filter(s => kw.some(k => s.includes(k)));
    const acuerdosKw = byKeyword(["acordamos","se acuerda","acuerdo","definimos"]).map(s => `• ${s}`);
    const tareasKw = byKeyword(["tarea","pendiente","responsable","entregar","hacer"]).map(s => `• ${s}`);
    const dudasKw = byKeyword(["duda","pregunta","¿","?","confirmar"]).map(s => `• ${s}`);
    const resumenIntro = sentences.slice(0,3).map(s => `• ${s}`).join("\n");
    return { acuerdos: [...acc.acuerdos,...acuerdosKw], tareas: [...acc.tareas,...tareasKw], dudas: [...acc.dudas,...dudasKw], notas: [...acc.notas], resumenIntro };
  }, [markers, transcript, elapsed]);

  function buildMarkdown() { const dt = new Date(meetingDate); return `# Acta de Reunión — ${meetingTitle}\n\n**Fecha y hora:** ${dt.toLocaleString()}\n\n**Asistentes:** ${attendees || '—'}\n\n## Resumen\n${minutes.resumenIntro || '• (Resumen automático cuando exista transcripción)'}\n\n## Acuerdos\n${minutes.acuerdos.length ? minutes.acuerdos.map(x => `- ${x}`).join("\n") : '- —'}\n\n## Tareas\n${minutes.tareas.length ? minutes.tareas.map(x => `- ${x}`).join("\n") : '- —'}\n\n## Dudas\n${minutes.dudas.length ? minutes.dudas.map(x => `- ${x}`).join("\n") : '- —'}\n\n## Notas\n${minutes.notas.length ? minutes.notas.map(x => `- ${x}`).join("\n") : '- —'}\n\n---\n\n### Transcripción completa\n${transcript || '(Sin transcripción)'}\n`; }

  async function copyToClipboard() { try { await navigator.clipboard.writeText(buildMarkdown()); setCopied(true); setTimeout(() => setCopied(false),2000);} catch {alert("No se pudo copiar al portapapeles");} }

  const RecordingControls = () => (<div className="flex items-center gap-3">{!isRecording ? (<Button onClick={startRecording} size="lg" className="rounded-2xl shadow-md"><Mic className="mr-2 h-5 w-5"/> Iniciar</Button>) : (<Button onClick={stopRecording} variant="destructive" size="lg" className="rounded-2xl shadow-md"><MicOff className="mr-2 h-5 w-5"/> Detener</Button>)}<div className="text-sm text-muted-foreground flex items-center gap-2"><Clock className="h-4 w-4"/><span className="font-mono">{formatTime(elapsed)}</span></div><div className="flex items-center gap-2"><Switch id="video" checked={useVideo} onCheckedChange={setUseVideo} /><Label htmlFor="video">Video</Label></div><div className="flex items-center gap-2"><Switch id="stt" checked={autoTranscribe} onCheckedChange={setAutoTranscribe} /><Label htmlFor="stt">Transcribir</Label>{!supportsSpeech && <Badge variant="secondary">No soportado</Badge>}</div></div>);

  return (<div className="min-h-screen w-full bg-gradient-to-b from-white to-slate-50 p-6"><div className="max-w-6xl mx-auto grid gap-6"><motion.h1 initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-4xl font-bold tracking-tight">Grabador de Reuniones <span className="text-slate-500">(MVP)</span></motion.h1><Card className="rounded-2xl"><CardHeader className="pb-2"><CardTitle className="text-xl flex items-center gap-2"><Calendar className="h-5 w-5"/> Datos de la reunión</CardTitle></CardHeader><CardContent className="grid md:grid-cols-3 gap-4"><div><Label>Título</Label><Input value={meetingTitle} onChange={(e) => setMeetingTitle(e.target.value)} placeholder="E.g., Weekly Standup"/></div><div><Label>Fecha y hora</Label><Input type="datetime-local" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} /></div><div><Label className="flex items-center gap-2"><Users className="h-4 w-4"/>Asistentes</Label><Input value={attendees} onChange={(e) => setAttendees(e.target.value)} placeholder="Nombre 1, Nombre 2, ..."/></div></CardContent></Card></div></div>);
}
