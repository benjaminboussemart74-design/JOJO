import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Heart, RotateCcw, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import type { JODocument } from '@jo/shared';
import { useEditionByDate } from '../hooks/useJO';
import { useFavorites } from '../hooks/useFavorites';

export function SwipePage() {
  const navigate = useNavigate();
  const { addFavorite } = useFavorites();

  // Gestion de la date
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const { edition, loading, error } = useEditionByDate(selectedDate);
  const documents = edition?.documents || [];

  // Index du document actuel
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastAction, setLastAction] = useState<'left' | 'right' | null>(null);
  const [animating, setAnimating] = useState(false);

  // Historique pour "annuler"
  const [history, setHistory] = useState<{ index: number; action: 'left' | 'right' }[]>([]);

  // Reset quand la date change
  const changeDate = useCallback((days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
    setCurrentIndex(0);
    setHistory([]);
    setLastAction(null);
  }, [selectedDate]);

  const currentDoc = documents[currentIndex];
  const canSwipe = currentIndex < documents.length;
  const canGoBack = history.length > 0;

  const swipe = useCallback((direction: 'left' | 'right') => {
    if (!canSwipe || animating) return;

    setAnimating(true);
    setLastAction(direction);

    // Si swipe à droite, ajouter aux favoris
    if (direction === 'right' && currentDoc) {
      addFavorite(currentDoc.id);
    }

    // Animation puis passage au suivant
    setTimeout(() => {
      setHistory(prev => [...prev, { index: currentIndex, action: direction }]);
      setCurrentIndex(prev => prev + 1);
      setAnimating(false);
      setLastAction(null);
    }, 300);
  }, [canSwipe, animating, currentDoc, currentIndex, addFavorite]);

  const goBack = useCallback(() => {
    if (!canGoBack) return;

    const lastEntry = history[history.length - 1];
    setHistory(prev => prev.slice(0, -1));
    setCurrentIndex(lastEntry.index);
  }, [canGoBack, history]);

  const restart = useCallback(() => {
    setCurrentIndex(0);
    setHistory([]);
    setLastAction(null);
  }, []);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const sectionColors: Record<string, string> = {
    lois: 'bg-purple-500',
    decrets: 'bg-rf-blue',
    arretes: 'bg-green-600',
    avis: 'bg-orange-500',
    autres: 'bg-gray-500',
  };

  const sectionLabels: Record<string, string> = {
    lois: 'Loi',
    decrets: 'Décret',
    arretes: 'Arrêté',
    avis: 'Avis',
    autres: 'Autre',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[70vh]">
        <Loader2 className="w-8 h-8 animate-spin text-rf-blue" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-gray-500">
        <p className="mb-4">Erreur : {error}</p>
        <button
          onClick={() => changeDate(-1)}
          className="text-rf-blue hover:underline"
        >
          Essayer le jour précédent
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] max-w-md mx-auto">
      {/* Sélecteur de date */}
      <div className="flex items-center justify-between mb-4 px-2">
        <button
          onClick={() => changeDate(-1)}
          className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Jour précédent"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className="text-center">
          <h2 className="font-medium text-gray-900 capitalize">
            {formatDate(selectedDate)}
          </h2>
          <p className="text-sm text-gray-500">
            {documents.length} texte{documents.length > 1 ? 's' : ''}
            {edition?.number && ` • JO n°${edition.number}`}
          </p>
        </div>

        <button
          onClick={() => changeDate(1)}
          className="p-2 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-30"
          aria-label="Jour suivant"
          disabled={selectedDate >= new Date().toISOString().split('T')[0]}
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Zone de la carte */}
      <div className="relative flex-1 min-h-[400px] flex items-center justify-center px-4">
        {documents.length === 0 ? (
          <div className="text-center text-gray-500">
            <p className="text-lg mb-2">Pas de JO ce jour</p>
            <p className="text-sm">Essayez un autre jour</p>
          </div>
        ) : !canSwipe ? (
          <div className="text-center text-gray-500">
            <p className="text-lg mb-4">Vous avez tout vu !</p>
            <button
              onClick={restart}
              className="flex items-center gap-2 px-4 py-2 bg-rf-blue text-white rounded-lg hover:bg-blue-800 transition-colors mx-auto"
            >
              <RotateCcw className="w-4 h-4" />
              Recommencer
            </button>
          </div>
        ) : currentDoc && (
          <div
            className={`w-full max-w-sm bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col transition-all duration-300 ${
              animating && lastAction === 'left'
                ? '-translate-x-full rotate-[-20deg] opacity-0'
                : animating && lastAction === 'right'
                ? 'translate-x-full rotate-[20deg] opacity-0'
                : ''
            }`}
            style={{ maxHeight: '500px' }}
          >
            {/* Header coloré */}
            <div className={`${sectionColors[currentDoc.section] || sectionColors.autres} px-6 py-4 flex-shrink-0`}>
              <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-white text-sm font-medium">
                {sectionLabels[currentDoc.section] || 'Document'}
              </span>
            </div>

            {/* Contenu scrollable */}
            <div className="flex-1 p-6 overflow-y-auto">
              <h2 className="text-lg font-bold text-gray-900 mb-4 leading-tight">
                {currentDoc.title}
              </h2>

              {currentDoc.ministry && (
                <p className="text-sm text-gray-600 mb-3">
                  {currentDoc.ministry}
                </p>
              )}

              {currentDoc.nor && (
                <p className="text-xs text-gray-500 font-mono mb-4">
                  NOR: {currentDoc.nor}
                </p>
              )}

              {currentDoc.summary && (
                <p className="text-sm text-gray-700 leading-relaxed">
                  {currentDoc.summary}
                </p>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t bg-gray-50 flex-shrink-0">
              <button
                onClick={() => navigate(`/document/${currentDoc.id}`)}
                className="w-full py-2 text-rf-blue font-medium hover:bg-blue-50 rounded-lg transition-colors text-sm"
              >
                Lire le texte complet →
              </button>
            </div>

            {/* Overlay d'indication */}
            {animating && lastAction === 'left' && (
              <div className="absolute inset-0 flex items-center justify-center bg-red-500/20">
                <span className="text-red-600 text-2xl font-bold rotate-[-20deg]">PASSÉ</span>
              </div>
            )}
            {animating && lastAction === 'right' && (
              <div className="absolute inset-0 flex items-center justify-center bg-green-500/20">
                <span className="text-green-600 text-2xl font-bold rotate-[20deg]">GARDÉ !</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Compteur */}
      {canSwipe && documents.length > 0 && (
        <div className="text-center py-2 text-sm text-gray-500">
          {currentIndex + 1} / {documents.length}
        </div>
      )}

      {/* Boutons d'action */}
      <div className="flex justify-center items-center gap-6 py-4">
        <button
          onClick={goBack}
          disabled={!canGoBack}
          className={`p-3 rounded-full border-2 transition-all ${
            canGoBack
              ? 'border-yellow-400 text-yellow-500 hover:bg-yellow-50 hover:scale-110'
              : 'border-gray-200 text-gray-300 cursor-not-allowed'
          }`}
          aria-label="Annuler"
        >
          <RotateCcw className="w-6 h-6" />
        </button>

        <button
          onClick={() => swipe('left')}
          disabled={!canSwipe || animating}
          className={`p-5 rounded-full border-2 transition-all ${
            canSwipe && !animating
              ? 'border-red-400 text-red-500 hover:bg-red-50 hover:scale-110'
              : 'border-gray-200 text-gray-300 cursor-not-allowed'
          }`}
          aria-label="Passer"
        >
          <X className="w-8 h-8" />
        </button>

        <button
          onClick={() => swipe('right')}
          disabled={!canSwipe || animating}
          className={`p-5 rounded-full border-2 transition-all ${
            canSwipe && !animating
              ? 'border-green-400 text-green-500 hover:bg-green-50 hover:scale-110'
              : 'border-gray-200 text-gray-300 cursor-not-allowed'
          }`}
          aria-label="Garder"
        >
          <Heart className="w-8 h-8" />
        </button>
      </div>

      {/* Instructions */}
      <p className="text-center text-xs text-gray-400 pb-2">
        ❌ Passer • 💚 Garder aux favoris
      </p>
    </div>
  );
}
