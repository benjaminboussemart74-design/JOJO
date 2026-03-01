import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, ExternalLink, Loader2 } from 'lucide-react';
import { useDocument } from '../hooks/useJO';
import { useFavorites } from '../hooks/useFavorites';

export function DocumentPage() {
  const { id } = useParams<{ id: string }>();
  const { document, loading, error } = useDocument(id!);
  const { isFavorite, toggleFavorite } = useFavorites();

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-rf-blue" />
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || 'Document non trouvé'}</p>
        <Link to="/" className="text-rf-blue hover:underline">
          Retour à l'accueil
        </Link>
      </div>
    );
  }

  const isBookmarked = isFavorite(document.id);

  return (
    <div>
      {/* Back button */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour
      </Link>

      {/* Header */}
      <div className="bg-white rounded-lg border shadow-sm p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              {document.title}
            </h1>

            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              {document.nor && (
                <span>
                  <strong>NOR:</strong> {document.nor}
                </span>
              )}
              {document.eli && (
                <span>
                  <strong>ELI:</strong> {document.eli}
                </span>
              )}
              {document.ministry && (
                <span>
                  <strong>Ministère:</strong> {document.ministry}
                </span>
              )}
              <span>
                <strong>Publié le:</strong> {document.publishedAt}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-4">
            <button
              onClick={() => toggleFavorite(document.id)}
              className={`p-2 rounded-full transition-colors ${
                isBookmarked
                  ? 'text-yellow-500 hover:bg-yellow-50'
                  : 'text-gray-400 hover:bg-gray-100'
              }`}
            >
              <Star className={`w-6 h-6 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            <a
              href={document.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full text-gray-400 hover:bg-gray-100 transition-colors"
            >
              <ExternalLink className="w-6 h-6" />
            </a>
          </div>
        </div>
      </div>

      {/* Content */}
      {document.content ? (
        <div className="bg-white rounded-lg border shadow-sm p-6">
          <div className="legal-text max-w-none">
            {document.content.split('\n').map((line, index) => {
              // Détecter les articles (Article 1, Article 2, etc.)
              const isArticle = /^Article\s+\d+/.test(line);
              // Détecter les signataires (lignes courtes en fin de document)
              const isSignature = index > document.content!.split('\n').length - 10
                && line.length > 0
                && line.length < 100;

              if (!line.trim()) {
                return <div key={index} className="h-4" />;
              }

              if (isArticle) {
                return (
                  <h3 key={index} className="font-bold text-rf-blue mt-6 mb-2">
                    {line}
                  </h3>
                );
              }

              if (isSignature && (line.includes('Fait le') || line.includes('Par le') || line.match(/^[A-Z][a-zÀ-ÿ]+\s+[A-Z]/))) {
                return (
                  <p key={index} className="text-gray-700 italic mt-1">
                    {line}
                  </p>
                );
              }

              return (
                <p key={index} className="text-gray-800 leading-relaxed mb-2">
                  {line}
                </p>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg border shadow-sm p-6 text-center text-gray-500">
          <p>Le contenu complet n'est pas disponible.</p>
          <a
            href={document.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-4 text-rf-blue hover:underline"
          >
            Consulter sur Légifrance
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}
    </div>
  );
}
