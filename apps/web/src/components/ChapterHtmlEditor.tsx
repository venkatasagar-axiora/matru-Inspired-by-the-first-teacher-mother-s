import { useState, useRef, useCallback } from "react";
import { Upload, Eye, Code, Save, FileUp, Bold, Italic, Heading1, Heading2, List, Image, Link, Undo2, Maximize2, Minimize2, Palette, Type } from "lucide-react";

interface Props {
  value: string;
  onChange: (html: string) => void;
  onSave?: () => void;
  saving?: boolean;
}

export function ChapterHtmlEditor({ value, onChange, onSave, saving }: Props) {
  const [view, setView] = useState<"split" | "code" | "preview">("split");
  const [fullscreen, setFullscreen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleFileUpload = useCallback((file: File) => {
    if (!file.name.endsWith(".html") && !file.name.endsWith(".htm") && file.type !== "text/html") {
      alert("Please upload an .html or .htm file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      // Extract body content if full HTML document
      const bodyMatch = content.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
      const styleMatch = content.match(/<style[^>]*>([\s\S]*?)<\/style>/gi);
      let extracted = bodyMatch ? bodyMatch[1].trim() : content;
      // Prepend any inline styles found
      if (styleMatch) {
        extracted = styleMatch.join("\n") + "\n" + extracted;
      }
      onChange(extracted);
    };
    reader.readAsText(file);
  }, [onChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
    e.target.value = "";
  }, [handleFileUpload]);

  const insertAtCursor = useCallback((before: string, after = "") => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = value.substring(start, end);
    const newVal = value.substring(0, start) + before + selected + after + value.substring(end);
    onChange(newVal);
    setTimeout(() => {
      ta.focus();
      ta.selectionStart = start + before.length;
      ta.selectionEnd = start + before.length + selected.length;
    }, 0);
  }, [value, onChange]);

  const toolbar = [
    { icon: Bold, tip: "Bold", fn: () => insertAtCursor("<strong>", "</strong>") },
    { icon: Italic, tip: "Italic", fn: () => insertAtCursor("<em>", "</em>") },
    { icon: Heading1, tip: "H1", fn: () => insertAtCursor('<h1 class="text-2xl font-bold mb-3">', "</h1>\n") },
    { icon: Heading2, tip: "H2", fn: () => insertAtCursor('<h2 class="text-xl font-semibold mb-2">', "</h2>\n") },
    { icon: List, tip: "List", fn: () => insertAtCursor('<ul class="list-disc pl-5 space-y-1">\n  <li>', "</li>\n</ul>\n") },
    { icon: Image, tip: "Image", fn: () => insertAtCursor('<img src="', '" class="rounded-lg max-w-full" alt="chapter image" />\n') },
    { icon: Link, tip: "Link", fn: () => insertAtCursor('<a href="', '" class="text-primary underline">Link text</a>') },
    { icon: Palette, tip: "Info Box", fn: () => insertAtCursor('<div class="bg-primary/5 border border-indigo-200 rounded-xl p-4 my-4">\n  <h3 class="font-bold text-indigo-900">💡 Key Concept</h3>\n  <p class="text-sm text-primary-dark mt-1">', "</p>\n</div>\n") },
    { icon: Type, tip: "Paragraph", fn: () => insertAtCursor('<p class="text-sm leading-relaxed mb-3">', "</p>\n") },
  ];

  const presets: { label: string; html: string }[] = [
    { label: "📐 Math Interactive Lab", html: `<div class="space-y-6">
  <div class="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 rounded-2xl text-white">
    <span class="text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">Mathematics Chapter</span>
    <h1 class="text-2xl font-bold mt-3">Multiplication Arrays & Grid Patterns</h1>
    <p class="text-indigo-100 text-sm mt-2">Explore how rows and columns create multiplication products visually.</p>
  </div>
  <div class="bg-amber-50 border border-amber-200 rounded-xl p-4">
    <h3 class="font-bold text-amber-900">🎯 Learning Objective</h3>
    <p class="text-sm text-amber-800 mt-1">Students will model multiplication as repeated addition using concrete array visuals.</p>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
    <h2 class="text-lg font-bold text-ink">Activity: Build Your Array</h2>
    <p class="text-sm text-slate-600">Use the interactive grid sandbox (Simulator tab) to build arrays and discover multiplication facts.</p>
    <ol class="list-decimal pl-5 text-sm text-slate-700 space-y-1">
      <li>Set rows to <strong>3</strong> and columns to <strong>4</strong></li>
      <li>Count the total dots — what multiplication fact is this?</li>
      <li>Now swap rows and columns. Did the total change?</li>
    </ol>
  </div>
  <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
    <h3 class="font-bold text-emerald-900">✅ Reflection Check</h3>
    <p class="text-sm text-emerald-800 mt-1">Why does 3×4 equal 4×3? Explain using your array drawings.</p>
  </div>
</div>` },
    { label: "🔬 Science Observation", html: `<div class="space-y-6">
  <div class="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 rounded-2xl text-white">
    <span class="text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">Science Chapter</span>
    <h1 class="text-2xl font-bold mt-3">Forces & Friction: Surface Investigation</h1>
    <p class="text-emerald-100 text-sm mt-2">Discover how different surfaces affect the speed of sliding objects.</p>
  </div>
  <div class="bg-blue-50 border border-blue-200 rounded-xl p-4">
    <h3 class="font-bold text-blue-900">🔎 Hypothesis</h3>
    <p class="text-sm text-blue-800 mt-1">Predict: Which surface will make a block slide fastest — ice, wood, or sandpaper?</p>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <h2 class="text-lg font-bold text-ink">Experiment Steps</h2>
    <ol class="list-decimal pl-5 text-sm text-slate-700 space-y-2 mt-3">
      <li>Open the <strong>Sandbox Simulator</strong> tab</li>
      <li>Select each surface type and record the slide speed</li>
      <li>Create a data table comparing friction coefficients</li>
    </ol>
  </div>
  <div class="bg-purple-50 border border-purple-200 rounded-xl p-4">
    <h3 class="font-bold text-purple-900">📊 Data Table</h3>
    <table class="w-full text-sm mt-2 border-collapse">
      <thead><tr class="border-b border-purple-200"><th class="text-left py-1">Surface</th><th class="text-left py-1">μ Value</th><th class="text-left py-1">Speed</th></tr></thead>
      <tbody>
        <tr class="border-b border-purple-100"><td class="py-1">Ice</td><td>0.1</td><td>____</td></tr>
        <tr class="border-b border-purple-100"><td class="py-1">Wood</td><td>0.4</td><td>____</td></tr>
        <tr><td class="py-1">Sandpaper</td><td>0.8</td><td>____</td></tr>
      </tbody>
    </table>
  </div>
</div>` },
    { label: "📖 ELA Reading Workshop", html: `<div class="space-y-6">
  <div class="bg-gradient-to-r from-amber-500 to-orange-600 p-6 rounded-2xl text-white">
    <span class="text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">English Language Arts</span>
    <h1 class="text-2xl font-bold mt-3">Figurative Language: Similes vs Metaphors</h1>
    <p class="text-amber-100 text-sm mt-2">Learn to identify and create powerful comparisons in writing.</p>
  </div>
  <div class="grid grid-cols-2 gap-4">
    <div class="bg-sky-50 border border-sky-200 rounded-xl p-4">
      <h3 class="font-bold text-sky-900">Simile</h3>
      <p class="text-sm text-sky-800 mt-1">Uses <strong>"like"</strong> or <strong>"as"</strong> to compare.</p>
      <p class="text-sm italic text-sky-700 mt-2 border-l-2 border-sky-300 pl-2">"Her smile was <u>as bright as</u> the sun."</p>
    </div>
    <div class="bg-violet-50 border border-violet-200 rounded-xl p-4">
      <h3 class="font-bold text-violet-900">Metaphor</h3>
      <p class="text-sm text-violet-800 mt-1">States something <strong>is</strong> something else directly.</p>
      <p class="text-sm italic text-violet-700 mt-2 border-l-2 border-violet-300 pl-2">"Time <u>is</u> a thief that steals our days."</p>
    </div>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <h2 class="text-lg font-bold text-ink">✍️ Practice Activity</h2>
    <p class="text-sm text-slate-600 mt-2">Open the <strong>Sandbox</strong> tab and type your own sentences. The parser will detect whether you wrote a simile or metaphor!</p>
    <div class="mt-3 p-3 bg-slate-50 rounded-lg text-sm text-slate-700">
      <p class="font-semibold mb-1">Try these prompts:</p>
      <ul class="list-disc pl-5 space-y-1">
        <li>Write a simile about the ocean</li>
        <li>Write a metaphor about friendship</li>
        <li>Transform a simile into a metaphor</li>
      </ul>
    </div>
  </div>
</div>` },
  ];

  const wrapClass = fullscreen ? "fixed inset-0 z-50 bg-white flex flex-col" : "flex flex-col";

  return (
    <div className={wrapClass}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-t-xl">
        {/* View toggles */}
        <div className="flex bg-slate-200 rounded p-0.5 mr-2">
          {([["code", Code, "Code"], ["split", Eye, "Split"], ["preview", Eye, "Preview"]] as const).map(([id, Icon, label]) => (
            <button key={id} onClick={() => setView(id)} title={label}
              className={`px-2 py-1 text-[10px] font-bold rounded flex items-center gap-1 transition ${view === id ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
              <Icon size={12} />{label}
            </button>
          ))}
        </div>

        <div className="h-5 w-px bg-slate-300 mx-1" />

        {/* Formatting buttons */}
        {toolbar.map((t, i) => (
          <button key={i} onClick={t.fn} title={t.tip}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-600 hover:text-ink transition">
            <t.icon size={14} />
          </button>
        ))}

        <div className="h-5 w-px bg-slate-300 mx-1" />

        {/* File upload */}
        <input ref={fileRef} type="file" accept=".html,.htm" className="hidden" onChange={handleFileInput} />
        <button onClick={() => fileRef.current?.click()} title="Upload HTML file"
          className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-bold rounded bg-primary/5 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 transition">
          <FileUp size={13} /> Upload .html
        </button>

        {/* Presets */}
        <select onChange={(e) => { if (e.target.value) { onChange(presets[Number(e.target.value)].html); e.target.value = ""; } }}
          className="text-[10px] font-bold border border-slate-200 rounded px-1.5 py-1 bg-white text-slate-600 ml-1">
          <option value="">Template presets…</option>
          {presets.map((p, i) => <option key={i} value={i}>{p.label}</option>)}
        </select>

        <div className="flex-1" />

        {/* Save + fullscreen */}
        {onSave && (
          <button onClick={onSave} disabled={saving}
            className="flex items-center gap-1 px-3 py-1.5 text-[10px] font-bold rounded bg-primary text-white hover:bg-primary-dark transition shadow-sm disabled:opacity-50">
            <Save size={13} /> {saving ? "Saving…" : "Save Chapter"}
          </button>
        )}
        <button onClick={() => setFullscreen(!fullscreen)} title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
          className="p-1.5 rounded hover:bg-slate-200 text-slate-500 transition ml-1">
          {fullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>

      {/* Drop zone + Editor area */}
      <div
        className={`flex-1 flex border-x border-b border-slate-200 rounded-b-xl overflow-hidden relative ${fullscreen ? "min-h-0" : "min-h-[500px]"}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        {/* Drag overlay */}
        {dragOver && (
          <div className="absolute inset-0 z-10 bg-primary/50/10 border-2 border-dashed border-primary-light rounded-b-xl flex items-center justify-center backdrop-blur-sm">
            <div className="text-center">
              <Upload className="mx-auto text-primary mb-2" size={40} />
              <p className="text-sm font-bold text-indigo-700">Drop your .html chapter file here</p>
              <p className="text-xs text-primary mt-1">The file content will replace the current editor</p>
            </div>
          </div>
        )}

        {/* Code editor */}
        {(view === "code" || view === "split") && (
          <div className={`flex flex-col ${view === "split" ? "w-1/2 border-r border-slate-200" : "w-full"}`}>
            <div className="px-3 py-1.5 bg-slate-800 text-slate-400 text-[10px] font-bold flex justify-between items-center">
              <span>HTML SOURCE</span>
              <span>{value.length.toLocaleString()} chars</span>
            </div>
            <div className="flex-1 relative">
              {/* Line numbers gutter */}
              <div className="absolute left-0 top-0 bottom-0 w-10 bg-slate-900 text-slate-500 text-[10px] font-mono text-right pt-2 pr-1.5 overflow-hidden select-none pointer-events-none" aria-hidden="true">
                {value.split("\n").map((_, i) => (
                  <div key={i} className="leading-[18px]">{i + 1}</div>
                ))}
              </div>
              <textarea
                ref={textareaRef}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                spellCheck={false}
                className="w-full h-full resize-none bg-slate-950 text-emerald-300 text-xs font-mono p-2 pl-12 leading-[18px] outline-none border-0 caret-white"
                style={{ tabSize: 2, minHeight: fullscreen ? "100%" : 480 }}
                placeholder="Paste or type your chapter HTML here, or drag & drop an .html file…"
              />
            </div>
          </div>
        )}

        {/* Live preview */}
        {(view === "preview" || view === "split") && (
          <div className={`flex flex-col ${view === "split" ? "w-1/2" : "w-full"}`}>
            <div className="px-3 py-1.5 bg-slate-100 text-slate-500 text-[10px] font-bold flex justify-between items-center border-b border-slate-200">
              <span>LIVE PREVIEW</span>
              <span className="text-emerald-600">● Rendering</span>
            </div>
            <div className="flex-1 overflow-auto p-6 bg-white">
              {value.trim() ? (
                <div className="prose max-w-none text-slate-800" dangerouslySetInnerHTML={{ __html: value }} />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 gap-3 py-20">
                  <Upload size={40} className="text-slate-300" />
                  <p className="text-sm font-semibold">No chapter content yet</p>
                  <p className="text-xs max-w-sm">Upload an <strong>.html</strong> file, pick a template preset, or start typing in the code editor.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
