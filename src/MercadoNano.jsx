import React, { useState, useEffect } from 'react';
import { Plus, ShoppingCart, Loader2, AlertCircle, Zap, CheckCircle2, Trash2 } from 'lucide-react';

// Chave integrada diretamente conforme solicitado
const apiKey = "AIzaSyBHRZ6xGA6QHlup_tImBawCU-yiAjUXT-w"; 

export default function MercadoNano() {
  const [inputValue, setInputValue] = useState('');

  // 1. Inicializa o estado lendo do localStorage (se existir)
  const [items, setItems] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedItems = localStorage.getItem('mercado_nano_items');
      return savedItems ? JSON.parse(savedItems) : [];
    }
    return [];
  });

  const [soldCount, setSoldCount] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedCount = localStorage.getItem('mercado_nano_sold');
      return savedCount ? parseInt(savedCount, 10) : 0;
    }
    return 0;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 2. Salva no localStorage sempre que a lista de itens mudar
  useEffect(() => {
    localStorage.setItem('mercado_nano_items', JSON.stringify(items));
  }, [items]);

  // 3. Salva no localStorage sempre que o contador de vendas mudar
  useEffect(() => {
    localStorage.setItem('mercado_nano_sold', soldCount.toString());
  }, [soldCount]);

  // Função para gerar a imagem usando a API (O "Nano Banana")
  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const prompt = `A cute, vibrant, 3D cartoon style isometric icon of ${inputValue}, commercial product photography, white background, soft lighting, high quality`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            instances: [{ prompt: prompt }],
            parameters: { sampleCount: 1 },
          }),
        }
      );

      if (!response.ok) throw new Error('O Nano Banana não conseguiu desenhar isso.');

      const result = await response.json();

      if (result.predictions && result.predictions[0]?.bytesBase64Encoded) {
        const base64Image = result.predictions[0].bytesBase64Encoded;
        const imageUrl = `data:image/png;base64,${base64Image}`;

        const newItem = {
          id: Date.now(),
          name: inputValue,
          image: imageUrl,
          status: 'shelf' // shelf, buying, bought
        };

        setItems(prev => [newItem, ...prev]);
        setInputValue('');
      } else {
        throw new Error('Nenhuma imagem gerada');
      }
    } catch (err) {
      console.error(err);
      setError('O Nano Banana escorregou na casca... tente outro item!');
    } finally {
      setLoading(false);
    }
  };

  // Função que dispara a animação de compra
  const buyItem = (id) => {
    setItems(prevItems => 
      prevItems.map(item => 
        item.id === id ? { ...item, status: 'buying' } : item
      )
    );

    setTimeout(() => {
      setItems(prevItems => prevItems.filter(item => item.id !== id));
      setSoldCount(prev => prev + 1);
    }, 2000);
  };

  // Função extra para limpar o localStorage caso queira reiniciar o jogo
  const resetGame = () => {
    if (window.confirm('Tem certeza que quer demitir o Nano Banana e resetar tudo?')) {
      setItems([]);
      setSoldCount(0);
      localStorage.removeItem('mercado_nano_items');
      localStorage.removeItem('mercado_nano_sold');
    }
  };

  return (
    <div className="min-h-screen bg-amber-50 font-sans selection:bg-yellow-200 pb-20">
      <style>{`
        @keyframes drive-in {
          0% { transform: translateX(-150%) scale(0.8); opacity: 0; }
          40% { transform: translateX(0) scale(1); opacity: 1; }
          60% { transform: translateX(0) scale(1); opacity: 1; }
          100% { transform: translateX(150%) scale(0.8); opacity: 0; }
        }
        @keyframes grab-item {
          0% { opacity: 1; transform: scale(1); }
          45% { opacity: 1; transform: scale(1.1); }
          50% { opacity: 0; transform: scale(0) translateY(20px); }
          100% { opacity: 0; transform: scale(0); }
        }
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
          100% { transform: translateY(0px); }
        }
        .shopper-anim {
          animation: drive-in 2s ease-in-out forwards;
        }
        .item-disappear {
          animation: grab-item 2s ease-in-out forwards;
        }
        .item-float {
          animation: float 3s ease-in-out infinite;
        }
        .wood-shelf {
          background: linear-gradient(180deg, #8B4513 0%, #A0522D 10%, #5e2f0d 100%);
          box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.4), 0 8px 8px -2px rgba(0, 0, 0, 0.1);
          position: relative;
          border-radius: 4px;
          border-top: 2px solid #d28c58;
        }
      `}</style>

      {/* Header */}
      <header className="bg-yellow-400 p-4 shadow-lg border-b-4 border-yellow-600 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-full shadow-inner ring-2 ring-yellow-500">
              <span className="text-3xl drop-shadow-sm">🍌</span>
            </div>
            <div>
              <h1 className="text-2xl font-black text-yellow-900 leading-none tracking-tight">MERCADO NANO</h1>
              <p className="text-xs font-bold text-yellow-800 tracking-widest uppercase opacity-80">Shopping Infinito</p>
            </div>
          </div>

          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-2 bg-yellow-500/30 px-4 py-2 rounded-lg border border-yellow-600/20">
              <ShoppingCart className="w-5 h-5 text-yellow-900" />
              <span className="text-yellow-900 font-bold text-sm md:text-base">
                {items.length} na prateleira
              </span>
            </div>
            <div className="flex items-center gap-2 bg-green-500/20 px-4 py-2 rounded-lg border border-green-600/20">
              <CheckCircle2 className="w-5 h-5 text-green-800" />
              <span className="text-green-900 font-bold text-sm md:text-base">
                {soldCount} vendidos
              </span>
            </div>
            {/* Botão de Reset discreto */}
            <button onClick={resetGame} className="p-2 text-yellow-800 hover:text-red-600 transition-colors" title="Resetar Jogo">
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4">

        {/* Controls Input Area */}
        <div className="bg-white p-6 rounded-3xl shadow-xl border-b-8 border-gray-200 mb-10 relative overflow-hidden group hover:border-yellow-300 transition-colors">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-400"></div>

          <form onSubmit={handleGenerate} className="flex flex-col md:flex-row gap-3 items-stretch">
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="O que o Nano deve criar? (ex: Pizza, PC Gamer, Dragão)..."
                className="w-full h-full px-6 py-4 rounded-2xl bg-gray-50 border-2 border-gray-200 focus:border-yellow-500 focus:bg-white focus:outline-none text-xl transition-all placeholder:text-gray-400 font-medium"
                disabled={loading}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none">
                <Zap className={`w-6 h-6 ${loading ? 'text-yellow-400 animate-pulse' : ''}`} />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading || !inputValue.trim()}
              className="bg-gradient-to-b from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-black py-4 px-8 rounded-2xl shadow-lg transform active:scale-95 transition-all flex items-center justify-center gap-2 text-lg min-w-[220px] border-b-4 border-green-800 disabled:border-gray-500"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="animate-spin w-6 h-6" />
                  <span className="text-sm leading-tight text-left">
                    Nano Banana<br/>Desenhando...
                  </span>
                </div>
              ) : (
                <>
                  <Plus className="w-7 h-7" />
                  CRIAR ITEM
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="mt-4 text-red-600 flex items-center gap-2 font-bold bg-red-50 p-3 rounded-xl border border-red-100 animate-bounce">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}
        </div>

        {/* Shelves Area */}
        <div className="min-h-[400px]">
          {items.length === 0 ? (
            <div className="text-center py-24 opacity-60 flex flex-col items-center justify-center border-4 border-dashed border-yellow-200 rounded-3xl bg-yellow-50/50">
              <div className="bg-white p-6 rounded-full shadow-sm mb-4">
                <ShoppingCart className="w-16 h-16 text-yellow-300" />
              </div>
              <h2 className="text-3xl font-black text-yellow-800 mb-2">Loja Vazia!</h2>
              <p className="text-yellow-700 text-lg max-w-md">
                O estoque é infinito e salvo automaticamente! Digite qualquer coisa ali em cima para o Nano Banana criar.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-24 px-4 pt-10 pb-20">
              {items.map((item) => (
                <div key={item.id} className="relative group">

                  {/* The Item Container */}
                  <div 
                    className="relative z-10 cursor-pointer"
                    onClick={() => item.status === 'shelf' && buyItem(item.id)}
                  >
                    {/* Product Image */}
                    <div className={`
                      w-40 h-40 mx-auto relative transition-all duration-300
                      ${item.status === 'buying' ? 'item-disappear' : 'hover:scale-110 hover:-rotate-3 item-float'}
                    `}>
                      <div className="absolute inset-0 bg-white rounded-2xl shadow-2xl flex items-center justify-center border-[3px] border-white overflow-hidden ring-1 ring-black/5">
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/5 pointer-events-none z-10"></div>
                         <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-full h-full object-contain p-3 z-0"
                        />
                      </div>

                      <div className="absolute -top-3 -right-3 bg-yellow-300 text-yellow-900 text-sm font-black px-3 py-1 rounded-lg shadow-lg transform rotate-6 border-2 border-white z-20 group-hover:rotate-12 transition-transform">
                        R$ {Math.floor(Math.random() * 90) + 10},90
                      </div>
                    </div>

                    {/* Placa com Nome */}
                    <div className={`
                      text-center mt-6 transition-all duration-300 transform translate-y-2
                      ${item.status === 'buying' ? 'opacity-0' : 'opacity-100 group-hover:translate-y-0'}
                    `}>
                      <span className="bg-white/90 px-4 py-1.5 rounded-full text-sm font-bold text-gray-800 shadow-md backdrop-blur-sm border border-gray-100 inline-block max-w-full truncate">
                        {item.name}
                      </span>
                    </div>
                  </div>

                  {/* Shopper Animation Layer */}
                  {item.status === 'buying' && (
                    <div className="absolute top-[-60px] left-[-50%] w-[200%] h-[140%] pointer-events-none z-30 flex items-center justify-center shopper-anim">
                       <ShopperCharacter />
                    </div>
                  )}

                  {/* The Shelf Graphic */}
                  <div className="absolute bottom-[-10px] left-[-15%] right-[-15%] h-8 wood-shelf z-0 transform skew-x-6"></div>
                  <div className="absolute bottom-[-30px] left-[-10%] right-[-10%] h-4 bg-black/10 blur-lg rounded-full z-[-1]"></div>

                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// O Personagem Stickman com Carrinho
const ShopperCharacter = () => (
  <svg width="240" height="240" viewBox="0 0 200 200" className="drop-shadow-2xl">
    <g transform="translate(40,40)">
      <path d="M115,100 L40,100 L30,50 L110,50 L115,100" fill="#e0e0e0" stroke="#444" strokeWidth="3" />
      <line x1="30" y1="50" x2="20" y2="20" stroke="#444" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="110" r="8" fill="#222" />
      <circle cx="100" cy="110" r="8" fill="#222" />
      <circle cx="50" cy="110" r="3" fill="#666" />
      <circle cx="100" cy="110" r="3" fill="#666" />
      <line x1="45" y1="50" x2="50" y2="100" stroke="#aaa" strokeWidth="1" />
      <line x1="60" y1="50" x2="65" y2="100" stroke="#aaa" strokeWidth="1" />
      <line x1="75" y1="50" x2="80" y2="100" stroke="#aaa" strokeWidth="1" />
      <line x1="90" y1="50" x2="95" y2="100" stroke="#aaa" strokeWidth="1" />
      <path d="M10,25 Q15,60 20,90" stroke="#2563eb" strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="10" cy="12" r="10" fill="#ffe0bd" stroke="#333" strokeWidth="2" />
      <path d="M15,35 L20,20" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
      <path d="M15,35 Q30,20 60,40" stroke="#2563eb" strokeWidth="4" strokeLinecap="round">
         <animate attributeName="d" dur="0.5s" values="M15,35 Q30,20 60,40; M15,35 Q50,50 80,70; M15,35 Q30,20 60,40" repeatCount="indefinite" />
      </path>
      <path d="M20,90 L5,120" stroke="#333" strokeWidth="4" strokeLinecap="round">
         <animate attributeName="d" dur="0.3s" values="M20,90 L5,120; M20,90 L35,120; M20,90 L5,120" repeatCount="indefinite" />
      </path>
      <path d="M20,90 L35,120" stroke="#333" strokeWidth="4" strokeLinecap="round">
         <animate attributeName="d" dur="0.3s" values="M20,90 L35,120; M20,90 L5,120; M20,90 L35,120" repeatCount="indefinite" />
      </path>
    </g>
  </svg>
);

