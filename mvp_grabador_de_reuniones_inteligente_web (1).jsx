import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { getAuth, signInAnonymously } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, onSnapshot, collection } from "firebase/firestore";

// Componente Button simplificado
function Button({ children, onClick, variant = "default", size = "default", className = "" }) {
    const baseStyle = "flex items-center justify-center rounded-2xl shadow-md transition-colors duration-200";
    const variantStyles = {
        default: "bg-blue-600 text-white hover:bg-blue-700",
        destructive: "bg-red-600 text-white hover:bg-red-700",
        outline: "bg-white text-gray-800 border border-gray-300 hover:bg-gray-100",
        secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
    };
    const sizeStyles = {
        default: "px-4 py-2 text-sm",
        lg: "px-6 py-3 text-lg",
    };
    const combinedStyle = `${baseStyle} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;
    return <button onClick={onClick} className={combinedStyle}>{children}</button>;
}

// Componente Card simplificado
function Card({ children, className = "" }) {
    return <div className={`bg-white rounded-2xl shadow-lg p-6 ${className}`}>{children}</div>;
}

// Componente CardHeader simplificado
function CardHeader({ children, className = "" }) {
    return <div className={`mb-4 ${className}`}>{children}</div>;
}

// Componente CardTitle simplificado
function CardTitle({ children, className = "" }) {
    return <h2 className={`text-xl font-semibold ${className}`}>{children}</h2>;
}

// Componente CardContent simplificado
function CardContent({ children, className = "" }) {
    return <div className={`${className}`}>{children}</div>;
}

// Componente Input simplificado
function Input({ value, onChange, placeholder, type = "text", className = "" }) {
    return <input type={type} value={value} onChange={onChange} placeholder={placeholder} className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`} />;
}

// Componente Textarea simplificado
function Textarea({ value, onChange, placeholder, className = "" }) {
    return <textarea value={value} onChange={onChange} placeholder={placeholder} rows="4" className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`} />;
}

// Componente Badge simplificado
function Badge({ children, variant = "default", className = "" }) {
    const baseStyle = "px-2 py-1 rounded-full text-xs font-medium";
    const variantStyles = {
        default: "bg-blue-500 text-white",
        secondary: "bg-gray-200 text-gray-800",
        outline: "border border-gray-300 text-gray-800",
    };
    return <span className={`${baseStyle} ${variantStyles[variant]} ${className}`}>{children}</span>;
}

// Componente Tabs simplificado
function Tabs({ children, defaultValue }) {
    const [activeTab, setActiveTab] = useState(defaultValue);
    return (
        <div>
            {React.Children.map(children, child => {
                if (child.type === TabsList) {
                    return React.cloneElement(child, { activeTab, setActiveTab });
                }
                if (child.type === TabsContent && child.props.value === activeTab) {
                    return child;
                }
                return null;
            })}
        </div>
    );
}

function TabsList({ children, activeTab, setActiveTab, className }) {
    return (
        <div className={`flex items-center justify-center p-1 bg-gray-100 rounded-xl ${className}`}>
            {React.Children.map(children, child =>
                React.cloneElement(child, { isActive: child.props.value === activeTab, setActiveTab })
            )}
        </div>
    );
}

function TabsTrigger({ children, value, isActive, setActiveTab }) {
    const activeStyle = "bg-white text-gray-900 shadow-sm";
    const inactiveStyle = "text-gray-500 hover:text-gray-900";
    return (
        <button
            onClick={() => setActiveTab(value)}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${isActive ? activeStyle : inactiveStyle}`}
        >
            {children}
        </button>
    );
}

function TabsContent({ children, value }) {
    return <div className="mt-4">{children}</div>;
}

// Componente DropdownMenu simplificado
function DropdownMenu({ children }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="relative">
            {React.Children.map(children, child => {
                if (child.type === DropdownMenuTrigger) {
                    return React.cloneElement(child, { onClick: () => setOpen(!open) });
                }
                if (child.type === DropdownMenuContent) {
                    return React.cloneElement(child, { open, setOpen });
                }
                return null;
            })}
        </div>
    );
}

function DropdownMenuTrigger({ children, onClick, asChild }) {
    if (asChild) {
        const child = React.Children.only(children);
        return React.cloneElement(child, { onClick });
    }
    return <button onClick={onClick}>{children}</button>;
}

function DropdownMenuContent({ children, open, setOpen }) {
    if (!open) return null;
    return (
        <div className="absolute z-50 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none" role="menu">
            <div className="py-1">
                {React.Children.map(children, child => {
                    if (child.type === DropdownMenuItem) {
                        return React.cloneElement(child, { onSelect: () => setOpen(false) });
                    }
                    return child;
                })}
            </div>
        </div>
    );
}

function DropdownMenuItem({ children, onSelect }) {
    return (
        <a href="#" onClick={(e) => { e.preventDefault(); onSelect(); }} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" role="menuitem">
            {children}
        </a>
    );
}

function DropdownMenuLabel({ children }) {
    return <div className="block px-4 py-2 text-xs text-gray-500">{children}</div>;
}

function DropdownMenuSeparator() {
    return <div className="h-px w-full bg-gray-200 my-1"></div>;
}

// Componente Switch simplificado
function Switch({ id, checked, onCheckedChange }) {
    const [isChecked, setIsChecked] = useState(checked);
    const toggle = () => {
        const newState = !isChecked;
        setIsChecked(newState);
        onCheckedChange(newState);
    };

    return (
        <button
            id={id}
            onClick={toggle}
            role="switch"
            aria-checked={isChecked}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isChecked ? 'bg-blue-600' : 'bg-gray-200'}`}
        >
            <span
                className={`transform transition-transform duration-200 ease-in-out ${isChecked ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 rounded-full bg-white`}
            />
        </button>
    );
}

// Componente Label simplificado
function Label({ children, htmlFor }) {
    return <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">{children}</label>;
}

// Iconos de Lucide React (simulados)
const Mic = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>;
const MicOff = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="1" x2="23" y1="1" y2="23"/><path d="M9.25 9.25V5a3 3 0 0 1 6 0v2"/><path d="M16 10v2a4 4 0 0 1-5.32 3.79"/><path d="M5 10v2a7 7 0 0 0 12.35 4.35"/><path d="M19 19v-2"/><line x1="12" x2="12" y1="22" y2="19"/></svg>;
const Flag = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2s4-1 4-1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>;
const Clock = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const FileText = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>;
const Download = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>;
const Calendar = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>;
const Users = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const Save = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>;
const Sparkles = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v1"/><path d="M16 21l-2-2h-3"/><path d="M15 5l-2-2h-3"/><path d="M21 9v2a4 4 0 0 1-4 4H7"/><path d="M19 12a1 1 0 0 0-1-1h-2"/><path d="M16 12a1 1 0 0 0-1-1h-2"/><path d="M21 15v-2a4 4 0 0 0-4-4H7"/></svg>;
const Copy = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="13" height="13" x="9" y="9" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>;
const Check = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;

// Helper function to format time
function formatTime(ms) {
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
];

const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

export default function App() {
    const [meetingTitle, setMeetingTitle] = useState("Reunión sin título");
    const [meetingDate, setMeetingDate] = useState(() => new Date().toISOString().slice(0, 16));
    const [attendees, setAttendees] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [useVideo, setUseVideo] = useState(false);
    const [autoTranscribe, setAutoTranscribe] = useState(true);
    const mediaRecorderRef = useRef(null);
    const streamRef = useRef(null);
    const chunksRef = useRef([]);
    const startTimeRef = useRef(null);
    const [elapsed, setElapsed] = useState(0);
    const rafRef = useRef(null);
    const [audioURL, setAudioURL] = useState(null);
    const [supportsSpeech, setSupportsSpeech] = useState(false);
    const recognitionRef = useRef(null);
    const [transcript, setTranscript] = useState("");
    const [markers, setMarkers] = useState([]);
    const [markerType, setMarkerType] = useState("nota");
    const [markerText, setMarkerText] = useState("");
    const [copied, setCopied] = useState(false);
    const [db, setDb] = useState(null);
    const [auth, setAuth] = useState(null);
    const [userId, setUserId] = useState(null);
    const [savedMeetings, setSavedMeetings] = useState([]);
    const videoEl = useRef(null);
    const [isSaved, setIsSaved] = useState(false);
    const [lastSavedId, setLastSavedId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Initialize Firebase
    useEffect(() => {
        try {
            const app = initializeApp(firebaseConfig);
            const dbInstance = getFirestore(app);
            const authInstance = getAuth(app);
            setDb(dbInstance);
            setAuth(authInstance);

            const unsubscribe = authInstance.onAuthStateChanged(async (user) => {
                if (user) {
                    setUserId(user.uid);
                } else {
                    await signInAnonymously(authInstance);
                }
            });
            return () => unsubscribe();
        } catch (e) {
            setError("Error al inicializar Firebase. Revise la configuración.");
            console.error(e);
        }
    }, []);

    // Fetch meetings from Firestore
    useEffect(() => {
        if (!db || !auth || !auth.currentUser) return;
        setUserId(auth.currentUser.uid);

        const meetingsCollection = collection(db, `artifacts/${appId}/users/${userId}/meetings`);
        const unsubscribe = onSnapshot(meetingsCollection, (snapshot) => {
            const meetings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setSavedMeetings(meetings);
        });
        return () => unsubscribe();
    }, [db, auth, userId, appId]);

    // Timer logic
    useEffect(() => {
        if (!isRecording) {
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current);
            }
            return;
        }

        const tick = () => {
            if (startTimeRef.current != null) {
                setElapsed(Date.now() - startTimeRef.current);
                rafRef.current = requestAnimationFrame(tick);
            }
        };

        rafRef.current = requestAnimationFrame(tick);

        return () => {
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current);
            }
        };
    }, [isRecording]);

    // Speech recognition logic
    useEffect(() => {
        const SR = window.webkitSpeechRecognition || window.SpeechRecognition;
        if (SR) {
            setSupportsSpeech(true);
            const rec = new SR();
            rec.lang = "es-ES";
            rec.continuous = true;
            rec.interimResults = true;
            rec.onresult = (event) => {
                let finalText = "";
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const res = event.results[i];
                    if (res.isFinal) {
                        finalText += res[0].transcript + " ";
                    }
                }
                if (finalText) {
                    setTranscript((prev) => (prev + " " + finalText).trim());
                }
            };
            recognitionRef.current = rec;
        }
    }, []);

    const startRecording = async () => {
        setIsSaved(false);
        setLastSavedId(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: useVideo });
            streamRef.current = stream;
            if (useVideo && videoEl.current) {
                videoEl.current.srcObject = stream;
                await videoEl.current.play();
            }
            const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm";
            const mr = new MediaRecorder(stream, { mimeType });
            mediaRecorderRef.current = mr;
            chunksRef.current = [];
            mr.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };
            mr.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: mr.mimeType });
                setAudioURL(URL.createObjectURL(blob));
            };
            mr.start(1000);
            startTimeRef.current = Date.now();
            setElapsed(0);
            setIsRecording(true);
            if (autoTranscribe && supportsSpeech && recognitionRef.current) {
                try {
                    recognitionRef.current.start();
                } catch (e) {
                    console.error("Speech recognition start failed:", e);
                }
            }
        } catch (err) {
            console.error("No se pudo acceder al micrófono/cámara:", err);
            setError("No se pudo acceder al micrófono/cámara.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
        }
        setIsRecording(false);
        startTimeRef.current = null;
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch (e) {
                console.error("Speech recognition stop failed:", e);
            }
        }
    };

    const addMarker = () => {
        if (startTimeRef.current === null) return;
        const id = crypto.randomUUID();
        setMarkers(m => [...m, { id, tms: elapsed, type: markerType, text: markerText.trim() || markerType.toUpperCase() }]);
        setMarkerText("");
    };

    const deleteMarker = (id) => {
        setMarkers(m => m.filter(x => x.id !== id));
    };

    const minutes = useMemo(() => {
        const acc = { acuerdos: [], tareas: [], dudas: [], notas: [] };
        markers.forEach(m => {
            const line = `${formatTime(m.tms)} — ${m.text}`;
            if (m.type === "acuerdo") acc.acuerdos.push(line);
            if (m.type === "tarea") acc.tareas.push(line);
            if (m.type === "duda") acc.dudas.push(line);
            if (m.type === "nota") acc.notas.push(line);
        });
        const lower = transcript.toLowerCase();
        const sentences = lower.split(/(?<=[\.\!\?])\s+/).map(s => s.trim()).filter(Boolean);
        const byKeyword = (kw) => sentences.filter(s => kw.some(k => s.includes(k)));
        const acuerdosKw = byKeyword(["acordamos", "se acuerda", "acuerdo", "definimos"]).map(s => `• ${s}`);
        const tareasKw = byKeyword(["tarea", "pendiente", "responsable", "entregar", "hacer"]).map(s => `• ${s}`);
        const dudasKw = byKeyword(["duda", "pregunta", "¿", "?", "confirmar"]).map(s => `• ${s}`);
        const resumenIntro = sentences.slice(0, 3).map(s => `• ${s}`).join("\n");
        return { acuerdos: [...acc.acuerdos, ...acuerdosKw], tareas: [...acc.tareas, ...tareasKw], dudas: [...acc.dudas, ...dudasKw], notas: [...acc.notas], resumenIntro };
    }, [markers, transcript]);

    const buildMarkdown = () => {
        const dt = new Date(meetingDate);
        return `# Acta de Reunión — ${meetingTitle}\n\n**Fecha y hora:** ${dt.toLocaleString()}\n\n**Asistentes:** ${attendees || '—'}\n\n## Resumen\n${minutes.resumenIntro || '• (Resumen automático cuando exista transcripción)'}\n\n## Acuerdos\n${minutes.acuerdos.length ? minutes.acuerdos.map(x => `- ${x}`).join("\n") : '- —'}\n\n## Tareas\n${minutes.tareas.length ? minutes.tareas.map(x => `- ${x}`).join("\n") : '- —'}\n\n## Dudas\n${minutes.dudas.length ? minutes.dudas.map(x => `- ${x}`).join("\n") : '- —'}\n\n## Notas\n${minutes.notas.length ? minutes.notas.map(x => `- ${x}`).join("\n") : '- —'}\n\n---\n\n### Transcripción completa\n${transcript || '(Sin transcripción)'}\n`;
    };

    const saveMeeting = async () => {
        if (!db || !userId) {
            setError("Firebase no está inicializado. Por favor, recargue la página.");
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const meetingData = {
                title: meetingTitle,
                date: meetingDate,
                attendees: attendees,
                transcript: transcript,
                markers: markers,
                createdAt: new Date(),
            };
            const docRef = doc(db, `artifacts/${appId}/users/${userId}/meetings`, lastSavedId || crypto.randomUUID());
            await setDoc(docRef, meetingData, { merge: true });
            setIsSaved(true);
            setLastSavedId(docRef.id);
            console.log("Document successfully written!");
        } catch (e) {
            console.error("Error al guardar el documento:", e);
            setError("Error al guardar la reunión.");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        try {
            navigator.clipboard.writeText(buildMarkdown());
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (e) {
            console.error("No se pudo copiar al portapapeles:", e);
            setError("No se pudo copiar al portapapeles. Por favor, copie manualmente.");
        }
    };

    const handleDownload = () => {
        const markdown = buildMarkdown();
        const blob = new Blob([markdown], { type: 'text/markdown' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${meetingTitle.replace(/\s/g, '_')}_acta.md`;
        link.click();
        URL.revokeObjectURL(link.href);
    };

    const RecordingControls = () => (
        <div className="flex flex-col md:flex-row items-center gap-3 p-4 bg-white rounded-xl shadow-md">
            {!isRecording ? (
                <Button onClick={startRecording} size="lg" className="w-full md:w-auto">
                    <Mic className="mr-2 h-5 w-5" /> Iniciar
                </Button>
            ) : (
                <Button onClick={stopRecording} variant="destructive" size="lg" className="w-full md:w-auto">
                    <MicOff className="mr-2 h-5 w-5" /> Detener
                </Button>
            )}
            <div className="text-sm text-gray-500 flex items-center gap-2 mt-2 md:mt-0">
                <Clock className="h-4 w-4" />
                <span className="font-mono">{formatTime(elapsed)}</span>
            </div>
            <div className="flex items-center gap-2 mt-2 md:mt-0">
                <Switch id="video" checked={useVideo} onCheckedChange={setUseVideo} />
                <Label htmlFor="video">Video</Label>
            </div>
            <div className="flex items-center gap-2 mt-2 md:mt-0">
                <Switch id="stt" checked={autoTranscribe} onCheckedChange={setAutoTranscribe} />
                <Label htmlFor="stt">Transcribir</Label>
                {!supportsSpeech && <Badge variant="secondary">No soportado</Badge>}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen w-full bg-slate-50 p-6 flex flex-col items-center">
            <style>
                {`
                body { font-family: 'Inter', sans-serif; }
                .text-shadow { text-shadow: 2px 2px 4px rgba(0,0,0,0.1); }
                `}
            </style>
            <div className="max-w-6xl mx-auto w-full grid gap-6">
                <motion.h1
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl md:text-4xl font-bold tracking-tight text-center text-gray-800 text-shadow"
                >
                    Grabador de Reuniones <span className="text-slate-500">(MVP)</span>
                </motion.h1>

                {error && <div className="p-4 bg-red-100 text-red-700 rounded-xl text-center font-medium mt-4">{error}</div>}

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xl flex items-center gap-2">
                            <Calendar className="h-5 w-5" /> Datos de la reunión
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid md:grid-cols-3 gap-4">
                        <div>
                            <Label>Título</Label>
                            <Input value={meetingTitle} onChange={(e) => setMeetingTitle(e.target.value)} placeholder="Ej: Standup Semanal" />
                        </div>
                        <div>
                            <Label>Fecha y hora</Label>
                            <Input type="datetime-local" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} />
                        </div>
                        <div>
                            <Label className="flex items-center gap-2"><Users className="h-4 w-4" />Asistentes</Label>
                            <Input value={attendees} onChange={(e) => setAttendees(e.target.value)} placeholder="Nombre 1, Nombre 2, ..." />
                        </div>
                    </CardContent>
                </Card>

                <RecordingControls />

                {useVideo && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Vista previa de video</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <video ref={videoEl} className="w-full h-auto rounded-xl shadow-inner"></video>
                        </CardContent>
                    </Card>
                )}

                <Tabs defaultValue="transcripcion">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="transcripcion">Transcripción</TabsTrigger>
                        <TabsTrigger value="acta">Acta & Resumen</TabsTrigger>
                    </TabsList>
                    <TabsContent value="transcripcion" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" /> Transcripción en vivo</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Textarea value={transcript} onChange={(e) => setTranscript(e.target.value)} placeholder="La transcripción aparecerá aquí en tiempo real..." />
                                <div className="flex items-center justify-between mt-4">
                                    <div className="flex items-center gap-2">
                                        <div className="relative">
                                            <Input
                                                type="text"
                                                value={markerText}
                                                onChange={(e) => setMarkerText(e.target.value)}
                                                placeholder={`Añadir ${markerType}...`}
                                                className="pr-20"
                                            />
                                            <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                                                <Badge>{markerType.charAt(0).toUpperCase() + markerType.slice(1)}</Badge>
                                            </div>
                                        </div>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="outline" className="w-10 h-10 p-0 rounded-full">
                                                    <Flag />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuLabel>Tipo de marcador</DropdownMenuLabel>
                                                <DropdownMenuSeparator />
                                                {MARKER_TYPES.map(m => (
                                                    <DropdownMenuItem key={m.key} onSelect={() => setMarkerType(m.key)}>
                                                        {m.label}
                                                    </DropdownMenuItem>
                                                ))}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                        <Button onClick={addMarker} variant="secondary">
                                            Añadir
                                        </Button>
                                    </div>
                                    <Badge>{markers.length} marcadores</Badge>
                                </div>
                                <div className="mt-4 flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                                    {markers.sort((a,b) => a.tms - b.tms).map(marker => (
                                        <Badge key={marker.id} variant="secondary" className="cursor-pointer">
                                            <span className="font-mono text-gray-600 mr-2">{formatTime(marker.tms)}</span>
                                            {marker.text}
                                            <button onClick={() => deleteMarker(marker.id)} className="ml-2 text-red-500 hover:text-red-700">
                                                &times;
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="acta" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5" /> Acta de reunión generada</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Textarea value={buildMarkdown()} readOnly placeholder="El acta de reunión se generará aquí automáticamente..." className="font-mono" />
                                <div className="flex gap-2 mt-4">
                                    <Button onClick={copyToClipboard} variant="outline" className="flex-1">
                                        {copied ? <><Check className="mr-2" /> Copiado</> : <><Copy className="mr-2" /> Copiar</>}
                                    </Button>
                                    <Button onClick={handleDownload} variant="outline" className="flex-1">
                                        <Download className="mr-2" /> Descargar (.md)
                                    </Button>
                                    <Button onClick={saveMeeting} disabled={loading} className="flex-1">
                                        <Save className="mr-2" /> {loading ? "Guardando..." : "Guardar"}
                                    </Button>
                                </div>
                                {isSaved && <div className="text-green-600 text-sm mt-2 text-center">¡Guardado con éxito!</div>}
                            </CardContent>
                        </Card>
                        {savedMeetings.length > 0 && (
                            <Card className="mt-6">
                                <CardHeader>
                                    <CardTitle>Reuniones guardadas</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid gap-4">
                                        {savedMeetings.map((meeting) => (
                                            <div key={meeting.id} className="p-4 border rounded-xl flex items-center justify-between">
                                                <div>
                                                    <div className="font-medium">{meeting.title}</div>
                                                    <div className="text-sm text-gray-500">{new Date(meeting.date).toLocaleString()}</div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Button variant="outline" size="sm" onClick={() => { setMeetingTitle(meeting.title); setMeetingDate(meeting.date); setAttendees(meeting.attendees); setTranscript(meeting.transcript); setMarkers(meeting.markers); setIsSaved(true); setLastSavedId(meeting.id); }}>
                                                        <FileText className="h-4 w-4 mr-2" /> Cargar
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
