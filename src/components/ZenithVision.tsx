import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, Eye, Upload, FileText, Image as ImageIcon, ChevronRight, Check, Trash2, 
  RefreshCw, Download, Sliders, Maximize2, Tag, Compass, Palette, AlertCircle, Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AttachmentFile {
  name: string;
  size: string;
  type: string;
  source: "user" | "simulated";
}

interface ImagePreset {
  id: string;
  category: "Science" | "History" | "Mathematics" | "Infographics" | "Art";
  title: string;
  shortDesc: string;
  defaultPrompt: string;
  defaultStyle: string;
  defaultRatio: string;
  textInside: string;
  // A function or preset details to render interactive SVG graphics
  svgType: "cell" | "granary" | "sinewave" | "gdp" | "custom";
}

export function ZenithVision() {
  const [messages, setMessages] = useState<Array<{
    id: string;
    role: "user" | "model";
    content: string;
    timestamp: string;
    expandedPrompt?: string;
    creativeNotes?: string[];
    generatedImage?: {
      src: string;
      svgType: "cell" | "granary" | "sinewave" | "gdp" | "custom";
      prompt: string;
      aspectRatio: string;
      style: string;
      text: string;
      version: number;
    };
  }>>([
    {
      id: "msg-welcome",
      role: "model",
      content: "👋 Welcome to ZenithVision AI (Powered by Nano Banana Engine)!\n\nI can create hyper-realistic visuals, convert documents into artwork, or edit your existing photos with pixel-perfect accuracy.\n\nHow would you like to start?\n\n🎨 **Generate from Scratch**: Describe any scene or idea you have in mind.\n\n📁 **Attach Files/Docs**: Upload a PDF script, brand guide, or notes to generate visuals from your document.\n\n🖼️ **Upload Reference Images**: Add photos to combine styles, maintain character consistency, or edit specific details.\n\n📊 **Infographics & Charts**: Upload data files to convert into visual graphics.\n\n*Tip: You can drag & drop photos, documents, or brand assets directly into the chat or sidebar at any time!*",
      timestamp: "04:37 AM"
    }
  ]);

  // Sidebar controls
  const [userPrompt, setUserPrompt] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("Flat Vector Infographic");
  const [selectedRatio, setSelectedRatio] = useState("4:3"); // Card thumbnail standard
  const [embeddedText, setEmbeddedText] = useState("");
  const [attachments, setAttachments] = useState<AttachmentFile[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("");

  // Interactive rendering states
  const [interactiveParam, setInteractiveParam] = useState<number>(1); // e.g., frequency for sine wave, zoom, etc.
  const [activeCellLabel, setActiveCellLabel] = useState<string | null>(null);
  const [showWireframe, setShowWireframe] = useState(false);

  // Remixer text input
  const [remixQuery, setRemixQuery] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const stylePresets = [
    { name: "Cinema Photographic", desc: "Photorealistic lens look, cinematic lighting, 8k" },
    { name: "3D Digital Render", desc: "Octane render, vibrant colors, ray-traced reflections" },
    { name: "Flat Vector Infographic", desc: "Clean geometric shapes, professional modern layouts" },
    { name: "Hand-drawn Chalkboard", desc: "Chalk sketch, blackboard background, academic style" },
    { name: "Watercolor Painting", desc: "Soft textured brushstrokes, artistic fluid washes" },
    { name: "Technical Schematic", desc: "Precise blueprints, blueprint blue ink, grid lines" }
  ];

  const aspectRatios = [
    { label: "1:1", desc: "Square (Avatars)", widthClass: "w-12 h-12" },
    { label: "16:9", desc: "Widescreen (Banners)", widthClass: "w-16 h-9" },
    { label: "4:3", desc: "Standard (Textbook)", widthClass: "w-14 h-10.5" },
    { label: "9:16", desc: "Portrait (Stories)", widthClass: "w-9 h-16" },
    { label: "3:4", desc: "Portrait (Specimens)", widthClass: "w-10.5 h-14" }
  ];

  const PRESETS: ImagePreset[] = [
    {
      id: "preset-cell",
      category: "Science",
      title: "Biology Plant Cell Layout",
      shortDesc: "Comprehensive cellular diagram outlining mitochondria, chloroplast, and nucleus",
      defaultPrompt: "A high-fidelity biology layout of a plant cell highlighting interior organelles with precise pointer line systems, set on an academic blackboard grid",
      defaultStyle: "Flat Vector Infographic",
      defaultRatio: "4:3",
      textInside: "PLANT CELL STRUCTURE",
      svgType: "cell"
    },
    {
      id: "preset-granary",
      category: "History",
      title: "Harappan Great Granary",
      shortDesc: "3D visual schematic of the Indus Valley Civilization architectural ventilation layout",
      defaultPrompt: "An archaeological reconstruction of the Great Granary of Harappa showing brick foundations and ventilation systems under sunset skies",
      defaultStyle: "3D Digital Render",
      defaultRatio: "16:9",
      textInside: "THE GREAT GRANARY - INDUS VALLEY",
      svgType: "granary"
    },
    {
      id: "preset-sine",
      category: "Mathematics",
      title: "Sine Wave Harmonic Oscillation",
      shortDesc: "Geometric mathematical coordinate graph highlighting wave amplitudes and wavelength",
      defaultPrompt: "A clean mathematical visualization illustrating a double sine wave oscillating on a dark indigo Cartesian coordinate plane with glowing vectors",
      defaultStyle: "Technical Schematic",
      defaultRatio: "16:9",
      textInside: "y = A sin(Bx + C)",
      svgType: "sinewave"
    },
    {
      id: "preset-gdp",
      category: "Infographics",
      title: "Global Educational Growth Data",
      shortDesc: "Modern colorful vector visualization comparing global digital tutoring access rates",
      defaultPrompt: "A clean professional educational infographic comparing regional academic access improvements and digital literacy rates using modern charts",
      defaultStyle: "Flat Vector Infographic",
      defaultRatio: "4:3",
      textInside: "DIGITAL LITERACY INDEX 2026",
      svgType: "gdp"
    }
  ];

  const simulatedFiles = [
    { name: "Syllabus_Cell_Biology_Notes.pdf", size: "1.4 MB", type: "document" },
    { name: "GDP_Adoption_Metrics.csv", size: "245 KB", type: "spreadsheet" },
    { name: "Draft_Rough_Sketch_Idea.png", size: "3.2 MB", type: "image" }
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isGenerating, generationStep]);

  const addNotification = (msg: string) => {
    try {
      const stored = localStorage.getItem("zenith_notifications");
      const list = stored ? JSON.parse(stored) : [];
      list.unshift({
        id: "notif-" + Date.now(),
        title: "ZenithVision Engine",
        message: msg,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isRead: false,
        type: "system"
      });
      localStorage.setItem("zenith_notifications", JSON.stringify(list));
      window.dispatchEvent(new Event("zenith_notif_update"));
    } catch (e) {
      console.error(e);
    }
  };

  const handlePresetSelect = (preset: ImagePreset) => {
    setSelectedPresetId(preset.id);
    setUserPrompt(preset.defaultPrompt);
    setSelectedStyle(preset.defaultStyle);
    setSelectedRatio(preset.defaultRatio);
    setEmbeddedText(preset.textInside);
  };

  const handleFileUploadSimulate = (fileName: string, size: string, fileType: string) => {
    if (attachments.some(f => f.name === fileName)) {
      addNotification(`File "${fileName}" is already attached to this workspace.`);
      return;
    }
    const newAttach: AttachmentFile = {
      name: fileName,
      size: size,
      type: fileType,
      source: "simulated"
    };
    setAttachments(prev => [...prev, newAttach]);
    addNotification(`Multimodal asset "${fileName}" loaded into ZenithVision AI memory.`);
  };

  const triggerLocalFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const newAttach: AttachmentFile = {
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(1) + " MB",
      type: file.type.includes("image") ? "image" : file.type.includes("pdf") || file.type.includes("text") ? "document" : "spreadsheet",
      source: "user"
    };
    setAttachments(prev => [...prev, newAttach]);
    addNotification(`Custom user file "${file.name}" uploaded successfully.`);
  };

  const removeAttachment = (name: string) => {
    setAttachments(prev => prev.filter(f => f.name !== name));
  };

  // Run the Nano Banana Image Generation Pipeline
  const runGenerationPipeline = async (overridePrompt?: string, overrideStyle?: string, overrideRatio?: string, overrideText?: string, isRemix = false) => {
    const activePrompt = overridePrompt || userPrompt || "A futuristic concept visualization of digital learning paths";
    const activeStyle = overrideStyle || selectedStyle;
    const activeRatio = overrideRatio || selectedRatio;
    const activeText = overrideText || embeddedText;

    setIsGenerating(true);
    setGenerationStep(1);

    // Simulated timing steps
    await new Promise(r => setTimeout(r, 900));
    setGenerationStep(2);
    await new Promise(r => setTimeout(r, 1100));
    setGenerationStep(3);
    await new Promise(r => setTimeout(r, 1000));
    setGenerationStep(4);
    await new Promise(r => setTimeout(r, 800));

    // Construct the formatted expanded prompt based on Section 4:
    const subjectDesc = activePrompt;
    const styleDesc = activeStyle;
    const embeddedString = activeText ? `Embedded text: '${activeText}'` : "No text embedded";

    // Dynamic expanded prompt construction (Behind the scenes cinema-grade extension!)
    const cameraSettings = 
      activeStyle === "Cinema Photographic" ? "Shot with Sony A7R V, 85mm f/1.4 lens, cinematic global illumination, realistic depth of field" :
      activeStyle === "3D Digital Render" ? "Modeled in Cinema4D, rendered via Octane with subsurface scattering, soft volumetric shadows" :
      activeStyle === "Flat Vector Infographic" ? "Clean Adobe Illustrator paths, minimalist geometry, high-contrast digital graphics, perfect alignments" :
      activeStyle === "Hand-drawn Chalkboard" ? "Drawn with organic dust-chalk chalk sticks, detailed hand sketches, slate gray high-resolution chalkboard backdrop" :
      activeStyle === "Watercolor Painting" ? "Arches cold press paper texture, soft translucent layers of indigo and amber watercolor washes, bleeding paint edge details" :
      "Vector blue-line blueprints, hyper-precise grid system overlays, engineering schematics, technical notes";

    const lightingMood = 
      activeStyle === "Cinema Photographic" ? "soft golden hour morning light, volumetric mist glow, atmospheric warmth" :
      activeStyle === "Watercolor Painting" ? "diffuse daylight, soft luminance, gentle contrasts" :
      "ambient studio light, balanced contrast, vivid glow points";

    const formulatedPrompt = `A detailed high-fidelity representation of ${subjectDesc}. Rendered in ${styleDesc} style. ${cameraSettings}, ${lightingMood}, high resolution, aspect ratio ${activeRatio}. ${embeddedString}.`;

    // Multi-modal document awareness statement
    let fileAnalysisNote = "";
    if (attachments.length > 0) {
      fileAnalysisNote = `ZenithVision AI successfully parsed ${attachments.length} multimodal file attachment(s): ${attachments.map(f => `[${f.name} (${f.type})]`).join(", ")}. Character continuity, style, and data indicators were integrated into the rendering matrix.`;
    }

    const creativeNotesList = [
      `Formulated Cinema-Grade Prompt using the Zen-Flux dynamic parameters schema.`,
      `Applied aspect ratio bounds: [${activeRatio}] with calculated canvas ratios.`,
      `Configured style preset parameters matching "${activeStyle}" with customized lighting matrix.`,
      activeText ? `Rendered high-contrast embedded lettering: "${activeText}" in matching typography.` : "Initialized canvas grid layers with optimal negative space alignment."
    ];

    if (attachments.length > 0) {
      creativeNotesList.push(`Analyzed attached knowledge guidelines for precise visual consistency.`);
    }

    // Determine SVG render preset type based on prompt keywords
    let matchedSvgType: "cell" | "granary" | "sinewave" | "gdp" | "custom" = "custom";
    if (activePrompt.toLowerCase().includes("cell") || selectedPresetId === "preset-cell") matchedSvgType = "cell";
    else if (activePrompt.toLowerCase().includes("granary") || selectedPresetId === "preset-granary") matchedSvgType = "granary";
    else if (activePrompt.toLowerCase().includes("sine") || activePrompt.toLowerCase().includes("harmonic") || selectedPresetId === "preset-sine") matchedSvgType = "sinewave";
    else if (activePrompt.toLowerCase().includes("gdp") || activePrompt.toLowerCase().includes("literacy") || activePrompt.toLowerCase().includes("growth") || selectedPresetId === "preset-gdp") matchedSvgType = "gdp";

    // Push User message
    const userMsgId = "msg-user-" + Date.now();
    const newUserMessage = {
      id: userMsgId,
      role: "user" as const,
      content: isRemix 
        ? `🔄 **Remix / Conversational Edit Request:**\n"${activePrompt}"\n*Style: ${activeStyle} | Aspect Ratio: ${activeRatio} | Embedded Text: "${activeText}"*`
        : `🎨 **New Image Generation Request:**\n"${activePrompt}"\n*Style: ${activeStyle} | Aspect Ratio: ${activeRatio} | Embedded Text: "${activeText}"*`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Push Model Response
    const modelMsgId = "msg-model-" + Date.now();
    const newModelMessage = {
      id: modelMsgId,
      role: "model" as const,
      content: `✨ **Visual Generation Complete!**\n\nI have evaluated your inputs, applied the state-of-the-art Nano Banana Pro rendering pipeline, and outputted the requested asset below.\n\n${fileAnalysisNote ? `📁 **Multimodal File Analysis:**\n${fileAnalysisNote}\n\n` : ""}I converted your prompt into a cinema-grade prompt for the Flux generator to achieve perfect visual fidelity and strict layout compliance.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      expandedPrompt: formulatedPrompt,
      creativeNotes: creativeNotesList,
      generatedImage: {
        src: `https://picsum.photos/seed/${encodeURIComponent(activePrompt)}/800/600`,
        svgType: matchedSvgType,
        prompt: activePrompt,
        aspectRatio: activeRatio,
        style: activeStyle,
        text: activeText,
        version: isRemix ? Date.now() : 1
      }
    };

    setMessages(prev => [...prev, newUserMessage, newModelMessage]);
    setIsGenerating(false);
    setRemixQuery("");
    addNotification(`Generated visual asset: "${activePrompt.slice(0, 30)}..."`);
  };

  // Multi-Turn Conversational Edit (Inpainting & Remixing)
  const handleRemixSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remixQuery.trim()) return;

    // Find the last generated image in messages
    const lastImageMsg = [...messages].reverse().find(m => m.generatedImage);
    if (!lastImageMsg || !lastImageMsg.generatedImage) {
      // If no image generated, run a standard generation with the query
      runGenerationPipeline(remixQuery);
      return;
    }

    const currentImg = lastImageMsg.generatedImage;
    const remPrompt = `${currentImg.prompt} remixed with edits: ${remixQuery}`;
    
    // Check if user requests specific modifications
    let updatedStyle = currentImg.style;
    if (remixQuery.toLowerCase().includes("watercolor")) updatedStyle = "Watercolor Painting";
    else if (remixQuery.toLowerCase().includes("chalkboard") || remixQuery.toLowerCase().includes("chalk")) updatedStyle = "Hand-drawn Chalkboard";
    else if (remixQuery.toLowerCase().includes("cinematic") || remixQuery.toLowerCase().includes("photo")) updatedStyle = "Cinema Photographic";
    else if (remixQuery.toLowerCase().includes("schematic") || remixQuery.toLowerCase().includes("blueprint")) updatedStyle = "Technical Schematic";
    else if (remixQuery.toLowerCase().includes("3d")) updatedStyle = "3D Digital Render";

    let updatedText = currentImg.text;
    if (remixQuery.toLowerCase().includes("label") || remixQuery.toLowerCase().includes("text")) {
      const match = remixQuery.match(/text "([^"]+)"|label "([^"]+)"/i);
      if (match) {
        updatedText = match[1] || match[2];
      }
    }

    runGenerationPipeline(remPrompt, updatedStyle, currentImg.aspectRatio, updatedText, true);
  };

  // Interactive component helper renders
  const renderInteractiveSVG = (
    svgType: "cell" | "granary" | "sinewave" | "gdp" | "custom",
    titleText: string,
    stylePreset: string,
    aspectRatio: string
  ) => {
    const isDarkStyle = stylePreset === "Technical Schematic" || stylePreset === "Hand-drawn Chalkboard" || stylePreset === "3D Digital Render";
    const bgFill = isDarkStyle 
      ? stylePreset === "Technical Schematic" ? "#0F172A" : stylePreset === "Hand-drawn Chalkboard" ? "#1E293B" : "#111827"
      : "#F8FAFC";
    const strokeColor = isDarkStyle ? "#E2E8F0" : "#334155";
    const textFill = isDarkStyle ? "#FFFFFF" : "#0F172A";

    const ratioMap: Record<string, string> = {
      "1:1": "aspect-square",
      "16:9": "aspect-video",
      "4:3": "aspect-[4/3]",
      "9:16": "aspect-[9/16]",
      "3:4": "aspect-[3/4]"
    };

    const ratioClass = ratioMap[aspectRatio] || "aspect-[4/3]";

    if (svgType === "cell") {
      const cellOrganelles = [
        { id: "wall", name: "Cell Wall", desc: "Rigid outer layer offering structural shape, composed of tough cellulose microfibrils.", x: 20, y: 30, color: "#10B981" },
        { id: "nucleus", name: "Nucleus", desc: "The genetic mainframe containing chromosomes and DNA threads, directing synthesis.", x: 50, y: 50, color: "#EC4899" },
        { id: "chloroplast", name: "Chloroplast", desc: "Site of energy capture, running light reactions and photosynthesis to store starches.", x: 30, y: 70, color: "#22C55E" },
        { id: "mitochondria", name: "Mitochondria", desc: "The cellular powerhouse, executing Krebs cycle and synthesizing vital ATP fuels.", x: 70, y: 35, color: "#EF4444" },
        { id: "vacuole", name: "Large Central Vacuole", desc: "Main reservoir maintaining turgor pressure and chemical water balance.", x: 45, y: 75, color: "#3B82F6" }
      ];

      return (
        <div className={`relative w-full ${ratioClass} bg-slate-900 rounded-2xl overflow-hidden flex flex-col justify-between border border-slate-700`}>
          {/* SVG Frame */}
          <div className="absolute inset-0 p-4 flex flex-col justify-between z-10">
            {/* Upper Bar */}
            <div className="flex justify-between items-center bg-slate-950/80 backdrop-blur-sm border border-slate-800 p-2 rounded-xl">
              <div>
                <span className="text-[9px] uppercase font-extrabold tracking-widest text-indigo-400">Micro-Biological Render</span>
                <h4 className="text-xs font-bold text-slate-100">{titleText || "PLANT CELL SCHEMATIC"}</h4>
              </div>
              <div className="flex gap-1">
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-bold px-2 py-0.5 rounded border border-indigo-500/30">
                  Interactive Node Mapping
                </span>
                <button 
                  onClick={() => setShowWireframe(!showWireframe)}
                  className="px-2 py-0.5 text-[9px] font-bold rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200"
                >
                  {showWireframe ? "Visual Texture" : "Toggle Wireframe"}
                </button>
              </div>
            </div>

            {/* Cell Graphics Graphic Section */}
            <div className="flex-1 w-full flex items-center justify-center py-4 relative">
              <svg viewBox="0 0 200 150" className="w-full max-h-56">
                {/* Background Grid */}
                <defs>
                  <pattern id="cellGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                    <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#ffffff" strokeWidth="0.5" strokeOpacity="0.04" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#cellGrid)" />

                {/* Simulated rendering shadow layer */}
                {!showWireframe && (
                  <path d="M 30,20 L 170,15 L 185,115 L 40,125 Z" fill="#047857" opacity="0.3" filter="blur(8px)" />
                )}

                {/* Cell Wall outer polygon */}
                <path 
                  d="M 30,20 L 170,15 L 185,115 L 40,125 Z" 
                  fill={showWireframe ? "none" : "#065F46"} 
                  stroke="#10B981" 
                  strokeWidth="3.5" 
                  strokeDasharray={showWireframe ? "3,3" : "none"}
                />

                {/* Inner Membrane */}
                <path 
                  d="M 34,24 L 166,19 L 180,111 L 44,120 Z" 
                  fill={showWireframe ? "none" : "#111827"} 
                  stroke="#34D399" 
                  strokeWidth="1.5" 
                />

                {/* Nucleus bubble */}
                <circle cx="110" cy="70" r="22" fill={showWireframe ? "none" : "#831843"} stroke="#EC4899" strokeWidth="2" />
                <circle cx="105" cy="65" r="8" fill={showWireframe ? "none" : "#DB2777"} stroke="#F472B6" strokeWidth="1" />

                {/* Large Central Vacuole */}
                <path 
                  d="M 50,50 Q 75,45 80,75 Q 85,100 65,105 Q 40,90 50,50 Z" 
                  fill={showWireframe ? "none" : "#1E3A8A"} 
                  stroke="#3B82F6" 
                  strokeWidth="1.5" 
                  opacity="0.8"
                />

                {/* Chloroplasts */}
                <ellipse cx="60" cy="32" rx="12" ry="6" fill={showWireframe ? "none" : "#14532D"} stroke="#22C55E" strokeWidth="1.5" transform="rotate(-15 60 32)" />
                <ellipse cx="145" cy="95" rx="12" ry="6" fill={showWireframe ? "none" : "#14532D"} stroke="#22C55E" strokeWidth="1.5" transform="rotate(25 145 95)" />

                {/* Mitochondria Powerhouse */}
                <ellipse cx="145" cy="40" rx="10" ry="5" fill={showWireframe ? "none" : "#7F1D1D"} stroke="#EF4444" strokeWidth="1.5" transform="rotate(45 145 40)" />
                <path d="M 140,38 Q 145,42 150,38" fill="none" stroke="#F87171" strokeWidth="1" />

                {/* Custom Label Lines */}
                {cellOrganelles.map(org => (
                  <g key={org.id} className="cursor-pointer" onClick={() => setActiveCellLabel(org.id)}>
                    <circle cx={org.x * 2} cy={org.y * 1.3} r="3" fill={org.color} className="animate-ping" />
                    <circle cx={org.x * 2} cy={org.y * 1.3} r="2" fill={org.color} />
                    {/* Tiny connecting line */}
                    <line x1={org.x * 2} y1={org.y * 1.3} x2={org.x * 2 + (org.x > 50 ? 12 : -12)} y2={org.y * 1.3 - 10} stroke={org.color} strokeWidth="0.75" />
                  </g>
                ))}
              </svg>

              {/* Hover Organelle Panel */}
              <div className="absolute bottom-12 left-2 right-2 bg-slate-950/90 border border-slate-800 p-2.5 rounded-xl text-center text-[11px] text-slate-300">
                {activeCellLabel ? (
                  <div>
                    <strong className="text-white font-bold block">{cellOrganelles.find(o => o.id === activeCellLabel)?.name}</strong>
                    <span className="font-medium text-slate-400">{cellOrganelles.find(o => o.id === activeCellLabel)?.desc}</span>
                  </div>
                ) : (
                  <span className="text-slate-500 font-bold">✨ Tip: Click on any colored node on the plant cell to view anatomical properties.</span>
                )}
              </div>
            </div>

            {/* Scale Bar */}
            <div className="flex justify-between items-center text-[9px] text-slate-400 border-t border-slate-800 pt-2 bg-slate-950/20 px-2 rounded-lg">
              <span>Magnification: 18,500x</span>
              <span className="font-mono">Scale Bar: [ ── 5 µm ── ]</span>
            </div>
          </div>
        </div>
      );
    }

    if (svgType === "granary") {
      return (
        <div className={`relative w-full ${ratioClass} bg-[#1C1613] rounded-2xl overflow-hidden flex flex-col justify-between border border-[#452718]`}>
          <div className="absolute inset-0 p-4 flex flex-col justify-between z-10">
            {/* Header */}
            <div className="flex justify-between items-center bg-black/50 border border-[#58331E] p-2 rounded-xl">
              <div>
                <span className="text-[9px] uppercase font-extrabold tracking-widest text-amber-500">Historical Architectural reconstruction</span>
                <h4 className="text-xs font-bold text-amber-100">{titleText || "THE GREAT GRANARY SCHEMATIC"}</h4>
              </div>
              <span className="text-[10px] bg-amber-600/20 text-amber-300 font-bold px-2 py-0.5 rounded border border-amber-600/30">
                Mohenjo-daro
              </span>
            </div>

            {/* 3D simulated structural brick render */}
            <div className="flex-1 w-full flex items-center justify-center">
              <svg viewBox="0 0 200 150" className="w-full max-h-56">
                {/* Sunset sky gradient */}
                <defs>
                  <linearGradient id="sunsetGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#451A03" />
                    <stop offset="60%" stopColor="#290E00" />
                    <stop offset="100%" stopColor="#110400" />
                  </linearGradient>
                </defs>
                <rect width="100%" height="100%" fill="url(#sunsetGrad)" />

                {/* Isometric Citadel Platform foundations */}
                <polygon points="100,50 170,80 100,110 30,80" fill="#78350F" stroke="#B45309" strokeWidth="1.5" />
                
                {/* Granary Air-Duct structures */}
                <polygon points="60,65 90,78 60,92 30,78" fill="#F59E0B" opacity="0.8" stroke="#D97706" />
                <polygon points="100,65 130,78 100,92 70,78" fill="#F59E0B" opacity="0.8" stroke="#D97706" />
                <polygon points="140,65 170,78 140,92 110,78" fill="#F59E0B" opacity="0.8" stroke="#D97706" />

                {/* Platform thickness walls */}
                <polygon points="30,80 100,110 100,125 30,95" fill="#451A03" stroke="#B45309" strokeWidth="0.75" />
                <polygon points="170,80 100,110 100,125 170,95" fill="#3F1A08" stroke="#B45309" strokeWidth="0.75" />

                {/* Brick Details */}
                <line x1="50" y1="92" x2="50" y2="101" stroke="#B45309" strokeWidth="1" />
                <line x1="80" y1="102" x2="80" y2="111" stroke="#B45309" strokeWidth="1" />
                <line x1="120" y1="102" x2="120" y2="111" stroke="#B45309" strokeWidth="1" />
                <line x1="150" y1="92" x2="150" y2="101" stroke="#B45309" strokeWidth="1" />

                {/* Air flow indicator vectors */}
                <path d="M 40,110 Q 55,75 75,72" fill="none" stroke="#60A5FA" strokeWidth="1.5" strokeDasharray="3,3" />
                <path d="M 160,110 Q 145,75 115,72" fill="none" stroke="#60A5FA" strokeWidth="1.5" strokeDasharray="3,3" />
                <circle cx="75" cy="72" r="2" fill="#60A5FA" />
                <circle cx="115" cy="72" r="2" fill="#60A5FA" />
              </svg>
            </div>

            {/* Description note */}
            <p className="text-[10px] text-amber-300/85 leading-tight text-center italic bg-amber-950/40 p-2 rounded-xl border border-amber-900/30">
              ⚡ Archaeological Feature: High brick podium divided into 27 ventilation blocks, promoting moisture extraction to preserve state food grains.
            </p>
          </div>
        </div>
      );
    }

    if (svgType === "sinewave") {
      return (
        <div className={`relative w-full ${ratioClass} bg-[#0A0D14] rounded-2xl overflow-hidden flex flex-col justify-between border border-cyan-900/60`}>
          <div className="absolute inset-0 p-4 flex flex-col justify-between z-10">
            {/* Header */}
            <div className="flex justify-between items-center bg-slate-950/60 backdrop-blur-sm border border-cyan-950 p-2 rounded-xl">
              <div>
                <span className="text-[9px] uppercase font-extrabold tracking-widest text-cyan-400">Harmonic Oscilloscope Math Engine</span>
                <h4 className="text-xs font-bold text-cyan-100">{titleText || "y = A sin(Bx + C)"}</h4>
              </div>
              <span className="text-[10px] bg-cyan-500/20 text-cyan-300 font-bold px-2 py-0.5 rounded border border-cyan-500/30">
                Dual Trigonometric Curve
              </span>
            </div>

            {/* Graph with Slider Param adjustment */}
            <div className="flex-1 w-full flex items-center justify-center py-2 relative">
              <svg viewBox="0 0 200 120" className="w-full max-h-56">
                {/* Math Grid lines */}
                <line x1="0" y1="60" x2="200" y2="60" stroke="#1E293B" strokeWidth="1" />
                <line x1="100" y1="0" x2="100" y2="120" stroke="#1E293B" strokeWidth="1" />
                
                {/* Horizontal markings */}
                <line x1="50" y1="57" x2="50" y2="63" stroke="#475569" strokeWidth="1" />
                <line x1="150" y1="57" x2="150" y2="63" stroke="#475569" strokeWidth="1" />
                {/* Vertical markings */}
                <line x1="97" y1="30" x2="103" y2="30" stroke="#475569" strokeWidth="1" />
                <line x1="97" y1="90" x2="103" y2="90" stroke="#475569" strokeWidth="1" />

                {/* Primary curve (Cyan) */}
                <path 
                  d={(() => {
                    let d = "M 0 60";
                    for (let x = 0; x <= 200; x += 2) {
                      const angle = (x / 200) * Math.PI * 4 * interactiveParam;
                      const y = 60 - Math.sin(angle) * 30;
                      d += ` L ${x} ${y}`;
                    }
                    return d;
                  })()}
                  fill="none" 
                  stroke="#22D3EE" 
                  strokeWidth="2" 
                />

                {/* Secondary wave (Purple) */}
                <path 
                  d={(() => {
                    let d = "M 0 60";
                    for (let x = 0; x <= 200; x += 2) {
                      const angle = (x / 200) * Math.PI * 4 * interactiveParam + Math.PI;
                      const y = 60 - Math.sin(angle) * 20;
                      d += ` L ${x} ${y}`;
                    }
                    return d;
                  })()}
                  fill="none" 
                  stroke="#A78BFA" 
                  strokeWidth="1.2" 
                  strokeDasharray="2,2"
                />
              </svg>

              {/* Float value details */}
              <div className="absolute top-16 right-3 bg-slate-950/80 p-2 rounded border border-slate-800 text-[9px] text-cyan-400 font-mono">
                <div>Phase Shifts: θ = π rad</div>
                <div>Frequency: {(interactiveParam * 2).toFixed(1)} Hz</div>
                <div>Amplitude Max: A = 30px</div>
              </div>
            </div>

            {/* Controls */}
            <div className="bg-slate-950/90 border border-slate-800 p-2 rounded-xl flex items-center justify-between gap-4">
              <span className="text-[9px] text-slate-400 font-bold shrink-0">Wavelength Modulator:</span>
              <input 
                type="range" 
                min="0.5" 
                max="3" 
                step="0.1" 
                value={interactiveParam}
                onChange={(e) => setInteractiveParam(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 h-1 bg-slate-800 rounded-lg cursor-pointer"
              />
              <span className="text-[10px] font-mono text-cyan-300 font-bold shrink-0">x{interactiveParam}</span>
            </div>
          </div>
        </div>
      );
    }

    if (svgType === "gdp") {
      const regions = [
        { name: "Global Average", val: 58, color: "#94A3B8" },
        { name: "Urban hubs (India)", val: 82, color: "#6366F1" },
        { name: "Rural Zenith Reach", val: 94, color: "#10B981" }
      ];

      return (
        <div className={`relative w-full ${ratioClass} bg-white rounded-2xl overflow-hidden flex flex-col justify-between border border-slate-200`}>
          <div className="absolute inset-0 p-4 flex flex-col justify-between z-10">
            {/* Header */}
            <div className="flex justify-between items-center bg-slate-50 border border-slate-200 p-2 rounded-xl">
              <div>
                <span className="text-[9px] uppercase font-extrabold tracking-widest text-indigo-600">Educational Inclusivity Metrics</span>
                <h4 className="text-xs font-bold text-slate-800">{titleText || "DIGITAL LEARNING METRICS"}</h4>
              </div>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded border border-indigo-100">
                Metrics Hub
              </span>
            </div>

            {/* Visual Bar chart comparison */}
            <div className="flex-1 w-full flex flex-col justify-center space-y-3.5 py-4">
              {regions.map((region, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-700">
                    <span>{region.name}</span>
                    <span className="font-mono">{region.val}% Digital Literacy</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${region.val}%` }}
                      transition={{ duration: 0.8, delay: idx * 0.1 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: region.color }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Fact footnote */}
            <div className="bg-emerald-50 border border-emerald-100 p-2 rounded-xl text-[10px] text-emerald-800 font-medium leading-normal flex items-start gap-1.5">
              <span className="text-base">📈</span>
              <span>ZenithGPT vernacular translation indexes achieve over 94% retention rates, completely bridging rural Indian linguistic divides with zero user overhead.</span>
            </div>
          </div>
        </div>
      );
    }

    // Default custom visual rendering
    return (
      <div className={`relative w-full ${ratioClass} bg-[#020617] rounded-2xl overflow-hidden flex flex-col justify-between border border-indigo-950/60`}>
        {/* Dynamic decorative backdrop circles */}
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-indigo-600 rounded-full blur-[80px] opacity-20" />
        <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-cyan-600 rounded-full blur-[80px] opacity-20" />

        <div className="absolute inset-0 p-5 flex flex-col justify-between z-10">
          {/* Header */}
          <div className="flex justify-between items-center bg-slate-950/80 backdrop-blur-sm border border-slate-900 p-2 rounded-xl">
            <div>
              <span className="text-[9px] uppercase font-extrabold tracking-widest text-cyan-400">ZenithVision AI Vector Grid</span>
              <h4 className="text-xs font-bold text-slate-100 truncate max-w-[200px]">{titleText || "CUSTOM SCHEMA"}</h4>
            </div>
            <span className="text-[9px] bg-cyan-950 text-cyan-400 border border-cyan-800 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              {stylePreset}
            </span>
          </div>

          {/* Central concept placeholder */}
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-2">
            <div className="h-12 w-12 rounded-full bg-cyan-950/50 border border-cyan-800 flex items-center justify-center text-cyan-400 animate-pulse">
              <Sparkles className="h-5 w-5" />
            </div>
            <p className="text-xs text-slate-300 font-serif max-w-sm px-4 italic leading-relaxed">
              &quot;{titleText}&quot;
            </p>
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">
              State-of-the-Art Diffusion Canvas
            </span>
          </div>

          {/* Subtext info */}
          <div className="flex justify-between items-center text-[9px] text-slate-400 bg-slate-950/40 p-2 rounded-lg border border-slate-900">
            <span className="font-semibold text-slate-500">Dimensions: {aspectRatio} Widescreen Bounds</span>
            <span className="text-cyan-400 font-bold">Nano-Banana Pro Engine</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[580px]">
      {/* 1. LEFT COLUMN: IMAGE PARAMETER CONTROLLER & PRESETS */}
      <div className="lg:col-span-4 space-y-5 flex flex-col">
        {/* Preset Templates Selector */}
        <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-sm space-y-3 shrink-0">
          <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
            <Compass className="h-4 w-4 text-indigo-600" />
            <h3 className="text-xs sm:text-sm font-extrabold text-slate-800">Educational Presets</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 max-h-[170px] overflow-y-auto pr-1">
            {PRESETS.map((p) => {
              const isSelected = selectedPresetId === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handlePresetSelect(p)}
                  className={`text-left p-2 rounded-xl border transition-all text-xs flex flex-col gap-0.5 ${
                    isSelected 
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" 
                      : "bg-slate-50 hover:bg-slate-100 border-slate-250 text-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded font-extrabold ${
                      isSelected ? "bg-indigo-700 text-white" : "bg-indigo-50 text-indigo-600"
                    }`}>
                      {p.category}
                    </span>
                    {isSelected && <Check className="h-3 w-3 text-white shrink-0" />}
                  </div>
                  <strong className={`font-bold block ${isSelected ? "text-white" : "text-slate-800"}`}>{p.title}</strong>
                  <span className={`text-[9px] truncate ${isSelected ? "text-indigo-200" : "text-slate-400 font-medium"}`}>
                    {p.shortDesc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Parameters & Aspect Ratio Box */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4 flex-1 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Custom Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">Visual Subject Description</label>
              <textarea
                value={userPrompt}
                onChange={(e) => {
                  setUserPrompt(e.target.value);
                  setSelectedPresetId(""); // reset preset selection on custom typing
                }}
                rows={3}
                placeholder="Describe what you want to generate (e.g. A cross section of the earth's mantle with tectonic faults)..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>

            {/* Embedded Text */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">In-Image Embedded Lettering</label>
                <span className="text-[9px] text-slate-400 font-bold">(Optional)</span>
              </div>
              <input
                type="text"
                value={embeddedText}
                onChange={(e) => setEmbeddedText(e.target.value)}
                placeholder="TEXT LABELS OR TITLES TO DISPLAY..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>

            {/* Art Style Preset Grid */}
            <div className="space-y-2">
              <label className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">Art Style Preset</label>
              <div className="grid grid-cols-2 gap-1.5 max-h-[140px] overflow-y-auto pr-1">
                {stylePresets.map((st) => (
                  <button
                    key={st.name}
                    onClick={() => setSelectedStyle(st.name)}
                    className={`p-2 rounded-xl border text-[10px] text-left transition-all ${
                      selectedStyle === st.name
                        ? "bg-indigo-50 border-indigo-500 text-indigo-800 font-bold"
                        : "bg-slate-50 hover:bg-slate-100 border-slate-200/60 text-slate-600 font-semibold"
                    }`}
                  >
                    <span className="block truncate">{st.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Aspect Ratio Cards */}
            <div className="space-y-2">
              <label className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">Target Canvas Ratio</label>
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-1.5">
                {aspectRatios.map((ratio) => {
                  const isSelected = selectedRatio === ratio.label;
                  return (
                    <button
                      key={ratio.label}
                      onClick={() => setSelectedRatio(ratio.label)}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-center ${
                        isSelected
                          ? "bg-indigo-50 border-indigo-500 text-indigo-800 font-bold"
                          : "bg-slate-50 hover:bg-slate-100 border-slate-200/60 text-slate-600 font-semibold"
                      }`}
                    >
                      <span className="text-[10px] font-mono leading-none">{ratio.label}</span>
                      {/* Mini illustrative ratio shape */}
                      <div className={`border rounded-sm bg-white shrink-0 ${ratio.widthClass} ${
                        isSelected ? "border-indigo-500" : "border-slate-300"
                      }`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Multimodal Knowledge Attachment Container */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Multi-Modal Knowledge Attachments</label>
                <span className="text-[9px] text-indigo-600 font-extrabold">Active: {attachments.length}</span>
              </div>

              {/* Upload Drop Zone / Actions */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 hover:border-indigo-400/85 rounded-2xl p-3 text-center cursor-pointer bg-slate-50/50 hover:bg-indigo-50/10 transition-all flex flex-col items-center justify-center space-y-1.5"
              >
                <Upload className="h-5 w-5 text-slate-400" />
                <p className="text-[10px] text-slate-500 font-bold">
                  Drag & Drop or Click to Upload File
                </p>
                <span className="text-[8px] text-slate-400 font-medium">Supports Images, PDFs, Docs, & CSV sheets</span>
                <input 
                  type="file"
                  ref={fileInputRef}
                  onChange={triggerLocalFileUpload}
                  className="hidden" 
                  accept="image/*,.pdf,.docx,.txt,.csv"
                />
              </div>

              {/* Presets to click-attach easily */}
              <div className="space-y-1">
                <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block">Quick Simulated Files:</span>
                <div className="flex flex-wrap gap-1">
                  {simulatedFiles.map((sf) => (
                    <button
                      key={sf.name}
                      onClick={() => handleFileUploadSimulate(sf.name, sf.size, sf.type)}
                      className="px-2 py-1 text-[9px] font-bold bg-slate-100 hover:bg-indigo-50 border border-slate-200 text-slate-600 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      {sf.type === "document" ? <FileText className="h-3 w-3 text-red-500" /> : sf.type === "spreadsheet" ? <Sliders className="h-3 w-3 text-emerald-500" /> : <ImageIcon className="h-3 w-3 text-blue-500" />}
                      <span>{sf.name.slice(0, 15)}...</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active list */}
              {attachments.length > 0 && (
                <div className="space-y-1 pt-1 border-t border-slate-100 max-h-[100px] overflow-y-auto">
                  {attachments.map((file) => (
                    <div key={file.name} className="flex items-center justify-between bg-slate-50 p-1.5 rounded-lg border border-slate-200/60 text-[10px]">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {file.type === "document" ? <FileText className="h-3 w-3 text-red-500 shrink-0" /> : file.type === "spreadsheet" ? <Sliders className="h-3 w-3 text-emerald-500 shrink-0" /> : <ImageIcon className="h-3 w-3 text-blue-500 shrink-0" />}
                        <span className="font-bold truncate text-slate-700">{file.name}</span>
                        <span className="text-slate-400 font-semibold shrink-0">({file.size})</span>
                      </div>
                      <button 
                        onClick={() => removeAttachment(file.name)}
                        className="text-slate-400 hover:text-red-500 p-0.5 rounded transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Core Pipeline Action Trigger */}
          <button
            onClick={() => runGenerationPipeline()}
            disabled={isGenerating || !userPrompt.trim()}
            className="w-full mt-4 py-3 rounded-xl font-bold text-xs sm:text-sm text-white transition-all bg-indigo-600 hover:bg-indigo-700 shadow-sm flex items-center justify-center gap-2 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                <span>Running Nano-Banana Matrix...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4.5 w-4.5" />
                <span>Generate Production-Ready Image</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. RIGHT COLUMN: INTERACTIVE ZENITHVISION PLAYGROUND & MODEL INTERACTION LOG */}
      <div className="lg:col-span-8 flex flex-col gap-5 min-h-[500px]">
        {/* Interaction Log Console */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 md:p-5 flex-1 flex flex-col justify-between overflow-hidden shadow-lg font-sans relative">
          
          {/* Subtle grid backdrop for tech aesthetic */}
          <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />

          {/* Console Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 z-10">
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 bg-cyan-400 rounded-full animate-pulse" />
              <span className="text-[10px] font-mono font-extrabold uppercase text-slate-400 tracking-wider">
                ZenithVision AI v2.8-Pro Console
              </span>
            </div>
            
            <div className="flex items-center gap-1.5 text-[9px] font-mono text-cyan-400 bg-cyan-950/80 border border-cyan-800/40 px-2.5 py-0.5 rounded-md font-bold">
              <span>Diffusion Channel: Flux-Engine Ready</span>
            </div>
          </div>

          {/* Interactive Chat Stream */}
          <div className="flex-1 overflow-y-auto space-y-4 my-4 pr-1 scrollbar-thin scrollbar-thumb-slate-800 max-h-[480px]">
            {messages.map((msg, idx) => (
              <div 
                key={msg.id || idx} 
                className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {/* Avatar node */}
                <div className={`h-8 w-8 rounded-xl flex items-center justify-center text-sm shrink-0 border ${
                  msg.role === "user" 
                    ? "bg-indigo-600 border-indigo-500 text-white" 
                    : "bg-slate-800 border-slate-700 text-cyan-400"
                }`}>
                  {msg.role === "user" ? "🧑" : "🤖"}
                </div>

                {/* Msg text bubble */}
                <div className="space-y-4 flex-1 min-w-0">
                  <div className={`rounded-2xl p-3.5 text-xs font-semibold leading-relaxed ${
                    msg.role === "user"
                      ? "bg-indigo-950/60 border border-indigo-800 text-indigo-50"
                      : "bg-slate-950/70 border border-slate-850 text-slate-300"
                  }`}>
                    {msg.role === "model" ? (
                      <div className="whitespace-pre-line space-y-2">
                        {msg.content}
                      </div>
                    ) : (
                      <p className="whitespace-pre-line">{msg.content}</p>
                    )}
                  </div>

                  {/* Expanded Prompt Conformation & Decoded Outputs (Section 4 compliance) */}
                  {msg.role === "model" && msg.expandedPrompt && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-slate-950 border border-slate-850 rounded-2xl p-4 space-y-3 font-mono"
                    >
                      <div className="flex items-center gap-1.5 pb-2 border-b border-slate-850">
                        <Sliders className="h-3.5 w-3.5 text-cyan-400" />
                        <span className="text-[9px] uppercase font-extrabold tracking-widest text-cyan-400 font-sans">
                          State-of-the-Art Formulation Template (Section 4)
                        </span>
                      </div>
                      
                      <div className="space-y-1">
                        <span className="text-[8px] text-slate-500 uppercase tracking-wider block">Target Prompt Formulation:</span>
                        <p className="text-[10px] text-slate-300 leading-normal bg-slate-900 p-2.5 rounded-lg border border-slate-800 font-mono">
                          {msg.expandedPrompt}
                        </p>
                      </div>

                      {msg.creativeNotes && msg.creativeNotes.length > 0 && (
                        <div className="space-y-1 pt-1.5">
                          <span className="text-[8px] text-slate-500 uppercase tracking-wider block">Model Cognitive Alignment Notes:</span>
                          <div className="grid grid-cols-1 gap-1 pl-1">
                            {msg.creativeNotes.map((note, noteIdx) => (
                              <div key={noteIdx} className="flex items-start gap-1.5 text-[9px] text-slate-400 font-medium font-sans leading-normal">
                                <span className="text-cyan-500">✓</span>
                                <span>{note}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* Rendered Interactive Canvas Component (Section 1/2) */}
                  {msg.role === "model" && msg.generatedImage && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-3"
                    >
                      <div className="flex items-center gap-1.5">
                        <Eye className="h-4 w-4 text-cyan-400" />
                        <span className="text-[10px] font-sans font-extrabold uppercase text-slate-300 tracking-wider">
                          Interactive Visual Output (v{msg.generatedImage.version})
                        </span>
                      </div>

                      {/* Interactive SVG Renderer depending on tags */}
                      {renderInteractiveSVG(
                        msg.generatedImage.svgType,
                        msg.generatedImage.prompt,
                        msg.generatedImage.style,
                        msg.generatedImage.aspectRatio
                      )}

                      {/* Visual Actions Bar */}
                      <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                        <span className="text-[10px] text-slate-500 font-bold font-sans">
                          Prompt: &quot;{msg.generatedImage.prompt.slice(0, 30)}...&quot;
                        </span>
                        
                        <div className="flex items-center gap-1.5">
                          <button 
                            onClick={() => {
                              addNotification("Visual assets compiled into package workspace bundle.");
                            }}
                            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                            title="Download Asset"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => {
                              addNotification("Toggled visual canvas magnification boundaries.");
                            }}
                            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                            title="View Fullscreen"
                          >
                            <Maximize2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}

                </div>
              </div>
            ))}

            {/* Model Generating Stage Progress Steps */}
            {isGenerating && (
              <div className="flex gap-3 mr-auto max-w-[85%]">
                <div className="h-8 w-8 rounded-xl bg-slate-800 border border-slate-700 text-cyan-400 flex items-center justify-center animate-spin">
                  <RefreshCw className="h-4.5 w-4.5" />
                </div>
                
                <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 space-y-3 font-sans w-full">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-cyan-400 animate-pulse">MODEL EXECUTING VISUAL DIFFUSION MATRIX</span>
                  </div>

                  <div className="space-y-2">
                    {[
                      { step: 1, label: "Scanning multimodal reference parameters & CSV tables..." },
                      { step: 2, label: "Expanding prompt parameters using Section 4 Cinematic templates..." },
                      { step: 3, label: "Synthesizing dynamic vector grids & SVG elements..." },
                      { step: 4, label: "Optimizing typography, label layers, & color palettes..." }
                    ].map((st) => (
                      <div 
                        key={st.step} 
                        className={`flex items-center gap-2 text-[11px] transition-all ${
                          generationStep > st.step ? "text-cyan-400 font-bold" :
                          generationStep === st.step ? "text-slate-200 font-bold animate-pulse" :
                          "text-slate-650 font-medium"
                        }`}
                      >
                        <div className={`h-4 w-4 rounded-full flex items-center justify-center text-[8px] font-bold border ${
                          generationStep > st.step ? "bg-cyan-950 border-cyan-700 text-cyan-400" :
                          generationStep === st.step ? "bg-indigo-950 border-indigo-700 text-indigo-400" :
                          "bg-slate-900 border-slate-800 text-slate-500"
                        }`}>
                          {generationStep > st.step ? "✓" : st.step}
                        </div>
                        <span>{st.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* Chat Remixer/Inpainter Form (Section 1/2 compliance for multi-turn editing) */}
          <form onSubmit={handleRemixSubmit} className="border-t border-slate-800 pt-3 flex gap-2 z-10">
            <div className="relative flex-1">
              <input
                type="text"
                value={remixQuery}
                onChange={(e) => setRemixQuery(e.target.value)}
                placeholder="Speak naturally to remix or edit (e.g., 'convert to technical schematic blueprint', 'change chloroplast to red')..."
                className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-3.5 pr-10 py-3 text-xs font-semibold text-slate-300 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-colors font-sans"
              />
              <div className="absolute right-3.5 top-3 text-cyan-400/60" title="Conversational Inpainting Engine Enabled">
                <Palette className="h-4 w-4" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isGenerating || !remixQuery.trim()}
              className="px-4.5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-extrabold text-xs transition-colors flex items-center gap-1 cursor-pointer disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed"
            >
              <span>Remix</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
