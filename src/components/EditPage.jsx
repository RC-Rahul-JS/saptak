import React, { useState, useEffect, useRef } from 'react';
import { 
  Code2, 
  Eye, 
  Download, 
  Copy, 
  Trash2, 
  Smartphone, 
  Monitor, 
  Type, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  Layout, 
  Play,
  CheckCircle2,
  FileCode,
  Sparkles
} from 'lucide-react';

const TEMPLATES = {
  empty: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; padding: 20px; }
  </style>
</head>
<body>
  <h1>Hello World</h1>
  <p>Start editing to see magic happen!</p>
</body>
</html>`,
  landing: `<!DOCTYPE html>
<html>
<head>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50">
  <nav class="p-6 bg-white shadow-sm flex justify-between items-center">
    <h1 class="text-2xl font-bold text-indigo-600">Brand</h1>
    <button class="bg-indigo-600 text-white px-6 py-2 rounded-full">Get Started</button>
  </nav>
  <main class="max-w-4xl mx-auto mt-20 text-center px-4">
    <h2 class="text-5xl font-extrabold text-gray-900 mb-6">Build something amazing</h2>
    <p class="text-xl text-gray-600 mb-10">This is a live preview of your Tailwind-powered HTML page.</p>
    <img src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800" class="rounded-2xl shadow-2xl mx-auto" />
  </main>
</body>
</html>`
};

export default function EditPage() {
  const [code, setCode] = useState(TEMPLATES.landing);
  const [viewMode, setViewMode] = useState('desktop'); // desktop, mobile
  const [activeTab, setActiveTab] = useState('editor'); // editor, preview (for mobile view)
  const [isCopied, setIsCopied] = useState(false);
  const iframeRef = useRef(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (iframeRef.current) {
        const iframe = iframeRef.current;
        const doc = iframe.contentDocument || iframe.contentWindow.document;
        doc.open();
        doc.write(code);
        doc.close();
      }
    }, 300); // Debounce preview updates
    return () => clearTimeout(timeout);
  }, [code]);

  const injectSnippet = (snippet) => {
    const textarea = document.getElementById('code-editor');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newCode = code.substring(0, start) + snippet + code.substring(end);
    setCode(newCode);
    textarea.focus();
  };

  const downloadFile = () => {
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-100 overflow-hidden font-sans">
      
      {}
      <header className="h-14 border-b border-slate-800 bg-slate-950 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-1.5 rounded-lg shadow-lg shadow-indigo-500/20">
            <Code2 size={20} className="text-white" />
          </div>
          <h1 className="font-bold tracking-tight hidden sm:block">HTML<span className="text-indigo-400">STUDIO</span></h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-slate-800 rounded-lg p-1 flex mr-4">
            <button 
              onClick={() => setViewMode('desktop')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'desktop' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Monitor size={16} />
            </button>
            <button 
              onClick={() => setViewMode('mobile')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'mobile' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Smartphone size={16} />
            </button>
          </div>

          <button 
            onClick={copyToClipboard}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium transition-colors"
          >
            {isCopied ? <CheckCircle2 size={16} className="text-green-400" /> : <Copy size={16} />}
            <span className="hidden md:inline">{isCopied ? 'Copied!' : 'Copy'}</span>
          </button>
          
          <button 
            onClick={downloadFile}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium transition-colors shadow-lg shadow-indigo-500/10"
          >
            <Download size={16} />
            <span className="hidden md:inline">Export HTML</span>
          </button>
        </div>
      </header>

      {}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Left Sidebar: Snippet Toolbar */}
        <aside className="w-16 border-r border-slate-800 bg-slate-950 flex flex-col items-center py-4 gap-6 shrink-0">
          <button onClick={() => injectSnippet('<h1>Heading</h1>')} title="Insert Header" className="text-slate-500 hover:text-indigo-400 transition-colors">
            <Type size={22} />
          </button>
          <button onClick={() => injectSnippet('<img src="https://source.unsplash.com/random/800x600" alt="Image" />')} title="Insert Image" className="text-slate-500 hover:text-indigo-400 transition-colors">
            <ImageIcon size={22} />
          </button>
          <button onClick={() => injectSnippet('<a href="#" class="text-blue-500">Link</a>')} title="Insert Link" className="text-slate-500 hover:text-indigo-400 transition-colors">
            <LinkIcon size={22} />
          </button>
          <button onClick={() => injectSnippet('<div class="p-4 bg-gray-100 rounded">Container</div>')} title="Insert Div" className="text-slate-500 hover:text-indigo-400 transition-colors">
            <Layout size={22} />
          </button>
          <div className="mt-auto flex flex-col gap-6">
            <button onClick={() => setCode(TEMPLATES.landing)} title="Template 1" className="text-slate-500 hover:text-indigo-400 transition-colors">
              <Sparkles size={22} />
            </button>
            <button onClick={() => setCode('')} title="Clear All" className="text-slate-500 hover:text-red-400 transition-colors">
              <Trash2 size={22} />
            </button>
          </div>
        </aside>

        {/* Workspace Body */}
        <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Editor Pane */}
          <section className={`flex-1 flex flex-col border-r border-slate-800 ${activeTab === 'preview' ? 'hidden md:flex' : 'flex'}`}>
            <div className="h-10 bg-slate-900/50 border-b border-slate-800 flex items-center px-4 justify-between shrink-0">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <FileCode size={14} /> index.html
              </span>
              <div className="flex md:hidden bg-slate-800 rounded p-0.5">
                <button onClick={() => setActiveTab('editor')} className={`px-2 py-0.5 text-[10px] rounded ${activeTab === 'editor' ? 'bg-slate-700 text-white' : 'text-slate-500'}`}>CODE</button>
                <button onClick={() => setActiveTab('preview')} className={`px-2 py-0.5 text-[10px] rounded ${activeTab === 'preview' ? 'bg-slate-700 text-white' : 'text-slate-500'}`}>PREVIEW</button>
              </div>
            </div>
            <textarea
              id="code-editor"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="flex-1 bg-slate-950 p-6 font-mono text-sm text-indigo-100 outline-none resize-none spellcheck-false custom-scrollbar"
              placeholder="Paste your HTML here..."
              spellCheck="false"
            />
          </section>

          {}
          <section className={`flex-1 flex flex-col bg-slate-100 ${activeTab === 'editor' ? 'hidden md:flex' : 'flex'}`}>
             <div className="h-10 bg-white border-b border-slate-200 flex items-center px-4 justify-between shrink-0">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Play size={14} /> Live Preview
              </span>
              <div className="flex md:hidden bg-slate-200 rounded p-0.5">
                <button onClick={() => setActiveTab('editor')} className={`px-2 py-0.5 text-[10px] rounded ${activeTab === 'editor' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}>CODE</button>
                <button onClick={() => setActiveTab('preview')} className={`px-2 py-0.5 text-[10px] rounded ${activeTab === 'preview' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}>PREVIEW</button>
              </div>
            </div>
            <div className="flex-1 flex items-center justify-center p-4 bg-slate-200 overflow-auto">
              <div 
                className={`bg-white shadow-2xl transition-all duration-300 overflow-hidden ${
                  viewMode === 'mobile' ? 'w-[375px] h-[667px] rounded-[32px] border-[8px] border-slate-900' : 'w-full h-full rounded-md'
                }`}
              >
                <iframe
                  ref={iframeRef}
                  title="Preview"
                  className="w-full h-full border-none"
                />
              </div>
            </div>
          </section>

        </main>
      </div>

      {/* Footer Info */}
      <footer className="h-8 bg-slate-950 border-t border-slate-800 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4 text-[10px] font-medium text-slate-500">
          <span>{code.length} characters</span>
          <span>UTF-8</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-slate-500 italic">
          <Eye size={12} /> Auto-saving to session
        </div>
      </footer>

      {/* Global Custom Scrollbar Styling */}
      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #020617;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1e293b;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #334155;
        }
      `}} />
    </div>
  );
}