import { forwardRef } from 'react';
import { FileText, Calendar, Building2 } from 'lucide-react';
import type { JODocument } from '@jo/shared';

interface SwipeCardProps {
  document: JODocument;
  onReadMore?: () => void;
}

const sectionLabels: Record<string, string> = {
  lois: 'Loi',
  decrets: 'Décret',
  arretes: 'Arrêté',
  avis: 'Avis',
  autres: 'Autre',
};

const sectionColors: Record<string, string> = {
  lois: 'bg-purple-500',
  decrets: 'bg-rf-blue',
  arretes: 'bg-green-600',
  avis: 'bg-orange-500',
  autres: 'bg-gray-500',
};

export const SwipeCard = forwardRef<HTMLDivElement, SwipeCardProps>(
  ({ document, onReadMore }, ref) => {
    const formatDate = (dateStr: string) => {
      return new Date(dateStr).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    };

    return (
      <div
        ref={ref}
        className="absolute w-full h-full bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
      >
        {/* Header avec badge section */}
        <div className={`${sectionColors[document.section] || sectionColors.autres} px-6 py-4`}>
          <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-white text-sm font-medium">
            {sectionLabels[document.section] || 'Document'}
          </span>
        </div>

        {/* Contenu principal */}
        <div className="flex-1 p-6 overflow-y-auto">
          {/* Titre */}
          <h2 className="text-xl font-bold text-gray-900 mb-4 leading-tight">
            {document.title}
          </h2>

          {/* Métadonnées */}
          <div className="space-y-2 mb-6">
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">{formatDate(document.publishedAt)}</span>
            </div>

            {document.ministry && (
              <div className="flex items-center gap-2 text-gray-600">
                <Building2 className="w-4 h-4" />
                <span className="text-sm">{document.ministry}</span>
              </div>
            )}

            {document.nor && (
              <div className="flex items-center gap-2 text-gray-600">
                <FileText className="w-4 h-4" />
                <span className="text-sm font-mono">NOR: {document.nor}</span>
              </div>
            )}
          </div>

          {/* Résumé ou extrait */}
          {document.summary && (
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-gray-700 text-sm leading-relaxed">
                {document.summary}
              </p>
            </div>
          )}

          {/* Extrait du contenu si disponible */}
          {document.content && (
            <div className="text-gray-600 text-sm leading-relaxed">
              <p className="line-clamp-6">
                {document.content.substring(0, 500)}...
              </p>
            </div>
          )}
        </div>

        {/* Footer avec bouton "Lire plus" */}
        <div className="p-4 border-t bg-gray-50">
          <button
            onClick={onReadMore}
            className="w-full py-3 text-rf-blue font-medium hover:bg-blue-50 rounded-lg transition-colors"
          >
            Lire le texte complet →
          </button>
        </div>

        {/* Indicateurs de swipe (visibles au survol/glissement) */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="swipe-indicator-left absolute left-4 top-1/2 -translate-y-1/2 opacity-0 transition-opacity">
            <div className="bg-red-500 text-white px-6 py-3 rounded-lg text-xl font-bold rotate-[-20deg] shadow-lg">
              PASSER
            </div>
          </div>
          <div className="swipe-indicator-right absolute right-4 top-1/2 -translate-y-1/2 opacity-0 transition-opacity">
            <div className="bg-green-500 text-white px-6 py-3 rounded-lg text-xl font-bold rotate-[20deg] shadow-lg">
              GARDER
            </div>
          </div>
        </div>
      </div>
    );
  }
);

SwipeCard.displayName = 'SwipeCard';
