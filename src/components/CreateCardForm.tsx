'use client';

import { useState } from 'react';
import { Loader2, Download, X } from 'lucide-react';

export default function CreateCardForm() {
  const [gameName, setGameName] = useState('');
  const [tagLine, setTagLine] = useState('');
  const [region, setRegion] = useState('KR');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedCard, setGeneratedCard] = useState<{
    image: string;
    profile: { name: string; tagLine: string; tier: string; rank: string };
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setGeneratedCard(null);

    try {
      const res = await fetch('/api/card/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameName, tagLine, region }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to generate card');
      }

      setGeneratedCard(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!generatedCard) return;

    const link = document.createElement('a');
    link.href = generatedCard.image;
    link.download = `${generatedCard.profile.name}-${generatedCard.profile.tagLine}-card.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClose = () => {
    setGeneratedCard(null);
    setGameName('');
    setTagLine('');
  };

  return (
    <>
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-xl shadow-lg p-6 md:p-8 border border-zinc-200 dark:border-zinc-800">
        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-zinc-700 dark:text-zinc-300">
              Riot ID (Name + Tag)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Hide on bush"
                value={gameName}
                onChange={(e) => setGameName(e.target.value)}
                className="flex-1 p-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
              <span className="self-center text-zinc-500">#</span>
              <input
                type="text"
                placeholder="KR1"
                value={tagLine}
                onChange={(e) => setTagLine(e.target.value)}
                className="w-20 md:w-24 p-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-zinc-700 dark:text-zinc-300">
              Region
            </label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full p-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="KR">Korea (KR)</option>
              <option value="NA">North America (NA)</option>
              <option value="EUW">Europe West (EUW)</option>
              <option value="EUNE">Europe Nordic & East (EUNE)</option>
              <option value="JP">Japan (JP)</option>
            </select>
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-medium transition flex items-center justify-center disabled:opacity-50 shadow-lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate Card'
            )}
          </button>
        </form>
      </div>

      {/* Generated Card Modal */}
      {generatedCard && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 md:p-6">
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
                    {generatedCard.profile.name} <span className="text-zinc-500">#{generatedCard.profile.tagLine}</span>
                  </h2>
                  <p className="text-yellow-500 font-semibold">
                    {generatedCard.profile.tier} {generatedCard.profile.rank}
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Card Image */}
              <div className="mb-6 rounded-xl overflow-hidden">
                <img
                  src={generatedCard.image}
                  alt="Summoner Card"
                  className="w-full h-auto"
                />
              </div>

              {/* Download Button */}
              <button
                onClick={handleDownload}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-bold text-lg flex items-center justify-center gap-3 shadow-lg transition transform hover:scale-[1.02]"
              >
                <Download className="w-6 h-6" />
                Download Card
              </button>

              <p className="text-center text-sm text-zinc-500 mt-4">
                Free and open source ❤️
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
