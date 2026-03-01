import { Link } from 'react-router-dom';
import { Star, ExternalLink, FileText, Eye } from 'lucide-react';
import type { JODocument } from '@jo/shared';
import { useFavorites } from '../hooks/useFavorites';

interface DocumentCardProps {
  document: JODocument;
}

const sectionLabels: Record<string, string> = {
  lois: 'Loi',
  decrets: 'Décret',
  arretes: 'Arrêté',
  avis: 'Avis',
  annonces: 'Annonce',
  autres: 'Autre',
};

const sectionColors: Record<string, string> = {
  lois: 'bg-purple-100 text-purple-800',
  decrets: 'bg-blue-100 text-blue-800',
  arretes: 'bg-green-100 text-green-800',
  avis: 'bg-yellow-100 text-yellow-800',
  annonces: 'bg-orange-100 text-orange-800',
  autres: 'bg-gray-100 text-gray-800',
};

export function DocumentCard({ document }: DocumentCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const isBookmarked = isFavorite(document.id);

  return (
    <div className="bg-white rounded-lg border shadow-sm hover:shadow-md transition-shadow p-4">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 pt-1">
          <FileText className="w-5 h-5 text-gray-400" />
        </div>

        <div className="flex-1 min-w-0">
          {/* Section badge */}
          <span
            className={`inline-block px-2 py-0.5 text-xs font-medium rounded mb-2 ${
              sectionColors[document.section] || sectionColors.autres
            }`}
          >
            {sectionLabels[document.section] || 'Autre'}
          </span>

          {/* Title - Clickable link to document page */}
          <Link to={`/document/${document.id}`}>
            <h3 className="font-medium text-gray-900 mb-1 line-clamp-2 hover:text-rf-blue transition-colors">
              {document.title}
            </h3>
          </Link>

          {/* Metadata */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
            {document.nor && <span>NOR: {document.nor}</span>}
            {document.ministry && <span>{document.ministry}</span>}
          </div>

          {/* Summary if available */}
          {document.summary && (
            <p className="mt-2 text-sm text-gray-600 line-clamp-2">
              {document.summary}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex-shrink-0 flex items-center gap-2">
          <Link
            to={`/document/${document.id}`}
            className="p-2 rounded-full text-rf-blue hover:bg-blue-50 transition-colors"
            aria-label="Lire le document"
          >
            <Eye className="w-5 h-5" />
          </Link>

          <button
            onClick={() => toggleFavorite(document.id)}
            className={`p-2 rounded-full transition-colors ${
              isBookmarked
                ? 'text-yellow-500 hover:bg-yellow-50'
                : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
            }`}
            aria-label={isBookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          >
            <Star className={`w-5 h-5 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>

          <a
            href={document.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
            aria-label="Voir sur Légifrance"
          >
            <ExternalLink className="w-5 h-5" />
          </a>
        </div>
      </div>
    </div>
  );
}
